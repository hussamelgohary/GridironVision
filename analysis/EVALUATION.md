Evaluation harness & metrics
============================

This document explains how to run the evaluation harness, what metrics it
computes and how to add new ground-truth / prediction fixtures.

1) Purpose
----------
The evaluation script compares predicted event sets against ground-truth
annotations and calculates per-event-type precision, recall and F1. It
also computes micro-averaged metrics across event classes and reports
mean temporal error for matched events.

2) Fixtures
-----------
Fixtures live under `analysis/fixtures/` and are simple JSON objects with
the structure:

{
  "matchId": "fixture-match-1",
  "events": [ { id, type, timestamp, team, confidence? } ]
}

3) Running evaluation
---------------------
From the repository root:

```powershell
npm run eval analysis/fixtures/ground_truth.json analysis/fixtures/predicted.json  # optional tolerance arg
```

4) Tests
--------
We include a test script `npm run test:eval` that runs evaluation on the
fixtures and asserts expected TPs/FPs/FNs. Use this to verify the harness.

5) Next improvements (recommended)
- Add confidence-aware AP computation (currently the harness uses matching
  within a temporal tolerance and computes precision/recall/F1).
- Add spatial matching (include x/y coordinates or bounding boxes and require
  spatial proximity for a match).
- Integrate evaluation into CI (see .github/workflows/evaluate.yml)
