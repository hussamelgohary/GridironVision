import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Video, 
  Users, 
  Target, 
  Activity,
  ArrowRight,
  TrendingUp,
  Clock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatsCard } from "@/components/stats-card";
import { MatchCard, MatchCardSkeleton } from "@/components/match-card";
import { type Match } from "@shared/schema";

export default function Dashboard() {
  const { data: matches, isLoading: matchesLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalMatches: number;
    totalPlayers: number;
    totalGoals: number;
    avgRating: number;
  }>({
    queryKey: ["/api/stats/overview"],
  });

  const recentMatches = matches?.slice(0, 3) || [];
  const analyzedCount = matches?.filter(m => m.status === "analyzed").length || 0;
  const processingCount = matches?.filter(m => m.status === "processing").length || 0;

  return (
    <div className="space-y-8 p-6" data-testid="dashboard-page">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back! Here's an overview of your match analytics.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-20 mt-2" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <StatsCard
              title="Total Matches"
              value={stats?.totalMatches || 0}
              subtitle={`${analyzedCount} analyzed`}
              icon={<Video className="h-4 w-4" />}
              trend="up"
              trendValue="+12%"
            />
            <StatsCard
              title="Players Tracked"
              value={stats?.totalPlayers || 0}
              subtitle="Across all matches"
              icon={<Users className="h-4 w-4" />}
              trend="up"
              trendValue="+8%"
            />
            <StatsCard
              title="Goals Detected"
              value={stats?.totalGoals || 0}
              subtitle="Total goals scored"
              icon={<Target className="h-4 w-4" />}
              trend="up"
              trendValue="+5"
            />
            <StatsCard
              title="Avg. Rating"
              value={stats?.avgRating?.toFixed(1) || "0.0"}
              subtitle="Player performance"
              icon={<Activity className="h-4 w-4" />}
              trend="neutral"
            />
          </>
        )}
      </div>

      {processingCount > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <Clock className="h-5 w-5 text-primary animate-pulse" />
              </div>
              <div>
                <p className="font-medium">Analysis in Progress</p>
                <p className="text-sm text-muted-foreground">
                  {processingCount} match{processingCount > 1 ? "es" : ""} being processed
                </p>
              </div>
            </div>
            <Link href="/matches">
              <Button variant="outline" size="sm">
                View Progress
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold">Recent Matches</h2>
            <p className="text-sm text-muted-foreground">Your latest analyzed matches</p>
          </div>
          <Link href="/matches">
            <Button variant="ghost" size="sm">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {matchesLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <MatchCardSkeleton key={i} />
            ))}
          </div>
        ) : recentMatches.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recentMatches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Video className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="font-display text-lg font-semibold mb-2">No matches yet</h3>
            <p className="text-muted-foreground mb-4">
              Upload your first match video to get started with AI-powered analytics.
            </p>
            <Link href="/upload">
              <Button>
                Upload Match Video
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </Card>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Link href="/upload">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Video className="h-4 w-4" />
                Upload New Match
                <Badge variant="secondary" className="ml-auto">New</Badge>
              </Button>
            </Link>
            <Link href="/matches">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Activity className="h-4 w-4" />
                View All Analytics
              </Button>
            </Link>
            <Link href="/players">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Users className="h-4 w-4" />
                Browse Players
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Platform Capabilities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                <Target className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm">Event Detection</p>
                <p className="text-xs text-muted-foreground">
                  Goals, shots, passes, sprints detected automatically
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-chart-2/10">
                <Users className="h-4 w-4 text-chart-2" />
              </div>
              <div>
                <p className="font-medium text-sm">Player Tracking</p>
                <p className="text-xs text-muted-foreground">
                  Individual player performance and movement analysis
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-chart-4/10">
                <Activity className="h-4 w-4 text-chart-4" />
              </div>
              <div>
                <p className="font-medium text-sm">Heatmaps & Stats</p>
                <p className="text-xs text-muted-foreground">
                  Visual positioning data and comprehensive statistics
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
