import fs from "fs";
import path from "path";
import { analyzeVideo } from "../server/analysis";
import { storage } from "../server/storage";

async function main() {
  const uploadsDir = path.resolve(process.cwd(), "server", "uploads");
  const sampleVideo = path.join(uploadsDir, "sample.mp4");

  if (!fs.existsSync(sampleVideo)) {
    console.error("No sample.mp4 found in server/uploads/. Add a small sample video at that path to test external analysis.");
    process.exit(1);
  }

  const match = await storage.createMatch({
    title: `Test external analysis ${new Date().toISOString()}`,
    homeTeam: "Home",
    awayTeam: "Away",
    homeScore: 0,
    awayScore: 0,
    date: new Date().toISOString().split("T")[0],
    duration: 5400,
    status: "processing",
    analysisProgress: 0,
    analysisSource: 'external',
    videoUrl: `/uploads/${path.basename(sampleVideo)}`,
  });

  console.log("Starting external analysis for test match", match.id);
  await analyzeVideo(match.id);
  const final = await storage.getMatch(match.id);
  console.log("Analysis finished. Match:", final);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
