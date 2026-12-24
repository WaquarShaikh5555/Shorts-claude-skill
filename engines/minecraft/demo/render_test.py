"""Render an asset-free 6 s vertical test with the repository caption template."""
import argparse
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
CAPTIONS = ROOT.parents[1] / "skills/cartoon-3d-short/templates/scripts/captions.py"


def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--browser", help="Path to a local Chrome executable")
    parser.add_argument("--captions", type=Path, default=CAPTIONS, help="Installed captions.py")
    parser.add_argument("--output", type=Path, default=ROOT / "out/beacon", help="New output directory")
    args = parser.parse_args()
    dest = args.output.resolve()
    captions = args.captions.expanduser().resolve()
    if not captions.is_file():
        parser.error(f"Caption script missing: {captions}")
    if dest.exists():
        parser.error("Choose a new --output directory to preserve previous renders")
    dest.mkdir(parents=True)
    # Avoid the bundled FFmpeg pipe, which may crash in a Windows sandbox.
    with TemporaryDirectory(dir=dest) as frames:
        browser = [f"--browser-executable={args.browser}"] if args.browser else []
        run("node", "node_modules/@remotion/cli/remotion-cli.js", "render", "src/Beacon.tsx",
            "Beacon", frames, "--sequence", "--image-format=png", "--concurrency=2", *browser)
        if len(list(Path(frames).glob("element-*.png"))) != 180:
            raise RuntimeError("Incomplete frame sequence")
        run("ffmpeg", "-v", "error", "-framerate", "30", "-i", Path(frames) / "element-%03d.png",
            "-f", "lavfi", "-i", "aevalsrc=0.08*sin(2*PI*330*t)*exp(-3*mod(t\\,2))+0.05*sin(2*PI*495*t)*exp(-2*mod(t\\,3)):s=48000:d=6",
            "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", dest / "film.mp4")
    words = [{"w": word, "s": i, "e": i + .75} for i, word in
             enumerate(["Malam", "tiba.", "Cahaya", "berputar.", "Jalan", "pulang."])]
    (dest / "words.json").write_text(json.dumps(words), encoding="utf-8")
    run(sys.executable, captions, dest / "words.json", dest, "--w", "720", "--h", "1280",
        "--fps", "30", "--dur", "6", "--preview", dest / "film.mp4")
    for name in ["film.mp4", "captions_green.mp4", "captions_preview.mp4"]:
        path = dest / name
        streams = json.loads(subprocess.check_output([
            "ffprobe", "-v", "error", "-count_frames", "-show_streams", "-of", "json", path
        ]))["streams"]
        video = next(s for s in streams if s["codec_type"] == "video")
        if (video["width"], video["height"], video["r_frame_rate"], video["nb_read_frames"]) != (720, 1280, "30/1", "180"):
            raise RuntimeError(f"Unexpected size, rate or frame count: {name}")
        if name != "captions_green.mp4" and not any(s["codec_type"] == "audio" for s in streams):
            raise RuntimeError(f"Missing audio: {name}")
        run("ffmpeg", "-v", "error", "-xerror", "-i", path, "-f", "null", "-")
        print(f"Verified {name}: 180 frames at 30 fps, 720x1280")


if __name__ == "__main__":
    main()
