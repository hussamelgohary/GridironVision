import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import express from "express";
import multer from "multer";
import path from "path";
import { storage } from "./storage";
import { insertMatchSchema, insertPlayerSchema, insertMatchEventSchema } from "@shared/schema";
import { randomUUID } from "crypto";
import { analyzeVideo } from "./analysis";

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
  // Basic static serving for uploaded files
  const uploadsDir = path.resolve(process.cwd(), "server", "uploads");
  app.use("/uploads", express.static(uploadsDir));

  // Multer setup - store uploaded files on disk under server/uploads
  const storageEngine = multer.diskStorage({
    destination: function (_req, _file, cb) {
      cb(null, uploadsDir);
    },
    filename: function (_req, file, cb) {
      // keep original name: <timestamp>-<original>
      cb(null, `${Date.now()}-${file.originalname}`);
    },
  });
  const upload = multer({ storage: storageEngine });
  app.get("/api/matches/:id", async (req: Request, res: Response) => {
    try {
  app.post("/api/matches/upload", upload.single("file"), async (req: Request, res: Response) => {
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      // the uploaded file (if any) is available at req.file.path
      const file = (req as any).file as Express.Multer.File | undefined;
      const videoUrl = file ? `/uploads/${path.basename(file.path)}` : undefined;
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
      
      const analysisSource = process.env.USE_SIMULATED_ANALYSIS !== 'false' ? 'simulated' : 'external';

        videoUrl,
      const match = await storage.createMatch({
        title: title || `Match ${new Date().toLocaleDateString()}`,
        homeTeam: homeTeam || "Home Team",
        awayTeam: awayTeam || "Away Team",
        homeScore: 0,
        awayScore: 0,
        date: date || new Date().toISOString().split("T")[0],
        duration: 5400,
        status: "processing",
        analysisSource,
        analysisProgress: 0,
      });

      // Start video analysis (pluggable - may be simulated or real based on server config)
      analyzeVideo(match.id);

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
// The actual analysis implementation has been moved to server/analysis.ts
