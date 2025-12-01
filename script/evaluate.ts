import fs from 'fs';
import path from 'path';

type Event = {
  id: string;
  type: string;
  timestamp: number;
  team?: string;
  confidence?: number;
};

type AnalysisFile = {
  matchId: string;
  events: Event[];
};

function loadJson(p: string): any {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function temporalMatch(gt: Event[], pred: Event[], tolerance = 2) {
  // greedy matching: for each GT try to find nearest predicted event of same type within tolerance
  const gtUsed = new Set<string>();
  const predUsed = new Set<string>();

  const matches: Array<{ gt: Event; pred: Event; dt: number }> = [];

  for (const g of gt) {
    let best: { event: Event | null; dt: number } = { event: null, dt: Number.POSITIVE_INFINITY };
    for (const p of pred) {
      if (predUsed.has(p.id)) continue;
      if (p.type !== g.type) continue;
      const dt = Math.abs(p.timestamp - g.timestamp);
      if (dt <= tolerance && dt < best.dt) {
        best = { event: p, dt };
      }
    }
    if (best.event) {
      matches.push({ gt: g, pred: best.event, dt: best.dt });
      gtUsed.add(g.id);
      predUsed.add(best.event.id);
    }
  }

  return { matches, gtUsed, predUsed };
}

function computeMetrics(gtFile: string, predFile: string, tolerance = 2) {
  const gt: AnalysisFile = loadJson(gtFile);
  const pred: AnalysisFile = loadJson(predFile);

  if (gt.matchId !== pred.matchId) {
    console.warn('warning: matchId mismatch between GT and predictions');
  }

  // Group by event type
  const gtByType = new Map<string, Event[]>();
  const predByType = new Map<string, Event[]>();

  for (const e of gt.events) {
    const t = gtByType.get(e.type) || [];
    t.push(e);
    gtByType.set(e.type, t);
  }
  for (const e of pred.events) {
    const t = predByType.get(e.type) || [];
    t.push(e);
    predByType.set(e.type, t);
  }

  const types = new Set<string>([...gtByType.keys(), ...predByType.keys()]);

  const report: any = { perType: {} };
  let totalTP = 0, totalFP = 0, totalFN = 0;

  for (const type of types) {
    const gtList = gtByType.get(type) || [];
    const predList = predByType.get(type) || [];

    const { matches, gtUsed, predUsed } = temporalMatch(gtList, predList, tolerance);

    const TP = matches.length;
    const FP = predList.length - predUsed.size;
    const FN = gtList.length - gtUsed.size;

    totalTP += TP; totalFP += FP; totalFN += FN;

    const precision = TP + FP === 0 ? 1 : TP / (TP + FP);
    const recall = TP + FN === 0 ? 1 : TP / (TP + FN);
    const f1 = (precision + recall) === 0 ? 0 : (2 * precision * recall) / (precision + recall);

    const meanDt = matches.length ? matches.reduce((s, m) => s + m.dt, 0) / matches.length : null;

    report.perType[type] = { TP, FP, FN, precision, recall, f1, meanTemporalErrorSeconds: meanDt };
  }

  const microPrecision = totalTP + totalFP === 0 ? 1 : totalTP / (totalTP + totalFP);
  const microRecall = totalTP + totalFN === 0 ? 1 : totalTP / (totalTP + totalFN);
  const microF1 = (microPrecision + microRecall) === 0 ? 0 : 2 * microPrecision * microRecall / (microPrecision + microRecall);

  report.summary = { totalTP, totalFP, totalFN, microPrecision, microRecall, microF1 };
  return report;
}

if (typeof (globalThis as any).process !== 'undefined' && (import.meta as any).main) {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: tsx script/evaluate.ts <ground_truth.json> <predictions.json> [toleranceSeconds]');
    process.exit(2);
  }
  const [gtFile, predFile, toleranceStr] = args;
  const tol = toleranceStr ? Number(toleranceStr) : 2;
  const report = computeMetrics(gtFile, predFile, tol);
  console.log(JSON.stringify(report, null, 2));
}

export { computeMetrics };
