import { 
  type Match, 
  type InsertMatch, 
  type Player, 
  type InsertPlayer,
  type MatchEvent,
  type InsertMatchEvent,
  type MatchStats,
  type HeatmapPoint,
  type User, 
  type InsertUser 
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Match methods
  getMatches(): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined>;
  deleteMatch(id: string): Promise<boolean>;

  // Player methods
  getPlayers(): Promise<Player[]>;
  getPlayersByMatch(matchId: string): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, updates: Partial<Player>): Promise<Player | undefined>;

  // Event methods
  getEventsByMatch(matchId: string): Promise<MatchEvent[]>;
  getEvent(id: string): Promise<MatchEvent | undefined>;
  createEvent(event: InsertMatchEvent): Promise<MatchEvent>;

  // Stats methods
  getMatchStats(matchId: string): Promise<MatchStats | undefined>;
  setMatchStats(matchId: string, stats: MatchStats): Promise<void>;
  getOverviewStats(): Promise<{
    totalMatches: number;
    totalPlayers: number;
    totalGoals: number;
    avgRating: number;
    totalShots: number;
    totalPasses: number;
    avgPossession: number;
  }>;

  // Heatmap methods
  getHeatmapData(matchId: string, playerId?: string): Promise<HeatmapPoint[]>;
  setHeatmapData(matchId: string, playerId: string, points: HeatmapPoint[]): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private matches: Map<string, Match>;
  private players: Map<string, Player>;
  private events: Map<string, MatchEvent>;
  private matchStats: Map<string, MatchStats>;
  private heatmaps: Map<string, HeatmapPoint[]>;

  constructor() {
    this.users = new Map();
    this.matches = new Map();
    this.players = new Map();
    this.events = new Map();
    this.matchStats = new Map();
    this.heatmaps = new Map();
    
    this.seedDemoData();
  }

  private seedDemoData() {
    const match1Id = randomUUID();
    const match2Id = randomUUID();
    
    const demoMatches: Match[] = [
      {
        id: match1Id,
        title: "League Match - Round 5",
        homeTeam: "FC United",
        awayTeam: "City Rovers",
        homeScore: 3,
        awayScore: 1,
        date: "2024-11-28",
        duration: 5400,
        status: "analyzed",
        analysisSource: "simulated",
        analysisProgress: 100,
      },
      {
        id: match2Id,
        title: "Cup Semifinal",
        homeTeam: "FC United",
        awayTeam: "Athletic FC",
        homeScore: 2,
        awayScore: 2,
        date: "2024-11-25",
        duration: 5400,
        status: "analyzed",
        analysisSource: "simulated",
        analysisProgress: 100,
      },
    ];

    demoMatches.forEach(match => this.matches.set(match.id, match));

    const positions: Array<"GK" | "DEF" | "MID" | "FWD"> = ["GK", "DEF", "DEF", "DEF", "DEF", "MID", "MID", "MID", "FWD", "FWD", "FWD"];
    const homeNames = ["Marcus Johnson", "David Silva", "James Rodriguez", "Carlos Vela", "Roberto Firmino", "Kevin De Bruyne", "Luka Modric", "Bruno Fernandes", "Kylian Mbappe", "Erling Haaland", "Mohamed Salah"];
    const awayNames = ["Jan Oblak", "Virgil van Dijk", "Ruben Dias", "Marquinhos", "Trent Alexander", "N'Golo Kante", "Casemiro", "Pedri", "Vinicius Jr", "Robert Lewandowski", "Harry Kane"];

    homeNames.forEach((name, i) => {
      const playerId = randomUUID();
      const player: Player = {
        id: playerId,
        matchId: match1Id,
        name,
        jerseyNumber: i + 1,
        position: positions[i],
        team: "home",
        rating: 6 + Math.random() * 3.5,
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
      };
      this.players.set(playerId, player);
      
      const heatmapPoints: HeatmapPoint[] = [];
      for (let j = 0; j < 50; j++) {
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
      this.heatmaps.set(`${match1Id}-${playerId}`, heatmapPoints);
    });

    awayNames.forEach((name, i) => {
      const playerId = randomUUID();
      const player: Player = {
        id: playerId,
        matchId: match1Id,
        name,
        jerseyNumber: i + 1,
        position: positions[i],
        team: "away",
        rating: 5.5 + Math.random() * 3,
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
      };
      this.players.set(playerId, player);
    });

    const eventTypes: Array<"goal" | "shot" | "pass" | "sprint" | "tackle"> = ["goal", "shot", "pass", "sprint", "tackle"];
    const demoEvents: MatchEvent[] = [
      { id: randomUUID(), matchId: match1Id, type: "goal", timestamp: 720, team: "home", x: 88, y: 50, endX: 95, endY: 48, success: true, description: "Header from corner" },
      { id: randomUUID(), matchId: match1Id, type: "shot", timestamp: 540, team: "home", x: 75, y: 45, endX: 98, endY: 52, success: false, description: "Shot saved by goalkeeper" },
      { id: randomUUID(), matchId: match1Id, type: "goal", timestamp: 1800, team: "away", x: 82, y: 55, endX: 96, endY: 50, success: true, description: "Counter attack finish" },
      { id: randomUUID(), matchId: match1Id, type: "goal", timestamp: 2700, team: "home", x: 90, y: 48, endX: 97, endY: 50, success: true, description: "Penalty conversion" },
      { id: randomUUID(), matchId: match1Id, type: "shot", timestamp: 3200, team: "away", x: 70, y: 60, endX: 95, endY: 45, success: false, description: "Long range effort" },
      { id: randomUUID(), matchId: match1Id, type: "goal", timestamp: 4500, team: "home", x: 85, y: 52, endX: 96, endY: 50, success: true, description: "Volley from edge of box" },
      { id: randomUUID(), matchId: match1Id, type: "pass", timestamp: 300, team: "home", x: 30, y: 50, endX: 60, endY: 40, success: true, description: "Through ball" },
      { id: randomUUID(), matchId: match1Id, type: "tackle", timestamp: 900, team: "away", x: 35, y: 60, success: true, description: "Clean sliding tackle" },
      { id: randomUUID(), matchId: match1Id, type: "sprint", timestamp: 1200, team: "home", x: 50, y: 30, endX: 75, endY: 35, success: true, description: "Counter attack run" },
      { id: randomUUID(), matchId: match1Id, type: "pass", timestamp: 1500, team: "home", x: 45, y: 55, endX: 70, endY: 45, success: true, description: "Key pass" },
    ];

    demoEvents.forEach(event => this.events.set(event.id, event));

    const stats1: MatchStats = {
      matchId: match1Id,
      homeTeam: {
        possession: 58,
        shots: 14,
        shotsOnTarget: 7,
        passes: 456,
        passAccuracy: 87,
        corners: 6,
        fouls: 9,
      },
      awayTeam: {
        possession: 42,
        shots: 8,
        shotsOnTarget: 3,
        passes: 312,
        passAccuracy: 79,
        corners: 3,
        fouls: 12,
      },
    };
    this.matchStats.set(match1Id, stats1);

    const allHeatmapPoints: HeatmapPoint[] = [];
    for (let i = 0; i < 200; i++) {
      allHeatmapPoints.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        intensity: 0.2 + Math.random() * 0.6,
      });
    }
    this.heatmaps.set(`${match1Id}-all`, allHeatmapPoints);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getMatches(): Promise<Match[]> {
    return Array.from(this.matches.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  async getMatch(id: string): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const match: Match = { ...insertMatch, id };
    this.matches.set(id, match);
    return match;
  }

  async updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined> {
    const match = this.matches.get(id);
    if (!match) return undefined;
    const updatedMatch = { ...match, ...updates };
    this.matches.set(id, updatedMatch);
    return updatedMatch;
  }

  async deleteMatch(id: string): Promise<boolean> {
    return this.matches.delete(id);
  }

  async getPlayers(): Promise<Player[]> {
    return Array.from(this.players.values());
  }

  async getPlayersByMatch(matchId: string): Promise<Player[]> {
    return Array.from(this.players.values()).filter(
      (player) => player.matchId === matchId
    );
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const id = randomUUID();
    const player: Player = { ...insertPlayer, id };
    this.players.set(id, player);
    return player;
  }

  async updatePlayer(id: string, updates: Partial<Player>): Promise<Player | undefined> {
    const player = this.players.get(id);
    if (!player) return undefined;
    const updatedPlayer = { ...player, ...updates };
    this.players.set(id, updatedPlayer);
    return updatedPlayer;
  }

  async getEventsByMatch(matchId: string): Promise<MatchEvent[]> {
    return Array.from(this.events.values())
      .filter((event) => event.matchId === matchId)
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  async getEvent(id: string): Promise<MatchEvent | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertMatchEvent): Promise<MatchEvent> {
    const id = randomUUID();
    const event: MatchEvent = { ...insertEvent, id };
    this.events.set(id, event);
    return event;
  }

  async getMatchStats(matchId: string): Promise<MatchStats | undefined> {
    return this.matchStats.get(matchId);
  }

  async setMatchStats(matchId: string, stats: MatchStats): Promise<void> {
    this.matchStats.set(matchId, stats);
  }

  async getOverviewStats(): Promise<{
    totalMatches: number;
    totalPlayers: number;
    totalGoals: number;
    avgRating: number;
    totalShots: number;
    totalPasses: number;
    avgPossession: number;
  }> {
    const matches = Array.from(this.matches.values());
    const players = Array.from(this.players.values());
    const allStats = Array.from(this.matchStats.values());

    const totalGoals = players.reduce((sum, p) => sum + p.goals, 0);
    const avgRating = players.length > 0 
      ? players.reduce((sum, p) => sum + p.rating, 0) / players.length 
      : 0;
    const totalShots = allStats.reduce((sum, s) => sum + s.homeTeam.shots + s.awayTeam.shots, 0);
    const totalPasses = allStats.reduce((sum, s) => sum + s.homeTeam.passes + s.awayTeam.passes, 0);
    const avgPossession = allStats.length > 0
      ? allStats.reduce((sum, s) => sum + s.homeTeam.possession, 0) / allStats.length
      : 50;

    return {
      totalMatches: matches.length,
      totalPlayers: players.length,
      totalGoals,
      avgRating,
      totalShots,
      totalPasses,
      avgPossession,
    };
  }

  async getHeatmapData(matchId: string, playerId?: string): Promise<HeatmapPoint[]> {
    const key = playerId ? `${matchId}-${playerId}` : `${matchId}-all`;
    return this.heatmaps.get(key) || [];
  }

  async setHeatmapData(matchId: string, playerId: string, points: HeatmapPoint[]): Promise<void> {
    this.heatmaps.set(`${matchId}-${playerId}`, points);
  }
}

export const storage = new MemStorage();
