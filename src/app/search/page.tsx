"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HomeCard } from "@/components/home-card";
import type { Home } from "@shared/schema";
import { SEO } from "@/components/seo";
import { Search as SearchIcon, SlidersHorizontal, Home as HomeIcon, X } from "lucide-react";

const HOME_TYPES = ["Victorian", "Craftsman", "Colonial", "Tudor", "Mid-Century Modern", "Ranch", "Cape Cod", "Farmhouse", "Bungalow", "Georgian"];
const STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [state, setState] = useState("");
  const [homeType, setHomeType] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const searchParams = new URLSearchParams();
  if (query) searchParams.set("q", query);
  if (state) searchParams.set("state", state);
  if (homeType) searchParams.set("homeType", homeType);
  const searchUrl = `/api/homes/search${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  const { data: homes, isLoading } = useQuery<Home[]>({
    queryKey: [searchUrl],
  });

  const clearFilters = () => {
    setQuery("");
    setState("");
    setHomeType("");
  };

  const hasFilters = query || state || homeType;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-search">
      <SEO title="Search Homes" description="Search and discover historic homes across America." />
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2" data-testid="text-search-title">Search Homes</h1>
        <p className="text-muted-foreground italic" data-testid="text-search-subtitle">
          Explore historic homes and their stories across America
        </p>
      </div>

      <div className="space-y-4 mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by address, city, or state..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 min-h-[44px]"
              data-testid="input-search"
            />
          </div>
          <Button
            variant={showFilters ? "secondary" : "outline"}
            onClick={() => setShowFilters(!showFilters)}
            data-testid="button-toggle-filters"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>

        {showFilters && (
          <Card className="p-4 border-card-border bg-card">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">State</label>
                <Select value={state} onValueChange={setState}>
                  <SelectTrigger data-testid="select-state">
                    <SelectValue placeholder="All states" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Home Type</label>
                <Select value={homeType} onValueChange={setHomeType}>
                  <SelectTrigger data-testid="select-home-type">
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    {HOME_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                {hasFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
                    <X className="w-4 h-4 mr-1" /> Clear
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="border-card-border">
              <Skeleton className="h-52 rounded-t-md" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </Card>
          ))}
        </div>
      ) : homes && homes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {homes.map((home) => <HomeCard key={home.id} home={home} />)}
        </div>
      ) : (
        <div className="text-center py-16" data-testid="div-no-results">
          <HomeIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No homes found</h3>
          <p className="text-muted-foreground mb-4">Try adjusting your search or filters.</p>
          {hasFilters && (
            <Button variant="outline" onClick={clearFilters} data-testid="button-clear-search">
              Clear All Filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
