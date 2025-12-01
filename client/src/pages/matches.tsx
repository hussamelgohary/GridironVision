import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Video, Plus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchCard, MatchCardSkeleton } from "@/components/match-card";
import { type Match } from "@shared/schema";
import { useState } from "react";

export default function Matches() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: matches, isLoading } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
  });

  const filteredMatches = matches?.filter((match) => {
    const matchesSearch = 
      match.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.homeTeam.toLowerCase().includes(searchQuery.toLowerCase()) ||
      match.awayTeam.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || match.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const statusCounts = {
    all: matches?.length || 0,
    analyzed: matches?.filter(m => m.status === "analyzed").length || 0,
    processing: matches?.filter(m => m.status === "processing").length || 0,
    pending: matches?.filter(m => m.status === "pending").length || 0,
  };

  return (
    <div className="space-y-6 p-6" data-testid="matches-page">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Matches
          </h1>
          <p className="text-muted-foreground">
            Browse and analyze your match recordings
          </p>
        </div>
        <Link href="/upload">
          <Button data-testid="button-upload-new">
            <Plus className="mr-2 h-4 w-4" />
            Upload Match
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search matches..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-matches"
          />
        </div>
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList>
            <TabsTrigger value="all" data-testid="filter-all">
              All ({statusCounts.all})
            </TabsTrigger>
            <TabsTrigger value="analyzed" data-testid="filter-analyzed">
              Analyzed ({statusCounts.analyzed})
            </TabsTrigger>
            <TabsTrigger value="processing" data-testid="filter-processing">
              Processing ({statusCounts.processing})
            </TabsTrigger>
            <TabsTrigger value="pending" data-testid="filter-pending">
              Pending ({statusCounts.pending})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <MatchCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredMatches.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMatches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Video className="h-16 w-16 text-muted-foreground/50 mb-4" />
          {searchQuery || statusFilter !== "all" ? (
            <>
              <h3 className="font-display text-xl font-semibold mb-2">
                No matches found
              </h3>
              <p className="text-muted-foreground mb-4 max-w-sm">
                Try adjusting your search or filter to find what you're looking for.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </>
          ) : (
            <>
              <h3 className="font-display text-xl font-semibold mb-2">
                No matches yet
              </h3>
              <p className="text-muted-foreground mb-4 max-w-sm">
                Upload your first match video to get started with AI-powered analytics.
              </p>
              <Link href="/upload">
                <Button data-testid="button-first-upload">
                  <Plus className="mr-2 h-4 w-4" />
                  Upload Your First Match
                </Button>
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
