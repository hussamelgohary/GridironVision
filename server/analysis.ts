import { randomUUID } from "crypto";
import { storage } from "./storage";
import { spawn } from "child_process";
import path from "path";

// This module contains a pluggable entry point for video analysis. By default
// it runs a simulated analysis. To integrate a real pipeline, implement
// the `runExternalAnalysis` function to talk to your ML service (FFmpeg ->
// model server -> results writer), then call `analyzeVideo`.

const USE_SIMULATED = process.env.USE_SIMULATED_ANALYSIS !== "false";

export async function analyzeVideo(matchId: string) {
  try {
    if (USE_SIMULATED) {
      await storage.updateMatch(matchId, { analysisSource: "simulated", status: "processing", analysisProgress: 0 });
      await simulateAnalysis(matchId);
    } else {
      // External analysis path — call an external Python worker that runs YOLOv8 + DeepSort
      await storage.updateMatch(matchId, { analysisSource: "external", status: "processing", analysisProgress: 0 });

      const match = await storage.getMatch(matchId);
      if (!match) {
        console.error("analyzeVideo: match not found", matchId);
        return;
      }

      // If client didn't upload a video we cannot analyze
      if (!match.videoUrl) {
        await storage.updateMatch(matchId, { status: "failed", analysisProgress: 0 });
        console.warn(`analyzeVideo: no video file uploaded for match ${matchId}.`);
        return;
      }

      // videoUrl stored as /uploads/<filename> — map to filesystem path
      const uploadsDir = path.resolve(process.cwd(), "server", "uploads");
      const filePath = path.join(uploadsDir, path.basename(match.videoUrl));

      // spawn the python worker
      const py = spawn(process.env.PYTHON_BIN || "python", [path.resolve(process.cwd(), "analysis", "run_analysis.py"), matchId, filePath], {
        stdio: ["ignore", "pipe", "pipe"],
      });

      let stdout = "";
      let stderr = "";

      py.stdout.on("data", (chunk) => {
        stdout += chunk.toString();
        // Optionally you could parse progress lines here and update storage
      });
      py.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      const exitCode: number = await new Promise((resolve) => {
        py.on("close", (code) => resolve(typeof code === "number" ? code : 1));
      });

      if (exitCode !== 0) {
        console.error("analyzeVideo python worker failed:", stderr || stdout);
        await storage.updateMatch(matchId, { status: "failed", analysisProgress: 0 });
        return;
      }

      let result: any;
      try {
        result = JSON.parse(stdout || "{}");
      } catch (err) {
        console.error("analyzeVideo: invalid json from python worker", err, stdout, stderr);
        await storage.updateMatch(matchId, { status: "failed", analysisProgress: 0 });
        return;
      }

      // Persist results from worker into storage
      try {
        // basic fields
        await storage.updateMatch(matchId, {
          homeScore: result.homeScore,
          awayScore: result.awayScore,
          status: "analyzed",
          analysisProgress: 100,
          analysisSource: result.analysisSource || "external",
        });

        if (Array.isArray(result.players)) {
          for (const p of result.players) {
            await storage.createPlayer({ matchId, ...p });
          }
        }

        if (Array.isArray(result.events)) {
          for (const e of result.events) {
            await storage.createEvent({ matchId, ...e });
          }
        }

        if (result.stats) {
          await storage.setMatchStats(matchId, result.stats);
        }

        if (result.heatmaps) {
          // result.heatmaps expected as { playerId?: points[] } or { all: points }
          for (const key of Object.keys(result.heatmaps)) {
            await storage.setHeatmapData(matchId, key, result.heatmaps[key]);
          }
        }
      } catch (err) {
        console.error("analyzeVideo: error persisting results:", err);
        await storage.updateMatch(matchId, { status: "failed" });
      }
    }
  } catch (err) {
    console.error("analyzeVideo error:", err);
    await storage.updateMatch(matchId, { status: "failed" });
  }
}

// Copied simulation engine (moved out from routes.ts). This simulates progress
// and generates demo players/events/stats/heatmaps. Keep it for local/dev use.
export async function simulateAnalysis(matchId: string) {
  const positions: Array<"GK" | "DEF" | "MID" | "FWD"> = ["GK", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "FWD", "FWD", "FWD"];
  const homeNames = ["Alex Thompson", "Jake Williams", "Ryan Davis", "Chris Martin", "Sam Wilson", "Tom Brown", "Mike Johnson", "Ben Taylor", "Luke Anderson", "Max White", "Dan Green"];
  const awayNames = ["Oscar Garcia", "Pablo Lopez", "Diego Martinez", "Carlos Sanchez", "Juan Rodriguez", "Miguel Torres", "Antonio Ruiz", "Jose Fernandez", "Luis Moreno", "Pedro Gomez", "Alejandro Diaz"];

  // Simulate progress updates
  for (let progress = 10; progress <= 100; progress += 10) {
    await new Promise(resolve => setTimeout(resolve, 500));
    await storage.updateMatch(matchId, { analysisProgress: progress });
  }

  // Generate random match data
  const homeScore = Math.floor(Math.random() * 4);
  const awayScore = Math.floor(Math.random() * 3);

  // Create players (home)
  for (let i = 0; i < homeNames.length; i++) {
    const playerId = randomUUID();
    await storage.createPlayer({
      matchId,
      name: homeNames[i],
      jerseyNumber: i + 1,
      position: positions[i],
      team: "home",
      rating: 5.5 + Math.random() * 4,
      goals: i >= 8 ? Math.floor(Math.random() * 2) : 0,
      assists: i >= 5 ? Math.floor(Math.random() * 2) : 0,
      shots: i >= 6 ? Math.floor(Math.random() * 5) : 0,
      shotsOnTarget: i >= 6 ? Math.floor(Math.random() * 3) : 0,
      passes: 20 + Math.floor(Math.random() * 40),
      passAccuracy: 70 + Math.floor(Math.random() * 25),
      tackles: Math.floor(Math.random() * 5),
      sprints: 10 + Math.floor(Math.random() * 20),
      distanceCovered: 8000 + Math.floor(Math.random() * 4000),
      topSpeed: 25 + Math.floor(Math.random() * 10),
      possession: Math.floor(Math.random() * 10),
    });

    // Generate heatmap data
    const heatmapPoints = [];
    for (let j = 0; j < 40; j++) {
      let baseX = 50, baseY = 50;
      if (positions[i] === "GK") { baseX = 10; baseY = 50; }
      else if (positions[i] === "DEF") { baseX = 25; baseY = 20 + (i % 4) * 20; }
      else if (positions[i] === "MID") { baseX = 50; baseY = 25 + (i % 3) * 25; }
      else if (positions[i] === "FWD") { baseX = 75; baseY = 30 + (i % 3) * 20; }
      
      heatmapPoints.push({
        x: Math.max(0, Math.min(100, baseX + (Math.random() - 0.5) * 30)),
        y: Math.max(0, Math.min(100, baseY + (Math.random() - 0.5) * 30)),
        intensity: 0.3 + Math.random() * 0.7,
      });
    }
    await storage.setHeatmapData(matchId, playerId, heatmapPoints);
  }

  // Create players (away)
  for (let i = 0; i < awayNames.length; i++) {
    await storage.createPlayer({
      matchId,
      name: awayNames[i],
      jerseyNumber: i + 1,
      position: positions[i],
      team: "away",
      rating: 5 + Math.random() * 4,
      goals: i >= 9 ? Math.floor(Math.random() * 2) : 0,
      assists: i >= 6 ? Math.floor(Math.random() * 1) : 0,
      shots: i >= 7 ? Math.floor(Math.random() * 4) : 0,
      shotsOnTarget: i >= 7 ? Math.floor(Math.random() * 2) : 0,
      passes: 15 + Math.floor(Math.random() * 35),
      passAccuracy: 65 + Math.floor(Math.random() * 25),
      tackles: Math.floor(Math.random() * 6),
      sprints: 8 + Math.floor(Math.random() * 18),
      distanceCovered: 7500 + Math.floor(Math.random() * 3500),
      topSpeed: 24 + Math.floor(Math.random() * 9),
      possession: Math.floor(Math.random() * 8),
    });
  }

  // Create events
  const eventTypes: Array<"goal" | "shot" | "pass" | "sprint" | "tackle"> = ["goal", "shot", "pass", "sprint", "tackle"];
  for (let i = 0; i < 15; i++) {
    const team = Math.random() > 0.5 ? "home" : "away";
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const timestamp = Math.floor(Math.random() * 5400);
    const x = 20 + Math.random() * 60;
    const y = 10 + Math.random() * 80;
    
    await storage.createEvent({
      matchId,
      type,
      timestamp,
      team,
      x,
      y,
      endX: type === "pass" || type === "shot" ? x + 10 + Math.random() * 20 : undefined,
      endY: type === "pass" || type === "shot" ? y + (Math.random() - 0.5) * 20 : undefined,
      success: Math.random() > 0.3,
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} by ${team} team`,
    });
  }

  // Add goal events
  for (let i = 0; i < homeScore; i++) {
    await storage.createEvent({
      matchId,
      type: "goal",
      timestamp: 600 + Math.floor(Math.random() * 4800),
      team: "home",
      x: 85 + Math.random() * 10,
      y: 40 + Math.random() * 20,
      endX: 95 + Math.random() * 5,
      endY: 45 + Math.random() * 10,
      success: true,
      description: "Goal scored!",
    });
  }

  for (let i = 0; i < awayScore; i++) {
    await storage.createEvent({
      matchId,
      type: "goal",
      timestamp: 600 + Math.floor(Math.random() * 4800),
      team: "away",
      x: 85 + Math.random() * 10,
      y: 40 + Math.random() * 20,
      endX: 95 + Math.random() * 5,
      endY: 45 + Math.random() * 10,
      success: true,
      description: "Goal scored!",
    });
  }

  // Create match stats
  const homePossession = 40 + Math.floor(Math.random() * 25);
  await storage.setMatchStats(matchId, {
    matchId,
    homeTeam: {
      possession: homePossession,
      shots: 8 + Math.floor(Math.random() * 10),
      shotsOnTarget: 3 + Math.floor(Math.random() * 5),
      passes: 300 + Math.floor(Math.random() * 200),
      passAccuracy: 75 + Math.floor(Math.random() * 15),
      corners: Math.floor(Math.random() * 8),
      fouls: 5 + Math.floor(Math.random() * 10),
    },
    awayTeam: {
      possession: 100 - homePossession,
      shots: 5 + Math.floor(Math.random() * 8),
      shotsOnTarget: 2 + Math.floor(Math.random() * 4),
      passes: 250 + Math.floor(Math.random() * 150),
      passAccuracy: 70 + Math.floor(Math.random() * 15),
      corners: Math.floor(Math.random() * 6),
      fouls: 6 + Math.floor(Math.random() * 8),
    },
  });

  // Generate overall heatmap
  const allHeatmapPoints = [];
  for (let i = 0; i < 150; i++) {
    allHeatmapPoints.push({
      x: Math.random() * 100,
      y: Math.random() * 100,
      intensity: 0.2 + Math.random() * 0.6,
    });
  }
  await storage.setHeatmapData(matchId, "all", allHeatmapPoints);

  // Update match as analyzed
  await storage.updateMatch(matchId, {
    status: "analyzed",
    analysisProgress: 100,
    homeScore,
    awayScore,
  });
}

export default { analyzeVideo, simulateAnalysis };
