import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { 
  ArrowLeft, 
  Play, 
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Maximize,
  Grid3X3,
  Users,
  Activity,
  Target,
  Clock,
  Calendar,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { FootballPitch } from "@/components/football-pitch";
import { PlayerCard } from "@/components/player-card";
import { MatchTimeline, EventList } from "@/components/match-timeline";
import { StatsCard, ComparisonBar } from "@/components/stats-card";
import { type Match, type Player, type MatchEvent, type MatchStats, type HeatmapPoint } from "@shared/schema";

export default function MatchDetail() {
  const { id } = useParams<{ id: string }>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>();
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | undefined>();
  const [showHeatmap, setShowHeatmap] = useState(true);

  const { data: match, isLoading: matchLoading } = useQuery<Match>({
    queryKey: ["/api/matches", id],
  });

  const { data: players, isLoading: playersLoading } = useQuery<Player[]>({
    queryKey: ["/api/matches", id, "players"],
    enabled: !!id,
  });

  const { data: events, isLoading: eventsLoading } = useQuery<MatchEvent[]>({
    queryKey: ["/api/matches", id, "events"],
    enabled: !!id,
  });

  const { data: stats } = useQuery<MatchStats>({
    queryKey: ["/api/matches", id, "stats"],
    enabled: !!id,
  });

  const { data: heatmapData } = useQuery<HeatmapPoint[]>({
    queryKey: ["/api/matches", id, "heatmap", selectedPlayerId],
    enabled: !!id,
  });

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleEventClick = (event: MatchEvent) => {
    setSelectedEventId(event.id);
    setCurrentTime(event.timestamp);
  };

  const homePlayers = players?.filter((p) => p.team === "home") || [];
  const awayPlayers = players?.filter((p) => p.team === "away") || [];

  if (matchLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[400px] w-full" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  if (!match) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-6">
        <h2 className="font-display text-2xl font-bold mb-2">Match not found</h2>
        <p className="text-muted-foreground mb-4">The match you're looking for doesn't exist.</p>
        <Link href="/matches">
          <Button>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Matches
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6" data-testid="match-detail-page">
      <div className="flex items-center gap-4">
        <Link href="/matches">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            {match.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatDate(match.date)}
            </span>
            {match.duration > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {Math.floor(match.duration / 60)} minutes
              </span>
            )}
            <div className="flex items-center gap-2">
              <Badge
                variant={match.status === "analyzed" ? "default" : "secondary"}
              >
                {match.status}
              </Badge>
              {match.analysisSource && (
                <Badge variant="outline" className="capitalize">
                  {match.analysisSource === "simulated" ? "Simulated analysis" : match.analysisSource}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {match.status === "processing" && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center gap-4 p-4">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <div className="flex-1">
              <p className="font-medium">Analysis in Progress</p>
              <p className="text-sm text-muted-foreground">
                AI is analyzing your match video. This may take a few minutes.
              </p>
              <Progress value={match.analysisProgress} className="mt-2 h-2" />
            </div>
            <span className="text-2xl font-bold text-primary">
              {match.analysisProgress}%
            </span>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-center gap-8 py-6">
        <div className="text-center">
          <p className="text-lg font-medium text-muted-foreground">{match.homeTeam}</p>
          <p className="text-5xl font-bold font-display" data-testid="score-home">
            {match.homeScore}
          </p>
        </div>
        <div className="text-2xl text-muted-foreground">vs</div>
        <div className="text-center">
          <p className="text-lg font-medium text-muted-foreground">{match.awayTeam}</p>
          <p className="text-5xl font-bold font-display" data-testid="score-away">
            {match.awayScore}
          </p>
        </div>
      </div>

      {match.videoUrl && (
        <Card>
          <CardContent className="p-0">
            <div className="relative aspect-video bg-black rounded-t-lg overflow-hidden">
              <video
                src={match.videoUrl}
                className="h-full w-full object-contain"
                poster={match.thumbnailUrl}
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                    onClick={() => setCurrentTime(Math.max(0, currentTime - 10))}
                    data-testid="button-skip-back"
                  >
                    <SkipBack className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                    onClick={() => setIsPlaying(!isPlaying)}
                    data-testid="button-play-pause"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="h-5 w-5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                    onClick={() => setCurrentTime(currentTime + 10)}
                    data-testid="button-skip-forward"
                  >
                    <SkipForward className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-white font-mono">
                    {formatTime(currentTime)} / {formatTime(match.duration)}
                  </span>
                  <div className="flex-1 mx-4">
                    <Slider
                      value={[currentTime]}
                      max={match.duration || 5400}
                      step={1}
                      onValueChange={([value]) => setCurrentTime(value)}
                      className="cursor-pointer"
                      data-testid="slider-video-progress"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <Maximize className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">
            <Activity className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="events" data-testid="tab-events">
            <Target className="h-4 w-4 mr-2" />
            Events
          </TabsTrigger>
          <TabsTrigger value="heatmaps" data-testid="tab-heatmaps">
            <Grid3X3 className="h-4 w-4 mr-2" />
            Heatmaps
          </TabsTrigger>
          <TabsTrigger value="players" data-testid="tab-players">
            <Users className="h-4 w-4 mr-2" />
            Players
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Shots"
              value={(stats?.homeTeam.shots || 0) + (stats?.awayTeam.shots || 0)}
              subtitle={`${stats?.homeTeam.shotsOnTarget || 0} + ${stats?.awayTeam.shotsOnTarget || 0} on target`}
              icon={<Target className="h-4 w-4" />}
            />
            <StatsCard
              title="Total Passes"
              value={(stats?.homeTeam.passes || 0) + (stats?.awayTeam.passes || 0)}
              subtitle="Completed passes"
              icon={<Activity className="h-4 w-4" />}
            />
            <StatsCard
              title="Events Detected"
              value={events?.length || 0}
              subtitle="Goals, shots, passes, tackles"
              icon={<Clock className="h-4 w-4" />}
            />
            <StatsCard
              title="Players Tracked"
              value={players?.length || 0}
              subtitle="Active on field"
              icon={<Users className="h-4 w-4" />}
            />
          </div>

          {stats && (
            <Card>
              <CardHeader>
                <CardTitle>Match Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <ComparisonBar
                  label="Possession"
                  homeValue={stats.homeTeam.possession}
                  awayValue={stats.awayTeam.possession}
                  homeLabel={match.homeTeam}
                  awayLabel={match.awayTeam}
                  showPercentage
                />
                <ComparisonBar
                  label="Shots"
                  homeValue={stats.homeTeam.shots}
                  awayValue={stats.awayTeam.shots}
                  homeLabel={match.homeTeam}
                  awayLabel={match.awayTeam}
                />
                <ComparisonBar
                  label="Shots on Target"
                  homeValue={stats.homeTeam.shotsOnTarget}
                  awayValue={stats.awayTeam.shotsOnTarget}
                  homeLabel={match.homeTeam}
                  awayLabel={match.awayTeam}
                />
                <ComparisonBar
                  label="Passes"
                  homeValue={stats.homeTeam.passes}
                  awayValue={stats.awayTeam.passes}
                  homeLabel={match.homeTeam}
                  awayLabel={match.awayTeam}
                />
                <ComparisonBar
                  label="Pass Accuracy"
                  homeValue={stats.homeTeam.passAccuracy}
                  awayValue={stats.awayTeam.passAccuracy}
                  homeLabel={match.homeTeam}
                  awayLabel={match.awayTeam}
                  unit="%"
                />
              </CardContent>
            </Card>
          )}

          {events && events.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Match Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <MatchTimeline
                  events={events}
                  duration={match.duration || 5400}
                  selectedEventId={selectedEventId}
                  onEventClick={handleEventClick}
                  currentTime={currentTime}
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Pitch View</CardTitle>
              </CardHeader>
              <CardContent>
                <FootballPitch
                  events={events || []}
                  selectedEventId={selectedEventId}
                  onEventClick={handleEventClick}
                  showGrid
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Event List</CardTitle>
              </CardHeader>
              <CardContent>
                <EventList
                  events={events || []}
                  selectedEventId={selectedEventId}
                  onEventClick={handleEventClick}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="heatmaps" className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={!selectedPlayerId ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedPlayerId(undefined)}
              data-testid="button-all-players-heatmap"
            >
              All Players
            </Button>
            {players?.slice(0, 8).map((player) => (
              <Button
                key={player.id}
                variant={selectedPlayerId === player.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedPlayerId(player.id)}
                data-testid={`button-player-heatmap-${player.id}`}
              >
                #{player.jerseyNumber} {player.name.split(" ")[0]}
              </Button>
            ))}
          </div>
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedPlayerId
                  ? `${players?.find((p) => p.id === selectedPlayerId)?.name}'s Heatmap`
                  : "Team Heatmap"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FootballPitch
                heatmapData={heatmapData || []}
                showGrid
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="players" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-chart-1" />
                {match.homeTeam}
              </h3>
              {playersLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {homePlayers.map((player) => (
                    <PlayerCard
                      key={player.id}
                      player={player}
                      compact
                      isSelected={selectedPlayerId === player.id}
                      onClick={() => setSelectedPlayerId(player.id)}
                    />
                  ))}
                  {homePlayers.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">
                      No players detected for this team yet
                    </p>
                  )}
                </div>
              )}
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-chart-2" />
                {match.awayTeam}
              </h3>
              {playersLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {awayPlayers.map((player) => (
                    <PlayerCard
                      key={player.id}
                      player={player}
                      compact
                      isSelected={selectedPlayerId === player.id}
                      onClick={() => setSelectedPlayerId(player.id)}
                    />
                  ))}
                  {awayPlayers.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">
                      No players detected for this team yet
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
