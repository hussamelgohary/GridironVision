import { type HeatmapPoint, type MatchEvent, type MatchFormat } from "@shared/schema";

interface FootballPitchProps {
  width?: number;
  height?: number;
  format?: MatchFormat;
  heatmapData?: HeatmapPoint[];
  events?: MatchEvent[];
  showGrid?: boolean;
  selectedEventId?: string;
  onEventClick?: (event: MatchEvent) => void;
  className?: string;
}

export function FootballPitch({
  width = 600,
  height = 400,
  format = "11v11",
  heatmapData = [],
  events = [],
  showGrid = false,
  selectedEventId,
  onEventClick,
  className = "",
}: FootballPitchProps) {
  // 5v5 has a wider, shorter aspect ratio compared to 11v11
  const aspectRatio = format === "5v5" ? 80 / 52 : 105 / 68;
  const pitchWidth = 100;
  const pitchHeight = pitchWidth / aspectRatio;
  
  const viewBoxWidth = 110;
  const viewBoxHeight = viewBoxWidth / aspectRatio;
  const offsetX = (viewBoxWidth - pitchWidth) / 2;
  const offsetY = (viewBoxHeight - pitchHeight) / 2;

  const getEventColor = (type: string) => {
    switch (type) {
      case "goal": return "hsl(var(--chart-1))";
      case "shot": return "hsl(var(--chart-4))";
      case "pass": return "hsl(var(--chart-2))";
      case "sprint": return "hsl(var(--chart-3))";
      case "tackle": return "hsl(var(--chart-5))";
      default: return "hsl(var(--muted-foreground))";
    }
  };

  return (
    <div className={`relative ${className}`} data-testid="football-pitch">
      <svg
        viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
        width={width}
        height={height}
        className="w-full h-auto"
      >
        <defs>
          <linearGradient id="pitchGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(142, 50%, 35%)" />
            <stop offset="50%" stopColor="hsl(142, 55%, 32%)" />
            <stop offset="100%" stopColor="hsl(142, 50%, 35%)" />
          </linearGradient>
          <pattern id="grassPattern" patternUnits="userSpaceOnUse" width="4" height="4">
            <rect width="4" height="4" fill="url(#pitchGradient)" />
            <rect x="0" y="0" width="2" height="4" fill="hsl(142, 52%, 33%)" fillOpacity="0.3" />
          </pattern>
          <radialGradient id="heatmapGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(var(--chart-5))" stopOpacity="0.8" />
            <stop offset="50%" stopColor="hsl(var(--chart-4))" stopOpacity="0.5" />
            <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect
          x={offsetX}
          y={offsetY}
          width={pitchWidth}
          height={pitchHeight}
          fill="url(#grassPattern)"
          rx="1"
        />

        <g stroke="hsla(0, 0%, 100%, 0.9)" strokeWidth="0.3" fill="none">
          <rect x={offsetX} y={offsetY} width={pitchWidth} height={pitchHeight} rx="1" />
          
          <line x1={offsetX + pitchWidth / 2} y1={offsetY} x2={offsetX + pitchWidth / 2} y2={offsetY + pitchHeight} />
          
          <circle cx={offsetX + pitchWidth / 2} cy={offsetY + pitchHeight / 2} r="9.15" />
          <circle cx={offsetX + pitchWidth / 2} cy={offsetY + pitchHeight / 2} r="0.5" fill="hsla(0, 0%, 100%, 0.9)" />

          <rect x={offsetX} y={offsetY + pitchHeight / 2 - 20.16} width="16.5" height="40.32" />
          <rect x={offsetX + pitchWidth - 16.5} y={offsetY + pitchHeight / 2 - 20.16} width="16.5" height="40.32" />

          <rect x={offsetX} y={offsetY + pitchHeight / 2 - 9.16} width="5.5" height="18.32" />
          <rect x={offsetX + pitchWidth - 5.5} y={offsetY + pitchHeight / 2 - 9.16} width="5.5" height="18.32" />

          <circle cx={offsetX + 11} cy={offsetY + pitchHeight / 2} r="0.5" fill="hsla(0, 0%, 100%, 0.9)" />
          <circle cx={offsetX + pitchWidth - 11} cy={offsetY + pitchHeight / 2} r="0.5" fill="hsla(0, 0%, 100%, 0.9)" />

          <path d={`M ${offsetX + 16.5} ${offsetY + pitchHeight / 2 - 12} A 9.15 9.15 0 0 1 ${offsetX + 16.5} ${offsetY + pitchHeight / 2 + 12}`} />
          <path d={`M ${offsetX + pitchWidth - 16.5} ${offsetY + pitchHeight / 2 - 12} A 9.15 9.15 0 0 0 ${offsetX + pitchWidth - 16.5} ${offsetY + pitchHeight / 2 + 12}`} />

          <path d={`M ${offsetX} ${offsetY + 1} A 1 1 0 0 0 ${offsetX + 1} ${offsetY}`} />
          <path d={`M ${offsetX + pitchWidth} ${offsetY + 1} A 1 1 0 0 1 ${offsetX + pitchWidth - 1} ${offsetY}`} />
          <path d={`M ${offsetX} ${offsetY + pitchHeight - 1} A 1 1 0 0 1 ${offsetX + 1} ${offsetY + pitchHeight}`} />
          <path d={`M ${offsetX + pitchWidth} ${offsetY + pitchHeight - 1} A 1 1 0 0 0 ${offsetX + pitchWidth - 1} ${offsetY + pitchHeight}`} />
        </g>

        {showGrid && (
          <g stroke="hsla(0, 0%, 100%, 0.1)" strokeWidth="0.1" strokeDasharray="1,1">
            {[...Array(10)].map((_, i) => (
              <line
                key={`v-${i}`}
                x1={offsetX + (pitchWidth / 10) * (i + 1)}
                y1={offsetY}
                x2={offsetX + (pitchWidth / 10) * (i + 1)}
                y2={offsetY + pitchHeight}
              />
            ))}
            {[...Array(6)].map((_, i) => (
              <line
                key={`h-${i}`}
                x1={offsetX}
                y1={offsetY + (pitchHeight / 7) * (i + 1)}
                x2={offsetX + pitchWidth}
                y2={offsetY + (pitchHeight / 7) * (i + 1)}
              />
            ))}
          </g>
        )}

        {heatmapData.map((point, index) => (
          <circle
            key={`heat-${index}`}
            cx={offsetX + (point.x / 100) * pitchWidth}
            cy={offsetY + (point.y / 100) * pitchHeight}
            r={3 + point.intensity * 5}
            fill="url(#heatmapGradient)"
            opacity={point.intensity * 0.8}
          />
        ))}

        {events.map((event) => {
          const x = offsetX + (event.x / 100) * pitchWidth;
          const y = offsetY + (event.y / 100) * pitchHeight;
          const isSelected = event.id === selectedEventId;
          
          return (
            <g
              key={event.id}
              onClick={() => onEventClick?.(event)}
              className="cursor-pointer"
              data-testid={`event-marker-${event.id}`}
            >
              {event.endX !== undefined && event.endY !== undefined && (
                <line
                  x1={x}
                  y1={y}
                  x2={offsetX + (event.endX / 100) * pitchWidth}
                  y2={offsetY + (event.endY / 100) * pitchHeight}
                  stroke={getEventColor(event.type)}
                  strokeWidth="0.5"
                  strokeDasharray="1,0.5"
                  opacity="0.7"
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 3 : 2}
                fill={getEventColor(event.type)}
                stroke="white"
                strokeWidth="0.3"
                opacity={isSelected ? 1 : 0.85}
              />
              {isSelected && (
                <circle
                  cx={x}
                  cy={y}
                  r="4"
                  fill="none"
                  stroke={getEventColor(event.type)}
                  strokeWidth="0.3"
                  opacity="0.5"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
