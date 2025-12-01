#!/usr/bin/env python3
"""
Minimal YOLOv8 + DeepSort integration scaffold.

This script will try to import the ultralytics package and a deep-sort tracker, and
perform detection + tracking on the input video. If the necessary packages are not
available it will fall back to a simulated result (useful for local testing).

Usage:
  python run_analysis.py <matchId> <videoPath>

Output: prints a single JSON object to stdout containing players, events, heatmaps,
stats and final scores. analyzeVideo expects this format.
"""
import sys
import json
import time
import os

match_id = sys.argv[1] if len(sys.argv) > 1 else None
video_path = sys.argv[2] if len(sys.argv) > 2 else None

if not match_id or not video_path:
    print(json.dumps({"error": "matchId and videoPath required"}))
    sys.exit(2)

# try to import the real detector/tracker; otherwise fallback to a simulation
HAVE_ULTRALYTICS = False
HAVE_DEEPSORT = False

try:
    from ultralytics import YOLO
    import cv2
    HAVE_ULTRALYTICS = True
except Exception:
    HAVE_ULTRALYTICS = False

try:
    # deep_sort_realtime provides a convenient python tracker (pip package)
    # https://github.com/levan92/deep_sort_realtime
    from deep_sort_realtime.deepsort_tracker import DeepSort
    HAVE_DEEPSORT = True
except Exception:
    HAVE_DEEPSORT = False


def normalize_bbox_xyxy(bbox, width, height):
    x1, y1, x2, y2 = bbox
    cx = ((x1 + x2) / 2.0) / width * 100.0
    cy = ((y1 + y2) / 2.0) / height * 100.0
    return [cx, cy]


def simple_centroid_tracker(detections_by_frame, max_distance_px=80):
    """Naive centroid tracker for demo purposes (works without deep_sort).

    detections_by_frame: dict frame_idx -> list of {bbox, class, conf}
    returns tracks: dict track_id -> {frames: [...], bboxes: [...], class}
    """
    tracks = {}
    next_id = 1

    def centroid(b):
        x1, y1, x2, y2 = b
        return ((x1 + x2) / 2.0, (y1 + y2) / 2.0)

    last_centroids = {}

    for frame_idx in sorted(detections_by_frame.keys()):
        dets = detections_by_frame[frame_idx]
        assigned = set()
        # compute centroids
        det_centroids = [centroid(d['bbox']) for d in dets]

        # try to match existing tracks
        for tid, info in tracks.items():
            # use last bbox if exists
            if info['bboxes']:
                last = info['bboxes'][-1]
                lx, ly = centroid(last)
            else:
                continue

            best_idx = None
            best_d = None
            for i, c in enumerate(det_centroids):
                if i in assigned:
                    continue
                dx = c[0] - lx
                dy = c[1] - ly
                d = (dx * dx + dy * dy) ** 0.5
                if best_d is None or d < best_d:
                    best_d = d
                    best_idx = i

            if best_idx is not None and best_d is not None and best_d <= max_distance_px:
                # assign
                assigned.add(best_idx)
                matched = dets[best_idx]
                info['frames'].append(frame_idx)
                info['bboxes'].append(matched['bbox'])
                info['confs'].append(matched.get('conf', 0.0))

        # create new tracks for unmatched dets
        for i, d in enumerate(dets):
            if i in assigned:
                continue
            tid = f't{next_id}'
            next_id += 1
            tracks[tid] = {
                'frames': [frame_idx],
                'bboxes': [d['bbox']],
                'confs': [d.get('conf', 0.0)],
                'class': d.get('class', None),
            }

    return tracks


def run_detection_and_tracking(video_path: str, sample_fps: float = 2.0):
    # Runs detection and tracking using ultralytics + deep_sort_realtime when
    # available. Falls back to a simple centroid tracker if deep-sort is missing.
    import cv2

    model = YOLO('yolov8n.pt')
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 1280)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 720)

    # sample_every in frames
    sample_every = max(1, int(fps / sample_fps))

    # accum per-frame detections
    detections_by_frame = {}
    frame_idx = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_idx % sample_every == 0:
            # run detection on this frame
            # model(frame) returns a Results object
            res = model(frame)[0]
            boxes = []
            # boxes.data: list of [x1,y1,x2,y2,conf,class]
            for det in getattr(res, 'boxes').data.tolist():
                x1, y1, x2, y2, conf, cls = det
                boxes.append({'bbox': [float(x1), float(y1), float(x2), float(y2)], 'conf': float(conf), 'class': int(cls)})

            detections_by_frame[frame_idx] = boxes

        frame_idx += 1

    cap.release()

    # Tracking
    player_tracks = {}
    ball_tracks = {}

    # We'll separate detections into person vs ball (COCO person=0, sports ball ~=32)
    PERSON_CLASS = 0
    BALL_CLASSES = {32, 33}  # try 32; include 33 to be permissive

    # prepare per-frame lists for the centroid tracker
    per_frame_players = {}
    per_frame_balls = {}

    for fidx, dets in detections_by_frame.items():
        players = [d for d in dets if int(d.get('class', -1)) == PERSON_CLASS and d.get('conf', 0) > 0.3]
        balls = [d for d in dets if int(d.get('class', -1)) in BALL_CLASSES and d.get('conf', 0) > 0.2]
        per_frame_players[fidx] = players
        per_frame_balls[fidx] = balls

    if HAVE_DEEPSORT:
        # try to use DeepSort for players
        try:
            tracker = DeepSort(max_age=30)
            # deep_sort_realtime expects boxes in [x1,y1,x2,y2]
            tracks_map = {}
            next_tid = 1

            for fidx in sorted(per_frame_players.keys()):
                dets = per_frame_players[fidx]
                boxes = [d['bbox'] for d in dets]
                confidences = [d['conf'] for d in dets]
                classes = [d['class'] for d in dets]

                # update_tracks API may accept list of detections
                try:
                    tracks = tracker.update_tracks(boxes, confidences, classes_list=classes)
                except TypeError:
                    tracks = tracker.update_tracks(boxes, confidences)

                for tr in tracks:
                    if not tr.is_confirmed():
                        continue
                    tid = tr.track_id
                    bbox = tr.to_tlbr()  # (top, left, bottom, right) or to_tlbr depending on lib
                    # normalize to x1,y1,x2,y2
                    if tid not in tracks_map:
                        tracks_map[tid] = {'frames': [], 'bboxes': [], 'confs': [], 'class': PERSON_CLASS}
                    tracks_map[tid]['frames'].append(fidx)
                    tracks_map[tid]['bboxes'].append([float(bbox[1]), float(bbox[0]), float(bbox[3]), float(bbox[2])])
                    tracks_map[tid]['confs'].append(1.0)

            player_tracks = tracks_map

        except Exception:
            # fallback to centroid tracker
            player_tracks = simple_centroid_tracker(per_frame_players)
    else:
        player_tracks = simple_centroid_tracker(per_frame_players)

    # ball tracking (we'll do centroid tracker for ball even if deepsort present)
    ball_tracks = simple_centroid_tracker(per_frame_balls, max_distance_px=120)

    # convert tracks to player objects (simplified)
    players_out = []
    for tid, info in player_tracks.items():
        # pick median bbox to compute approximate position
        frames = info['frames']
        bboxes = info['bboxes']
        mid_idx = len(bboxes) // 2
        center = normalize_bbox_xyxy(bboxes[mid_idx], width, height)
        pid = f"player-{tid}"
        players_out.append({
            'id': pid,
            'matchId': match_id,
            'name': pid,
            'jerseyNumber': None,
            'position': 'MID',
            'team': 'unknown',
            'rating': round(5.0 + (len(frames) / max(1, frame_idx)) * 4.0, 2),
            'goals': 0,
            'assists': 0,
            'shots': 0,
            'shotsOnTarget': 0,
            'passes': 0,
            'passAccuracy': 0,
            'tackles': 0,
            'sprints': 0,
            'distanceCovered': int(len(frames) * (width + height) / 100),
            'topSpeed': 0,
            'possession': 0,
        })

    # Simple event heuristics
    events_out = []

    # sprint detection: if a track moves more than threshold pixels between sampled frames
    sprint_threshold_px = max(30, min(width, height) * 0.05)
    sprint_duration_frames = 2

    for tid, info in player_tracks.items():
        frames = info['frames']
        bboxes = info['bboxes']
        speeds = []
        for i in range(1, len(bboxes)):
            c1 = ((bboxes[i-1][0] + bboxes[i-1][2]) / 2.0, (bboxes[i-1][1] + bboxes[i-1][3]) / 2.0)
            c2 = ((bboxes[i][0] + bboxes[i][2]) / 2.0, (bboxes[i][1] + bboxes[i][3]) / 2.0)
            dx = c2[0] - c1[0]
            dy = c2[1] - c1[1]
            speeds.append((dx*dx + dy*dy) ** 0.5)

        # find runs of high speed
        run_count = 0
        for idx, s in enumerate(speeds):
            if s >= sprint_threshold_px:
                run_count += 1
                if run_count >= sprint_duration_frames:
                    # event timestamp approximate
                    fstamp = frames[idx]
                    events_out.append({
                        'id': f'sprint-{tid}-{idx}',
                        'type': 'sprint',
                        'timestamp': int(fstamp),
                        'team': 'unknown',
                        'playerId': f'player-{tid}',
                        'confidence': 0.8,
                    })
                    run_count = 0
            else:
                run_count = 0

    # shot detection: if a ball track exists and in a frame the ball speed is high
    if ball_tracks:
        for btid, binfo in ball_tracks.items():
            bframes = binfo['frames']
            bbboxes = binfo['bboxes']
            for i in range(1, len(bbboxes)):
                c1 = ((bbboxes[i-1][0] + bbboxes[i-1][2]) / 2.0, (bbboxes[i-1][1] + bbboxes[i-1][3]) / 2.0)
                c2 = ((bbboxes[i][0] + bbboxes[i][2]) / 2.0, (bbboxes[i][1] + bbboxes[i][3]) / 2.0)
                dx = c2[0] - c1[0]
                dy = c2[1] - c1[1]
                v = (dx*dx + dy*dy) ** 0.5
                if v > sprint_threshold_px * 1.5:
                    # check if near goal: normalized x
                    center_norm = ( (bbboxes[i][0] + bbboxes[i][2]) / 2.0 ) / width
                    # left & right side near goals
                    if center_norm < 0.12 or center_norm > 0.88:
                        events_out.append({
                            'id': f'shot-{btid}-{i}',
                            'type': 'shot',
                            'timestamp': int(bframes[i]),
                            'team': 'unknown',
                            'confidence': 0.7,
                        })

    result = {
        'matchId': match_id,
        'analysisSource': 'yolov8+deepsort' if HAVE_DEEPSORT else 'yolov8+centroid',
        'homeScore': 0,
        'awayScore': 0,
        'players': players_out,
        'events': events_out,
        'heatmaps': {'all': []},
        'stats': {},
    }

    print(json.dumps(result))
    sys.exit(0)

# Otherwise fall back to a deterministic simulated result so the server can ingest it
import random
random.seed(42)

home_score = random.randint(0, 3)
away_score = random.randint(0, 2)

players = []
positions = ['GK', 'DEF', 'DEF', 'DEF', 'DEF', 'MID', 'MID', 'MID', 'FWD', 'FWD', 'FWD']
home_names = [f"Home_{i+1}" for i in range(11)]
away_names = [f"Away_{i+1}" for i in range(11)]

player_ids = []
for i, name in enumerate(home_names):
    pid = f"h-{i+1}"
    player_ids.append(pid)
    players.append({
        'id': pid,
        'team': 'home',
        'name': name,
        'jerseyNumber': i+1,
        'position': positions[i],
        'rating': 5.5 + random.random() * 4,
        'goals': 1 if i >= 8 and random.random() > 0.6 else 0,
    })

for i, name in enumerate(away_names):
    pid = f"a-{i+1}"
    player_ids.append(pid)
    players.append({
        'id': pid,
        'team': 'away',
        'name': name,
        'jerseyNumber': i+1,
        'position': positions[i],
        'rating': 5.0 + random.random() * 4,
        'goals': 1 if i >= 9 and random.random() > 0.7 else 0,
    })

# events — create a handful of sample events
event_types = ['goal', 'shot', 'pass', 'sprint', 'tackle']
events = []
for i in range(15):
    team = 'home' if random.random() > 0.5 else 'away'
    events.append({
        'id': f'e-{i}',
        'type': random.choice(event_types),
        'timestamp': int(random.random() * 5400),
        'team': team,
        'x': random.random() * 100,
        'y': random.random() * 100,
    })

# heatmap (aggregate)
heatmap = []
for i in range(150):
    heatmap.append({
        'x': random.random() * 100,
        'y': random.random() * 100,
        'intensity': 0.2 + random.random() * 0.6,
    })

stats = {
    'matchId': match_id,
    'homeTeam': {
        'possession': 50 + random.randint(-10, 10),
        'shots': 8 + random.randint(0, 8),
        'shotsOnTarget': 3 + random.randint(0, 5),
        'passes': 300 + random.randint(0, 300),
        'passAccuracy': 70 + random.randint(0, 20),
        'corners': random.randint(0, 6),
        'fouls': random.randint(0, 10),
    },
    'awayTeam': {
        'possession': 50 + random.randint(-10, 10),
        'shots': 5 + random.randint(0, 6),
        'shotsOnTarget': 2 + random.randint(0, 3),
        'passes': 250 + random.randint(0, 200),
        'passAccuracy': 65 + random.randint(0, 25),
        'corners': random.randint(0, 5),
        'fouls': random.randint(0, 10),
    }
}

result = {
    'matchId': match_id,
    'analysisSource': 'simulated-fallthrough',
    'homeScore': home_score,
    'awayScore': away_score,
    'players': players,
    'events': events,
    'heatmaps': {'all': heatmap},
    'stats': stats,
}

print(json.dumps(result))
sys.exit(0)
