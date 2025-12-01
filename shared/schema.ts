import { z } from "zod";

// Match status enum
export const matchStatusEnum = ["pending", "processing", "analyzed", "failed"] as const;
export type MatchStatus = typeof matchStatusEnum[number];

// Match format enum
export const matchFormatEnum = ["5v5", "11v11"] as const;
export type MatchFormat = typeof matchFormatEnum[number];

// Event types enum
export const eventTypeEnum = ["goal", "shot", "pass", "sprint", "tackle", "save", "foul", "corner", "freekick"] as const;
export type EventType = typeof eventTypeEnum[number];

// Player position enum
export const positionEnum = ["GK", "DEF", "MID", "FWD"] as const;
export type Position = typeof positionEnum[number];

// Team enum
export const teamEnum = ["home", "away"] as const;
export type Team = typeof teamEnum[number];

// Match schema
export const matchSchema = z.object({
  id: z.string(),
  title: z.string(),
  homeTeam: z.string(),
  awayTeam: z.string(),
  format: z.enum(matchFormatEnum).default("11v11"),
  homeScore: z.number().default(0),
  awayScore: z.number().default(0),
  date: z.string(),
  duration: z.number().default(0), // in seconds
  videoUrl: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  status: z.enum(matchStatusEnum).default("pending"),
  analysisProgress: z.number().default(0),
  analysisSource: z.string().optional(),
});

export type Match = z.infer<typeof matchSchema>;
export type InsertMatch = Omit<Match, "id">;

// Player schema
export const playerSchema = z.object({
  id: z.string(),
  matchId: z.string(),
  name: z.string(),
  jerseyNumber: z.number(),
  position: z.enum(positionEnum),
  team: z.enum(teamEnum),
  rating: z.number().min(0).max(10).default(0),
  // Stats
  goals: z.number().default(0),
  assists: z.number().default(0),
  shots: z.number().default(0),
  shotsOnTarget: z.number().default(0),
  passes: z.number().default(0),
  passAccuracy: z.number().default(0),
  tackles: z.number().default(0),
  sprints: z.number().default(0),
  distanceCovered: z.number().default(0), // in meters
  topSpeed: z.number().default(0), // km/h
  possession: z.number().default(0), // percentage of time with ball
});

export type Player = z.infer<typeof playerSchema>;
export type InsertPlayer = Omit<Player, "id">;

// Match event schema
export const matchEventSchema = z.object({
  id: z.string(),
  matchId: z.string(),
  playerId: z.string().optional(),
  type: z.enum(eventTypeEnum),
  timestamp: z.number(), // seconds from start
  team: z.enum(teamEnum),
  x: z.number(), // pitch position 0-100
  y: z.number(), // pitch position 0-100
  endX: z.number().optional(), // for passes, shots
  endY: z.number().optional(),
  success: z.boolean().default(true),
  description: z.string().optional(),
});

export type MatchEvent = z.infer<typeof matchEventSchema>;
export type InsertMatchEvent = Omit<MatchEvent, "id">;

// Heatmap data point schema
export const heatmapPointSchema = z.object({
  x: z.number(),
  y: z.number(),
  intensity: z.number().min(0).max(1),
});

export type HeatmapPoint = z.infer<typeof heatmapPointSchema>;

// Player heatmap schema
export const playerHeatmapSchema = z.object({
  playerId: z.string(),
  matchId: z.string(),
  points: z.array(heatmapPointSchema),
});

export type PlayerHeatmap = z.infer<typeof playerHeatmapSchema>;

// Match statistics schema
export const matchStatsSchema = z.object({
  matchId: z.string(),
  homeTeam: z.object({
    possession: z.number(),
    shots: z.number(),
    shotsOnTarget: z.number(),
    passes: z.number(),
    passAccuracy: z.number(),
    corners: z.number(),
    fouls: z.number(),
  }),
  awayTeam: z.object({
    possession: z.number(),
    shots: z.number(),
    shotsOnTarget: z.number(),
    passes: z.number(),
    passAccuracy: z.number(),
    corners: z.number(),
    fouls: z.number(),
  }),
});

export type MatchStats = z.infer<typeof matchStatsSchema>;

// Video analysis request schema
export const analyzeVideoRequestSchema = z.object({
  matchId: z.string(),
});

// API response schemas
export const apiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    error: z.string().optional(),
  });

// Insert schemas for API requests
export const insertMatchSchema = matchSchema.omit({ id: true });
export const insertPlayerSchema = playerSchema.omit({ id: true });
export const insertMatchEventSchema = matchEventSchema.omit({ id: true });

// Keep user types for compatibility
export const users = {
  id: "",
  username: "",
  password: "",
};

export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = { id: string; username: string; password: string };
