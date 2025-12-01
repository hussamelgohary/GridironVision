YOLOv8 + DeepSort analysis worker
=================================

This folder contains a small analysis runner that is a scaffold for a real
YOLOv8 + DeepSort processing pipeline. The included `run_analysis.py` attempts
to use `ultralytics` and `cv2` when available — otherwise it falls back to a
deterministic simulated output so the server can still ingest results.

Setup
-----

1. Create a Python virtual environment and install requirements

```bash
python -m venv .venv
source .venv/bin/activate  # windows: .venv\Scripts\activate
pip install -r analysis/requirements.txt
```

2. If you want the real YOLOv8 + tracking path, install a tracking library
   (e.g., deep_sort_realtime) and any GPU-enabled torch you need. Example (CPU friendly):

```bash
# create venv
python -m venv .venv
# activate
.venv\Scripts\activate        # Windows PowerShell: .venv\Scripts\Activate.ps1
# install requirements
pip install -r analysis/requirements.txt

# install deep sort tracking package (example):
pip install deep_sort_realtime
# ultralytics may automatically pull torch; for best results install cpu torch explicitly if you don't have a GPU:
pip install torch --index-url https://download.pytorch.org/whl/cpu
```

3. Run the worker directly (for a given matchId and local file path):

```bash
# run the worker (it will use YOLOv8 + DeepSort if available, otherwise fallback to a simulated result)
python analysis/run_analysis.py <matchId> /absolute/path/to/server/uploads/your_video.mp4
```

CPU demo notes
--------------
- If `ultralytics` + `deep_sort_realtime` are installed, `run_analysis.py` will run a sampled detection + tracking pass and produce simple event heuristics (sprints, shots) and player tracks.
- If any dependency is missing, the script falls back to a deterministic simulator so the server remains functional for testing.

Example ffmpeg commands
------------------------

Extract frames at 2 fps (recommended for long match videos):

```bash
ffmpeg -i match.mp4 -vf fps=2 out_frames/frame_%06d.jpg
```

Sample command to produce a trimmed clip (first 60s):

```bash
ffmpeg -ss 00:00:00 -t 00:01:00 -i match.mp4 -c copy sample_60s.mp4
```

Notes
-----
- This project includes a scaffold only. The precise tracking and event
  detection logic must be implemented depending on the models and strategy
  you choose (YOLOv8 detector + DeepSort tracker or a custom ensemble). If
  you'd like I can provide a complete working example that runs on CPU, or a
  GPU-accelerated pipeline for a specified environment.
