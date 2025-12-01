import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function StatsCard({
  title,
  value,
  subtitle,
  trend,
  trendValue,
  icon,
  className = "",
}: StatsCardProps) {
  const getTrendColor = () => {
    switch (trend) {
      case "up": return "text-primary";
      case "down": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  const TrendIcon = () => {
    switch (trend) {
      case "up": return <TrendingUp className="h-3 w-3" />;
      case "down": return <TrendingDown className="h-3 w-3" />;
      default: return <Minus className="h-3 w-3" />;
    }
  };

  return (
    <Card className={className} data-testid={`stats-card-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon && (
          <div className="text-muted-foreground">
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold font-display" data-testid="stats-value">
          {value}
        </div>
        <div className="flex items-center gap-2 mt-1">
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
          {trend && trendValue && (
            <div className={`flex items-center gap-1 text-xs ${getTrendColor()}`}>
              <TrendIcon />
              <span>{trendValue}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface ComparisonBarProps {
  label: string;
  homeValue: number;
  awayValue: number;
  homeLabel?: string;
  awayLabel?: string;
  unit?: string;
  showPercentage?: boolean;
}

export function ComparisonBar({
  label,
  homeValue,
  awayValue,
  homeLabel = "Home",
  awayLabel = "Away",
  unit = "",
  showPercentage = false,
}: ComparisonBarProps) {
  const total = homeValue + awayValue || 1;
  const homePercent = (homeValue / total) * 100;
  const awayPercent = (awayValue / total) * 100;

  return (
    <div className="space-y-2" data-testid={`comparison-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{homeValue}{unit}{showPercentage && "%"}</span>
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{awayValue}{unit}{showPercentage && "%"}</span>
      </div>
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted">
        <div
          className="bg-chart-1 transition-all duration-500"
          style={{ width: `${homePercent}%` }}
        />
        <div
          className="bg-chart-2 transition-all duration-500"
          style={{ width: `${awayPercent}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{homeLabel}</span>
        <span>{awayLabel}</span>
      </div>
    </div>
  );
}
