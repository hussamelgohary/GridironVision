import { computeMetrics } from './evaluate';
import path from 'path';

async function main() {
  const fixturesDir = path.resolve(process.cwd(), 'analysis', 'fixtures');
  const gtFile = path.join(fixturesDir, 'ground_truth.json');
  const predFile = path.join(fixturesDir, 'predicted.json');

  const report = computeMetrics(gtFile, predFile, 5); // tolerance 5s for test
  console.log('Evaluation report:', JSON.stringify(report, null, 2));

  // Basic assertions
  const summary = report.summary;
  if (summary.totalTP !== 2) {
    console.error('Expected 2 true positives (goal & shot), got', summary.totalTP);
    process.exit(1);
  }

  if (summary.totalFP !== 2) {
    console.error('Expected 2 false positives, got', summary.totalFP);
    process.exit(1);
  }

  if (summary.totalFN !== 1) {
    console.error('Expected 1 false negative, got', summary.totalFN);
    process.exit(1);
  }

  console.log('evaluate fixtures test passed');
}

main().catch(err => { console.error(err); process.exit(1); });
