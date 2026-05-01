"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HomeCard } from "@/components/home-card";
import { useAuth } from "@/hooks/use-auth";
import { SEO } from "@/components/seo";
import type { Home } from "@shared/schema";
import { Plus, Home as HomeIcon } from "lucide-react";
import { useEffect } from "react";

export default function MyHomesPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [isAuthenticated, authLoading]);

  const { data: homes, isLoading } = useQuery<Home[]>({
    queryKey: ["/api/my-homes"],
    enabled: isAuthenticated,
  });

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-my-homes">
      <SEO title="My Homes" description="View and manage the homes you've added to BrickStory." />
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold" data-testid="text-my-homes-title">My Homes</h1>
          <p className="text-muted-foreground mt-1">Homes you&apos;ve added to BrickStory</p>
        </div>
        <Link href="/add-home">
          <Button data-testid="button-add-new-home">
            <Plus className="w-4 h-4 mr-2" />
            Add a Home
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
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
        <Card className="p-12 text-center border-card-border bg-card">
          <HomeIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg mb-2">No homes yet</h3>
          <p className="text-muted-foreground mb-4">Start by adding a home to share its story with the community.</p>
          <Link href="/add-home">
            <Button data-testid="button-add-first-home">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Home
            </Button>
          </Link>
        </Card>
      )}
    </div>
  );
}
