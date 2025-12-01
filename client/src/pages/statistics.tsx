import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  Target, 
  Users, 
  Activity,
  TrendingUp,
  Award
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsCard } from "@/components/stats-card";
import { PlayerCard } from "@/components/player-card";
import { type Player, type Match } from "@shared/schema";

export default function Statistics() {
  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalMatches: number;
    totalPlayers: number;
    totalGoals: number;
    avgRating: number;
    totalShots: number;
    totalPasses: number;
    avgPossession: number;
  }>({
    queryKey: ["/api/stats/overview"],
  });

  const { data: topPlayers, isLoading: playersLoading } = useQuery<Player[]>({
    queryKey: ["/api/players/top"],
  });

  const { data: matches } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const topScorers = topPlayers?.filter(p => p.goals > 0).sort((a, b) => b.goals - a.goals).slice(0, 5) || [];
  const topAssisters = topPlayers?.filter(p => p.assists > 0).sort((a, b) => b.assists - a.assists).slice(0, 5) || [];
  const topRated = topPlayers?.sort((a, b) => b.rating - a.rating).slice(0, 5) || [];

  return (
    <div className="space-y-8 p-6" data-testid="statistics-page">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Statistics
        </h1>
        <p className="text-muted-foreground">
          Comprehensive analytics across all your matches
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <StatsCard
              title="Total Goals"
              value={stats?.totalGoals || 0}
              subtitle="Across all matches"
              icon={<Target className="h-4 w-4" />}
              trend="up"
              trendValue="+15%"
            />
            <StatsCard
              title="Total Shots"
              value={stats?.totalShots || 0}
              subtitle="Shot attempts"
              icon={<Activity className="h-4 w-4" />}
            />
            <StatsCard
              title="Total Passes"
              value={stats?.totalPasses || 0}
              subtitle="Completed passes"
              icon={<TrendingUp className="h-4 w-4" />}
            />
            <StatsCard
              title="Avg. Rating"
              value={stats?.avgRating?.toFixed(1) || "0.0"}
              subtitle="Player performance"
              icon={<Award className="h-4 w-4" />}
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Target className="h-5 w-5 text-primary" />
              Top Scorers
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {playersLoading ? (
              [...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14" />
              ))
            ) : topScorers.length > 0 ? (
              topScorers.map((player, index) => (
                <div
                  key={player.id}
                  className="flex items-center gap-3"
                  data-testid={`top-scorer-${index}`}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{player.name}</p>
                    <p className="text-xs text-muted-foreground">
                      #{player.jerseyNumber} • {player.team}
                    </p>
                  </div>
                  <span className="text-lg font-bold">{player.goals}</span>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">
                No goals recorded yet
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5 text-chart-2" />
              Top Assists
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {playersLoading ? (
              [...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14" />
              ))
            ) : topAssisters.length > 0 ? (
              topAssisters.map((player, index) => (
                <div
                  key={player.id}
                  className="flex items-center gap-3"
                  data-testid={`top-assister-${index}`}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-chart-2/10 text-xs font-bold text-chart-2">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{player.name}</p>
                    <p className="text-xs text-muted-foreground">
                      #{player.jerseyNumber} • {player.team}
                    </p>
                  </div>
                  <span className="text-lg font-bold">{player.assists}</span>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">
                No assists recorded yet
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Award className="h-5 w-5 text-chart-4" />
              Top Rated
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {playersLoading ? (
              [...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14" />
              ))
            ) : topRated.length > 0 ? (
              topRated.map((player, index) => (
                <div
                  key={player.id}
                  className="flex items-center gap-3"
                  data-testid={`top-rated-${index}`}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-chart-4/10 text-xs font-bold text-chart-4">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{player.name}</p>
                    <p className="text-xs text-muted-foreground">
                      #{player.jerseyNumber} • {player.position}
                    </p>
                  </div>
                  <span className="text-lg font-bold text-chart-4">
                    {player.rating.toFixed(1)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">
                No players rated yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Match History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {matches && matches.length > 0 ? (
            <div className="space-y-4">
              {matches.slice(0, 10).map((match) => (
                <div
                  key={match.id}
                  className="flex items-center justify-between rounded-md border p-3"
                  data-testid={`match-history-${match.id}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium">{match.homeTeam}</span>
                    <span className="font-bold">
                      {match.homeScore} - {match.awayScore}
                    </span>
                    <span className="text-sm font-medium">{match.awayTeam}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {new Date(match.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No match history available
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
