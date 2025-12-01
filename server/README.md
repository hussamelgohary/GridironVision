Video analysis module
=====================

This repository ships with a simulated analysis engine by default so the app
can run without a real ML backend. The analysis entrypoint is
server/analysis.ts which exposes analyzeVideo(matchId).

Configuration
-------------

- USE_SIMULATED_ANALYSIS (env) — default true. Set to 'false' to switch the
  server into 'external' mode (the external analysis path is currently a
  placeholder and will mark jobs as failed until you implement a real
  integration).

How to plug a real analysis pipeline
-----------------------------------

1. Implement a function that runs frame extraction (ffmpeg) and sends frames
   to your model server (e.g., YOLO/DeepSort, Detectron, or a custom ensemble)
   and collects detection + tracking + pose data.
2. In server/analysis.ts implement the external path (replace placeholder) to
   call your service and persist results using storage.createPlayer,
   storage.createEvent and storage.setHeatmapData / setMatchStats.
3. Update analyzeVideo to stream progress updates to storage (analysisProgress)
   so the client shows realistic progress.

If you want help wiring a specific model (YOLOv8 tracking, detectron +
DeepSort, or Mediapipe + tracker), tell me which model and I can provide a
ready-to-run integration guide and sample code.

Python worker / YOLOv8 + DeepSort
---------------------------------

The repository now includes an analysis worker scaffold in `analysis/run_analysis.py`.
- To run the worker you'll need a Python environment and the packages listed in
   `analysis/requirements.txt` (see analysis/README.md for details).
- The server will spawn `python analysis/run_analysis.py <matchId> <videoPath>`
   when `USE_SIMULATED_ANALYSIS` is set to `false` and a match has an uploaded
   `videoUrl` in `/server/uploads`.

Example ffmpeg usage (trim to 60s sample):

```powershell
ffmpeg -ss 00:00:00 -t 00:01:00 -i match.mp4 -c copy server\uploads\sample.mp4
```

