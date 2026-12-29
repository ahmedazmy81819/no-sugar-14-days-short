import asyncio
import os
import subprocess
from pathlib import Path
import edge_tts
from playwright.async_api import async_playwright

VOICE = "ar-EG-ShakirNeural"  # صوت عربي مصري رجالي (أو ar-EG-SalmaNeural لو حابب صوت بنت)
FPS = 30
WIDTH, HEIGHT = 1080, 1920
DURATION = 38.0  # ثانية

SCRIPT = (
    "اليوم التالت هو الأصعب... بس شوف إيه اللي بيحصل لجسمك في اليوم العاشر. "
    "في أول يوم، جسمك بيستغرب. مستوى الأنسولين بيبدأ يهدى، وهتحس بجوع خفيف ناحية أي حاجة مسكرة. "
    "هنا اليوم التالت... أصعب يوم. صداع، توتر، ومزاج متقلب، لأن دماغك بيطالب بالدوبامين اللي اتعود عليه من السكر. "
    "بس لو عديت اليوم السابع، جسمك بيعمل ريسيت. الطاقة بتثبت طول اليوم من غير هبوط مفاجئ، وتركيزك بيبقى أحد بكتير. "
    "وفي اليوم العاشر... التغيير بيظهر عليك. النوم بيبقى أعمق، والالتهاب في وشك بيقل فبشرتك بتبدأ تصفي وتنور. "
    "وفي اليوم الـ 14، مش بس بتخسر مية محبوسة وبتشوف فرق في جسمك... إنت حرفياً بتسترجع تحكمك في شهيتك."
)

async def generate_voice(out_mp3: str):
    communicate = edge_tts.Communicate(SCRIPT, VOICE, rate="+6%")
    await communicate.save(out_mp3)

def get_audio_duration(path: str) -> float:
    cmd = [
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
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
    frames_dir = Path("frames")
    html_path = os.path.abspath("index.html")

    print("1) Generating voiceover...")
    await generate_voice(audio_file)

    dur = max(DURATION, get_audio_duration(audio_file) + 0.8)
    print(f"2) Rendering {int(dur * FPS)} frames ({dur:.1f}s)...")
    await render_frames(html_path, frames_dir, dur)

    print("3) Muxing video.mp4 with ffmpeg...")
    subprocess.run([
        "ffmpeg", "-y",
        "-framerate", str(FPS),
        "-i", str(frames_dir / "frame_%05d.png"),
        "-i", audio_file,
        "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-shortest",
        "video.mp4"
    ], check=True)
    print("Done! video.mp4 is ready.")

if __name__ == "__main__":
    asyncio.run(main())
