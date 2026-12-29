import asyncio
import os
import subprocess
import time
from pathlib import Path
import edge_tts
from playwright.async_api import async_playwright

VOICE = "ar-EG-ShakirNeural"
RATE = "+6%"
FPS = 30
WIDTH, HEIGHT = 1080, 1920
DURATION = 38.0  # minimum duration in seconds

# 6 sentences — one per scene
CHUNKS = [
    "اليوم التالت هو الأصعب... بس شوف إيه اللي بيحصل لجسمك في اليوم العاشر.",
    "في أول يوم، جسمك بيستغرب. مستوى الأنسولين بيبدأ يهدى، وهتحس بجوع خفيف ناحية أي حاجة مسكرة.",
    "هنا اليوم التالت... أصعب يوم. صداع، توتر، ومزاج متقلب، لأن دماغك بيطالب بالدوبامين اللي اتعود عليه من السكر.",
    "بس لو عديت اليوم السابع، جسمك بيعمل ريسيت. الطاقة بتثبت طول اليوم من غير هبوط مفاجئ، وتركيزك بيبقى أحد بكتير.",
    "وفي اليوم العاشر... التغيير بيظهر عليك. النوم بيبقى أعمق، والالتهاب في وشك بيقل فبشرتك بتبدأ تصفي وتنور.",
    "وفي اليوم الـ 14، مش بس بتخسر مية محبوسة وبتشوف فرق في جسمك... إنت حرفياً بتسترجع تحكمك في شهيتك.",
]


async def generate_chunk_with_retry(text: str, out_path: str, retries: int = 5):
    """Generate a single voice chunk via edge-tts with retry on failure."""
    for attempt in range(1, retries + 1):
        try:
            communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
            await communicate.save(out_path)
            return  # success
        except Exception as e:
            print(f"  Attempt {attempt}/{retries} failed: {e}")
            if attempt < retries:
                wait = 2 * attempt
                print(f"  Waiting {wait}s before retry...")
                await asyncio.sleep(wait)
            else:
                raise RuntimeError(
                    f"Chunk failed after {retries} attempts. Last error: {e}\nText: {text}"
                )


def get_audio_duration(path: str) -> float:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        path,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())


def concat_audio_files(chunk_paths: list[str], out_path: str):
    """Merge chunk mp3 files in order using ffmpeg concat demuxer."""
    list_file = "chunks/chunks_list.txt"
    with open(list_file, "w") as f:
        for p in chunk_paths:
            f.write(f"file '{os.path.abspath(p)}'\n")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            list_file,
            "-c",
            "copy",
            out_path,
        ],
        check=True,
    )


async def render_frames(html_path: str, frames_dir: Path, duration: float):
    frames_dir.mkdir(parents=True, exist_ok=True)
    total_frames = int(duration * FPS)
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": WIDTH, "height": HEIGHT})
        await page.goto(f"file://{html_path}", wait_until="networkidle")
        for i in range(total_frames):
            t = i / FPS
            await page.evaluate(f"window.setTime({t:.3f})")
            await page.screenshot(path=str(frames_dir / f"frame_{i:05d}.png"))
        await browser.close()


async def main():
    audio_file = "voice.mp3"
    frames_dir = Path("frames")
    html_path = os.path.abspath("index.html")

    # --- Step 1: Generate each chunk separately ---
    chunks_dir = Path("chunks")
    chunks_dir.mkdir(exist_ok=True)
    print(f"1) Generating {len(CHUNKS)} voice chunks with {VOICE} @ {RATE}...")
    chunk_paths = []
    for idx, text in enumerate(CHUNKS, start=1):
        chunk_path = str(chunks_dir / f"chunk_{idx:02d}.mp3")
        print(f"   Chunk {idx}/{len(CHUNKS)}: generating...")
        await generate_chunk_with_retry(text, chunk_path)
        print(f"   Chunk {idx}/{len(CHUNKS)} done.")
        chunk_paths.append(chunk_path)

    # --- Step 2: Merge chunks into voice.mp3 ---
    print("2) Merging chunks into voice.mp3...")
    concat_audio_files(chunk_paths, audio_file)
    print(f"   voice.mp3 ready ({get_audio_duration(audio_file):.1f}s).")

    # --- Step 3: Render frames ---
    dur = max(DURATION, get_audio_duration(audio_file) + 0.8)
    print(f"3) Rendering {int(dur * FPS)} frames ({dur:.1f}s)...")
    await render_frames(html_path, frames_dir, dur)

    # --- Step 4: Mux video ---
    print("4) Muxing video.mp4 with ffmpeg...")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-framerate",
            str(FPS),
            "-i",
            str(frames_dir / "frame_%05d.png"),
            "-i",
            audio_file,
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-shortest",
            "video.mp4",
        ],
        check=True,
    )
    print("Done! video.mp4 is ready.")


if __name__ == "__main__":
    asyncio.run(main())
