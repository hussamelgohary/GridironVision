import { analyzeVideo } from "../server/analysis";
import { storage } from "../server/storage";

async function main() {
  // create a temporary match and run analyzeVideo so developers can smoke-test
  // the analysis flow locally.
  const match = await storage.createMatch({
    title: `Test analysis ${new Date().toISOString()}`,
    homeTeam: "Home",
    awayTeam: "Away",
    homeScore: 0,
    awayScore: 0,
    date: new Date().toISOString().split("T")[0],
    duration: 5400,
    status: "processing",
    analysisProgress: 0,
    analysisSource: process.env.USE_SIMULATED_ANALYSIS !== 'false' ? 'simulated' : 'external'
  });

  console.log("Starting analysis for test match", match.id);
  await analyzeVideo(match.id);
  const final = await storage.getMatch(match.id);
  console.log("Analysis finished. Match:", final);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
