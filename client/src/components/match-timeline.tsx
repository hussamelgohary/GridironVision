import { type MatchEvent } from "@shared/schema";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  Target, 
  ArrowUpRight, 
  Footprints, 
  Zap, 
  Shield,
  Flag,
  AlertCircle,
  CircleDot
} from "lucide-react";

interface MatchTimelineProps {
  events: MatchEvent[];
  duration: number; // match duration in seconds
  selectedEventId?: string;
  onEventClick?: (event: MatchEvent) => void;
  currentTime?: number;
  className?: string;
}

export function MatchTimeline({
  events,
  duration,
  selectedEventId,
  onEventClick,
  currentTime,
  className = "",
}: MatchTimelineProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}'${secs.toString().padStart(2, "0")}`;
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case "goal": return <Target className="h-4 w-4" />;
      case "shot": return <CircleDot className="h-4 w-4" />;
      case "pass": return <ArrowUpRight className="h-4 w-4" />;
      case "sprint": return <Zap className="h-4 w-4" />;
      case "tackle": return <Shield className="h-4 w-4" />;
      case "corner": return <Flag className="h-4 w-4" />;
      case "foul": return <AlertCircle className="h-4 w-4" />;
      default: return <Footprints className="h-4 w-4" />;
    }
  };

  const getEventColor = (type: string, team: string) => {
    const teamClass = team === "home" ? "bg-chart-1 text-primary-foreground" : "bg-chart-2 text-primary-foreground";
    switch (type) {
      case "goal": return "bg-primary text-primary-foreground";
      case "shot": return teamClass;
      default: return teamClass;
    }
  };

  const sortedEvents = [...events].sort((a, b) => a.timestamp - b.timestamp);
  const halfTimeMinute = 45 * 60;

  return (
    <div className={className} data-testid="match-timeline">
      <ScrollArea className="w-full">
        <div className="relative min-w-[600px] px-4 py-6">
          <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-muted" />
          
          {currentTime !== undefined && (
            <div
              className="absolute top-1/2 z-10 -translate-y-1/2"
              style={{ left: `${(currentTime / duration) * 100}%` }}
            >
              <div className="h-4 w-1 rounded-full bg-primary" />
            </div>
          )}

          <div
            className="absolute top-1/2 -translate-y-1/2 flex flex-col items-center"
            style={{ left: `${(halfTimeMinute / duration) * 100}%` }}
          >
            <div className="h-6 w-0.5 bg-border" />
            <span className="mt-1 text-[10px] text-muted-foreground">HT</span>
          </div>

          <div className="relative flex h-20 items-center justify-between">
            {sortedEvents.map((event) => {
              const position = (event.timestamp / duration) * 100;
              const isSelected = event.id === selectedEventId;
              const isGoal = event.type === "goal";

              return (
                <div
                  key={event.id}
                  className={`absolute flex flex-col items-center transition-all ${
                    event.team === "home" ? "-translate-y-6" : "translate-y-6"
                  } ${isSelected ? "z-20" : "z-10"}`}
                  style={{ left: `${position}%` }}
                  onClick={() => onEventClick?.(event)}
                  data-testid={`timeline-event-${event.id}`}
                >
                  <div
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 transition-all ${
                      isSelected
                        ? "scale-125 border-primary shadow-lg"
                        : "border-transparent hover:scale-110"
                    } ${getEventColor(event.type, event.team)}`}
                  >
                    {getEventIcon(event.type)}
                  </div>
                  {(isSelected || isGoal) && (
                    <div className={`mt-1 text-center ${event.team === "home" ? "-translate-y-12" : "translate-y-0"}`}>
                      <Badge variant="secondary" className="text-[10px] whitespace-nowrap">
                        {formatTime(event.timestamp)}
                      </Badge>
                      {isGoal && (
                        <div className="text-xs font-bold text-primary mt-0.5">GOAL!</div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-between text-xs text-muted-foreground">
            <span>0'</span>
            <span>15'</span>
            <span>30'</span>
            <span>45'</span>
            <span>60'</span>
            <span>75'</span>
            <span>90'</span>
          </div>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

interface EventListProps {
  events: MatchEvent[];
  selectedEventId?: string;
  onEventClick?: (event: MatchEvent) => void;
  className?: string;
}

export function EventList({
  events,
  selectedEventId,
  onEventClick,
  className = "",
}: EventListProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    return `${mins}'`;
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case "goal": return <Target className="h-4 w-4" />;
      case "shot": return <CircleDot className="h-4 w-4" />;
      case "pass": return <ArrowUpRight className="h-4 w-4" />;
      case "sprint": return <Zap className="h-4 w-4" />;
      case "tackle": return <Shield className="h-4 w-4" />;
      case "corner": return <Flag className="h-4 w-4" />;
      case "foul": return <AlertCircle className="h-4 w-4" />;
      default: return <Footprints className="h-4 w-4" />;
    }
  };

  const getEventLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const sortedEvents = [...events].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className={`space-y-2 ${className}`} data-testid="event-list">
      {sortedEvents.map((event) => {
        const isSelected = event.id === selectedEventId;
        const isGoal = event.type === "goal";

        return (
          <div
            key={event.id}
            onClick={() => onEventClick?.(event)}
            className={`flex items-center gap-3 rounded-md p-2 cursor-pointer transition-colors ${
              isSelected ? "bg-muted" : "hover-elevate"
            } ${isGoal ? "bg-primary/5" : ""}`}
            data-testid={`event-item-${event.id}`}
          >
            <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
              event.team === "home" 
                ? "bg-chart-1/20 text-chart-1" 
                : "bg-chart-2/20 text-chart-2"
            }`}>
              {getEventIcon(event.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">
                  {getEventLabel(event.type)}
                </span>
                {isGoal && (
                  <Badge variant="default" className="text-[10px]">Goal</Badge>
                )}
                {!event.success && (
                  <Badge variant="secondary" className="text-[10px]">Missed</Badge>
                )}
              </div>
              {event.description && (
                <p className="text-xs text-muted-foreground truncate">
                  {event.description}
                </p>
              )}
            </div>
            <span className="text-sm font-mono text-muted-foreground">
              {formatTime(event.timestamp)}
            </span>
          </div>
        );
      })}
      {events.length === 0 && (
        <div className="py-8 text-center text-muted-foreground">
          <Footprints className="mx-auto h-8 w-8 mb-2 opacity-50" />
          <p className="text-sm">No events detected yet</p>
        </div>
      )}
    </div>
  );
}
