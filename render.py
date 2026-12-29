import asyncio
import json
import os
import subprocess
from pathlib import Path
import edge_tts
from playwright.async_api import async_playwright

VOICE = "ar-EG-ShakirNeural"
RATE = "+6%"
FPS = 30
WIDTH, HEIGHT = 1080, 1920
DURATION = 38.0  # minimum duration in seconds

# 6 sentences — one per scene.
# They are joined with a space to send as one TTS request (one connection).
CHUNKS = [
    "اليوم التالت هو الأصعب... بس شوف إيه اللي بيحصل لجسمك في اليوم العاشر.",
    "في أول يوم، جسمك بيستغرب. مستوى الأنسولين بيبدأ يهدى، وهتحس بجوع خفيف ناحية أي حاجة مسكرة.",
    "هنا اليوم التالت... أصعب يوم. صداع، توتر، ومزاج متقلب، لأن دماغك بيطالب بالدوبامين اللي اتعود عليه من السكر.",
    "بس لو عديت اليوم السابع، جسمك بيعمل ريسيت. الطاقة بتثبت طول اليوم من غير هبوط مفاجئ، وتركيزك بيبقى أحد بكتير.",
    "وفي اليوم العاشر... التغيير بيظهر عليك. النوم بيبقى أعمق، والالتهاب في وشك بيقل فبشرتك بتبدأ تصفي وتنور.",
    "وفي اليوم الـ 14، مش بس بتخسر مية محبوسة وبتشوف فرق في جسمك... إنت حرفياً بتسترجع تحكمك في شهيتك.",
]

FULL_SCRIPT = " ".join(CHUNKS)


async def generate_voice_with_retry(out_mp3: str, out_words: str, retries: int = 7):
    """
    Generate the full script in one TTS connection and save word-boundary events.
    One connection = much less chance of being rate-limited mid-way.
    """
    for attempt in range(1, retries + 1):
        try:
            communicate = edge_tts.Communicate(FULL_SCRIPT, VOICE, rate=RATE)
            words = []
            audio_chunks = []
            async for event in communicate.stream():
                if event["type"] == "audio":
                    audio_chunks.append(event["data"])
                elif event["type"] == "WordBoundary":
                    words.append(
                        {
                            "text": event["text"],
                            "offset_ms": event["offset"] / 10_000,  # 100-ns → ms
                            "duration_ms": event["duration"] / 10_000,
                        }
                    )
            # Write audio
            with open(out_mp3, "wb") as f:
                for chunk in audio_chunks:
                    f.write(chunk)
            # Write word timings
            with open(out_words, "w", encoding="utf-8") as f:
                json.dump(words, f, ensure_ascii=False, indent=2)
            print(f"   Full voice generated ({len(words)} word events).")
            return
        except Exception as e:
            print(f"  Attempt {attempt}/{retries} failed: {e}")
            if attempt < retries:
                wait = 3 * attempt
                print(f"  Waiting {wait}s before retry...")
                await asyncio.sleep(wait)
            else:
                raise RuntimeError(
                    f"Voice generation failed after {retries} attempts. Last error: {e}"
                )


def find_chunk_boundaries(words: list[dict], chunks: list[str]) -> list[float]:
    """
    Return a list of start-times (in seconds) for each chunk, derived from
    word-boundary events. We locate the first word of each chunk inside the
    word list and use its offset.
    """
    starts = []
    word_idx = 0
    for chunk in chunks:
        # Normalise chunk to its first meaningful word for matching
        first_word = chunk.strip().split()[0].strip(".,؟!...")
        # Scan forward in the word list for a word that starts with this token
        for i in range(word_idx, len(words)):
            w = words[i]["text"].strip(".,؟!... ")
            if w.startswith(
                first_word[:4]
            ):  # match on first 4 chars (robust to diacritics)
                starts.append(words[i]["offset_ms"] / 1000.0)
                word_idx = i + 1
                break
        else:
            # Fallback: evenly distribute if match fails
            starts.append(0.0 if not starts else starts[-1] + 5.0)
    return starts


def split_audio_by_chunks(
    full_mp3: str, chunks: list[str], words: list[dict], chunks_dir: Path
) -> list[str]:
    """
    Split full_mp3 into one mp3 per chunk using the word-boundary start times.
    Returns list of chunk file paths.
    """
    total_dur = get_audio_duration(full_mp3)
    starts = find_chunk_boundaries(words, chunks)
    # End of each chunk = start of next (last chunk ends at total duration)
    ends = starts[1:] + [total_dur]

    paths = []
    for idx, (start, end) in enumerate(zip(starts, ends), start=1):
        out = str(chunks_dir / f"chunk_{idx:02d}.mp3")
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-i",
                full_mp3,
                "-ss",
                f"{start:.3f}",
                "-to",
                f"{end:.3f}",
                "-c",
                "copy",
                out,
            ],
            check=True,
            capture_output=True,
        )
        print(f"   Chunk {idx}/{len(chunks)} split: {start:.2f}s → {end:.2f}s")
        paths.append(out)
    return paths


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
    words_file = "voice_words.json"
    chunks_dir = Path("chunks")
    chunks_dir.mkdir(exist_ok=True)
    frames_dir = Path("frames")
    html_path = os.path.abspath("index.html")

    # --- Step 1: Generate full voice in ONE connection ---
    print(f"1) Generating full voice ({len(CHUNKS)} scenes) with {VOICE} @ {RATE}...")
    await generate_voice_with_retry(audio_file, words_file)
    full_dur = get_audio_duration(audio_file)
    print(f"   voice.mp3 total duration: {full_dur:.1f}s")

    # --- Step 2: Split into per-chunk mp3s using word timings ---
    print(f"2) Splitting voice.mp3 into {len(CHUNKS)} chunk files...")
    with open(words_file, encoding="utf-8") as f:
        words = json.load(f)
    chunk_paths = split_audio_by_chunks(audio_file, CHUNKS, words, chunks_dir)
    for idx, p in enumerate(chunk_paths, 1):
        print(f"   Chunk {idx}/{len(CHUNKS)} done: {p}")

    # --- Step 3: Render frames ---
    dur = max(DURATION, full_dur + 0.8)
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
