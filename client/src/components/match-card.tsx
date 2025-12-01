import { type Match } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar, 
  Clock, 
  Video,
  Loader2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Link } from "wouter";

interface MatchCardProps {
  match: Match;
  className?: string;
}

export function MatchCard({ match, className = "" }: MatchCardProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  const getStatusBadge = () => {
    switch (match.status) {
      case "analyzed":
        return (
          <Badge variant="default" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Analyzed
          </Badge>
        );
      case "processing":
        return (
          <Badge variant="secondary" className="gap-1">
            <Loader2 className="h-3 w-3 animate-spin" />
            Processing
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive" className="gap-1">
            <AlertCircle className="h-3 w-3" />
            Failed
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
    }
  };

  return (
    <Link href={`/matches/${match.id}`}>
      <Card 
        className={`overflow-hidden hover-elevate cursor-pointer ${className}`}
        data-testid={`match-card-${match.id}`}
      >
        <div className="relative aspect-video bg-muted">
          {match.thumbnailUrl ? (
            <img
              src={match.thumbnailUrl}
              alt={match.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted/50">
              <Video className="h-12 w-12 text-muted-foreground/50" />
            </div>
          )}
          <div className="absolute top-2 right-2">
            {getStatusBadge()}
          </div>
          {match.status === "processing" && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
              <Progress value={match.analysisProgress} className="h-1" />
              <p className="mt-1 text-xs text-white/80">
                Analyzing... {match.analysisProgress}%
              </p>
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="font-display font-semibold mb-2 truncate" data-testid="match-title">
            {match.title}
          </h3>
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-xs text-muted-foreground truncate max-w-20">{match.homeTeam}</p>
                <p className="text-2xl font-bold font-display">{match.homeScore}</p>
              </div>
              <span className="text-muted-foreground text-sm">vs</span>
              <div className="text-center">
                <p className="text-xs text-muted-foreground truncate max-w-20">{match.awayTeam}</p>
                <p className="text-2xl font-bold font-display">{match.awayScore}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>{formatDate(match.date)}</span>
            </div>
            {match.duration > 0 && (
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{formatDuration(match.duration)}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

interface MatchCardSkeletonProps {
  className?: string;
}

export function MatchCardSkeleton({ className = "" }: MatchCardSkeletonProps) {
  return (
    <Card className={`overflow-hidden ${className}`}>
      <div className="aspect-video bg-muted animate-pulse" />
      <CardContent className="p-4 space-y-3">
        <div className="h-5 bg-muted rounded animate-pulse w-3/4" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-center space-y-1">
              <div className="h-3 bg-muted rounded animate-pulse w-12" />
              <div className="h-7 bg-muted rounded animate-pulse w-6 mx-auto" />
            </div>
            <div className="h-4 bg-muted rounded animate-pulse w-4" />
            <div className="text-center space-y-1">
              <div className="h-3 bg-muted rounded animate-pulse w-12" />
              <div className="h-7 bg-muted rounded animate-pulse w-6 mx-auto" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="h-3 bg-muted rounded animate-pulse w-20" />
          <div className="h-3 bg-muted rounded animate-pulse w-16" />
        </div>
      </CardContent>
    </Card>
  );
}
