import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Users, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { PlayerCard } from "@/components/player-card";
import { type Player } from "@shared/schema";

export default function Players() {
  const [searchQuery, setSearchQuery] = useState("");
  const [positionFilter, setPositionFilter] = useState<string>("all");

  const { data: players, isLoading } = useQuery<Player[]>({
    queryKey: ["/api/players"],
  });

  const filteredPlayers = players?.filter((player) => {
    const matchesSearch = player.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPosition = positionFilter === "all" || player.position === positionFilter;
    return matchesSearch && matchesPosition;
  }) || [];

  const sortedPlayers = [...filteredPlayers].sort((a, b) => b.rating - a.rating);

  const positionCounts = {
    all: players?.length || 0,
    GK: players?.filter(p => p.position === "GK").length || 0,
    DEF: players?.filter(p => p.position === "DEF").length || 0,
    MID: players?.filter(p => p.position === "MID").length || 0,
    FWD: players?.filter(p => p.position === "FWD").length || 0,
  };

  return (
    <div className="space-y-6 p-6" data-testid="players-page">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Players
        </h1>
        <p className="text-muted-foreground">
          Browse player performance across all analyzed matches
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search players..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-players"
          />
        </div>
        <Tabs value={positionFilter} onValueChange={setPositionFilter}>
          <TabsList>
            <TabsTrigger value="all" data-testid="filter-all-positions">
              All ({positionCounts.all})
            </TabsTrigger>
            <TabsTrigger value="GK" data-testid="filter-gk">
              GK ({positionCounts.GK})
            </TabsTrigger>
            <TabsTrigger value="DEF" data-testid="filter-def">
              DEF ({positionCounts.DEF})
            </TabsTrigger>
            <TabsTrigger value="MID" data-testid="filter-mid">
              MID ({positionCounts.MID})
            </TabsTrigger>
            <TabsTrigger value="FWD" data-testid="filter-fwd">
              FWD ({positionCounts.FWD})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : sortedPlayers.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedPlayers.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Users className="h-16 w-16 text-muted-foreground/50 mb-4" />
          {searchQuery || positionFilter !== "all" ? (
            <>
              <h3 className="font-display text-xl font-semibold mb-2">
                No players found
              </h3>
              <p className="text-muted-foreground mb-4 max-w-sm">
                Try adjusting your search or filter to find what you're looking for.
              </p>
            </>
          ) : (
            <>
              <h3 className="font-display text-xl font-semibold mb-2">
                No players yet
              </h3>
              <p className="text-muted-foreground max-w-sm">
                Upload and analyze match videos to see player statistics here.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
