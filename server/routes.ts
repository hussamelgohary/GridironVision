import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMatchSchema, insertPlayerSchema, insertMatchEventSchema } from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Get all matches
  app.get("/api/matches", async (req: Request, res: Response) => {
    try {
      const matches = await storage.getMatches();
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  // Get single match
  app.get("/api/matches/:id", async (req: Request, res: Response) => {
    try {
      const match = await storage.getMatch(req.params.id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }
      res.json(match);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch match" });
    }
  });

  // Create match (for video upload)
  app.post("/api/matches/upload", async (req: Request, res: Response) => {
    try {
      const { title, homeTeam, awayTeam, date } = req.body;
      
      const match = await storage.createMatch({
        title: title || `Match ${new Date().toLocaleDateString()}`,
        homeTeam: homeTeam || "Home Team",
        awayTeam: awayTeam || "Away Team",
        homeScore: 0,
        awayScore: 0,
        date: date || new Date().toISOString().split("T")[0],
        duration: 5400,
        status: "processing",
        analysisProgress: 0,
      });

      // Simulate video analysis progress
      simulateAnalysis(match.id);

      res.json(match);
    } catch (error) {
      res.status(500).json({ error: "Failed to create match" });
    }
  });

  // Update match
  app.patch("/api/matches/:id", async (req: Request, res: Response) => {
    try {
      const match = await storage.updateMatch(req.params.id, req.body);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }
      res.json(match);
    } catch (error) {
      res.status(500).json({ error: "Failed to update match" });
    }
  });

  // Delete match
  app.delete("/api/matches/:id", async (req: Request, res: Response) => {
    try {
      const success = await storage.deleteMatch(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Match not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete match" });
    }
  });

  // Get players for a match
  app.get("/api/matches/:id/players", async (req: Request, res: Response) => {
    try {
      const players = await storage.getPlayersByMatch(req.params.id);
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  // Get events for a match
  app.get("/api/matches/:id/events", async (req: Request, res: Response) => {
    try {
      const events = await storage.getEventsByMatch(req.params.id);
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  // Get stats for a match
  app.get("/api/matches/:id/stats", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getMatchStats(req.params.id);
      if (!stats) {
        return res.status(404).json({ error: "Stats not found" });
      }
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Get heatmap data for a match
  app.get("/api/matches/:id/heatmap", async (req: Request, res: Response) => {
    try {
      const playerId = req.query.playerId as string | undefined;
      const heatmap = await storage.getHeatmapData(req.params.id, playerId);
      res.json(heatmap);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch heatmap data" });
    }
  });

  // Get all players
  app.get("/api/players", async (req: Request, res: Response) => {
    try {
      const players = await storage.getPlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch players" });
    }
  });

  // Get top players
  app.get("/api/players/top", async (req: Request, res: Response) => {
    try {
      const players = await storage.getPlayers();
      const sortedPlayers = players.sort((a, b) => b.rating - a.rating);
      res.json(sortedPlayers.slice(0, 20));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch top players" });
    }
  });

  // Get single player
  app.get("/api/players/:id", async (req: Request, res: Response) => {
    try {
      const player = await storage.getPlayer(req.params.id);
      if (!player) {
        return res.status(404).json({ error: "Player not found" });
      }
      res.json(player);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch player" });
    }
  });

  // Get overview stats
  app.get("/api/stats/overview", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getOverviewStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch overview stats" });
    }
  });

  return httpServer;
}

// Simulate AI video analysis
async function simulateAnalysis(matchId: string) {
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

  // Create players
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
