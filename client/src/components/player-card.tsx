import { type Player } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Target, 
  ArrowUpRight, 
  Footprints, 
  Zap,
  TrendingUp
} from "lucide-react";

interface PlayerCardProps {
  player: Player;
  onClick?: () => void;
  isSelected?: boolean;
  compact?: boolean;
  className?: string;
}

export function PlayerCard({
  player,
  onClick,
  isSelected = false,
  compact = false,
  className = "",
}: PlayerCardProps) {
  const getRatingColor = (rating: number) => {
    if (rating >= 8) return "text-primary bg-primary/10";
    if (rating >= 6) return "text-chart-4 bg-chart-4/10";
    if (rating >= 4) return "text-chart-2 bg-chart-2/10";
    return "text-muted-foreground bg-muted";
  };

  const getPositionColor = (position: string) => {
    switch (position) {
      case "GK": return "bg-chart-4/20 text-chart-4";
      case "DEF": return "bg-chart-2/20 text-chart-2";
      case "MID": return "bg-chart-1/20 text-chart-1";
      case "FWD": return "bg-chart-5/20 text-chart-5";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (compact) {
    return (
      <div
        className={`flex items-center gap-3 rounded-md p-2 transition-colors ${
          isSelected ? "bg-muted" : "hover-elevate"
        } ${onClick ? "cursor-pointer" : ""} ${className}`}
        onClick={onClick}
        data-testid={`player-card-compact-${player.id}`}
      >
        <div className="relative">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="text-xs font-medium">
              {getInitials(player.name)}
            </AvatarFallback>
          </Avatar>
          <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-card text-[10px] font-bold border border-border">
            {player.jerseyNumber}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium">{player.name}</p>
          <Badge variant="secondary" className={`text-[10px] ${getPositionColor(player.position)}`}>
            {player.position}
          </Badge>
        </div>
        <div className={`rounded-md px-2 py-1 text-sm font-bold ${getRatingColor(player.rating)}`}>
          {player.rating.toFixed(1)}
        </div>
      </div>
    );
  }

  return (
    <Card
      className={`overflow-hidden transition-all ${
        isSelected ? "ring-2 ring-primary" : ""
      } ${onClick ? "cursor-pointer hover-elevate" : ""} ${className}`}
      onClick={onClick}
      data-testid={`player-card-${player.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="font-medium">
                  {getInitials(player.name)}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-card text-xs font-bold border border-border">
                {player.jerseyNumber}
              </span>
            </div>
            <div>
              <h4 className="font-display font-semibold">{player.name}</h4>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className={`text-xs ${getPositionColor(player.position)}`}>
                  {player.position}
                </Badge>
                <span className="text-xs text-muted-foreground capitalize">
                  {player.team} Team
                </span>
              </div>
            </div>
          </div>
          <div className={`rounded-md px-3 py-2 text-center ${getRatingColor(player.rating)}`}>
            <div className="text-2xl font-bold font-display">{player.rating.toFixed(1)}</div>
            <div className="text-[10px] uppercase tracking-wide opacity-80">Rating</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2">
          <div className="rounded-md bg-muted/50 p-2 text-center">
            <Target className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <div className="text-lg font-semibold">{player.goals}</div>
            <div className="text-[10px] text-muted-foreground">Goals</div>
          </div>
          <div className="rounded-md bg-muted/50 p-2 text-center">
            <ArrowUpRight className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <div className="text-lg font-semibold">{player.assists}</div>
            <div className="text-[10px] text-muted-foreground">Assists</div>
          </div>
          <div className="rounded-md bg-muted/50 p-2 text-center">
            <Footprints className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <div className="text-lg font-semibold">{player.passes}</div>
            <div className="text-[10px] text-muted-foreground">Passes</div>
          </div>
          <div className="rounded-md bg-muted/50 p-2 text-center">
            <Zap className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <div className="text-lg font-semibold">{player.sprints}</div>
            <div className="text-[10px] text-muted-foreground">Sprints</div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            <span>{player.passAccuracy}% pass accuracy</span>
          </div>
          <span>{(player.distanceCovered / 1000).toFixed(1)} km covered</span>
        </div>
      </CardContent>
    </Card>
  );
}
