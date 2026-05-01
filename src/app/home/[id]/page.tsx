"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { SEO } from "@/components/seo";
import type { Home, Story } from "@shared/schema";
import { FlagMenu } from "@/components/flag-dialog";
import {
  MapPin, Calendar, Home as HomeIcon, Ruler, BedDouble, Bath, User, ArrowLeft, Plus, Clock, BookOpen,
} from "lucide-react";

function StoryCard({ story, homeId, homeAddress }: { story: Story; homeId: string; homeAddress: string }) {
  return (
    <Card className="p-5 border-card-border bg-card" data-testid={`card-story-${story.id}`}>
      <div className="flex items-start gap-4">
        <div className="shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          {story.year ? (
            <span className="text-xs font-bold text-primary">{story.year}</span>
          ) : (
            <BookOpen className="w-4 h-4 text-primary" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-sm mb-1" data-testid={`text-story-title-${story.id}`}>{story.title}</h4>
            <FlagMenu storyId={story.id} homeId={homeId} homeAddress={homeAddress} />
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-story-content-${story.id}`}>
            {story.content}
          </p>
          {story.imageUrl && (
            <div className="mt-3">
              <img src={story.imageUrl} alt={story.title} className="rounded-md max-h-60 object-cover" />
              {story.imageSource && <p className="text-xs text-muted-foreground mt-1">Source: {story.imageSource}</p>}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-2">
            {story.createdAt ? new Date(story.createdAt).toLocaleDateString() : ""}
          </p>
        </div>
      </div>
    </Card>
  );
}

export default function HomeDetailPage() {
  const params = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();

  const { data: home, isLoading } = useQuery<Home>({
    queryKey: [`/api/homes/${params.id}`],
  });

  const { data: stories } = useQuery<Story[]>({
    queryKey: [`/api/homes/${params.id}/stories`],
    enabled: !!home,
  });

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-80 w-full rounded-md" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      </div>
    );
  }

  if (!home) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <HomeIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold mb-2">Home Not Found</h2>
        <p className="text-muted-foreground mb-6">This home may have been removed or doesn&apos;t exist.</p>
        <Link href="/search">
          <Button data-testid="button-back-to-search">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Search
          </Button>
        </Link>
      </div>
    );
  }

  const details = [
    { icon: Calendar, label: "Year Built", value: home.yearBuilt },
    { icon: HomeIcon, label: "Style", value: home.architecturalStyle },
    { icon: Ruler, label: "Sq Ft", value: home.squareFootage?.toLocaleString() },
    { icon: BedDouble, label: "Bedrooms", value: home.bedrooms },
    { icon: Bath, label: "Bathrooms", value: home.bathrooms },
    { icon: User, label: "Builder", value: home.builderName },
  ].filter((d) => d.value);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-home-detail">
      <SEO title={home.title || home.address} description={home.description || `Historic home at ${home.address}, ${home.city}, ${home.state}`} />

      <Link href="/search">
        <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back-search">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Search
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {home.imageUrl && (
            <div className="relative rounded-md overflow-hidden">
              <img src={home.imageUrl} alt={home.address} className="w-full h-80 lg:h-96 object-cover" data-testid="img-home-main" />
              {home.yearBuilt && (
                <div className="absolute top-4 left-4">
                  <Badge className="bg-primary text-primary-foreground font-semibold">{home.yearBuilt}</Badge>
                </div>
              )}
            </div>
          )}

          {home.description && (
            <div>
              <h2 className="font-serif text-xl font-semibold mb-3">About This Home</h2>
              <p className="text-muted-foreground leading-relaxed" data-testid="text-home-description">{home.description}</p>
            </div>
          )}

          <Separator />

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Stories & Timeline
              </h2>
              {isAuthenticated && (
                <Link href={`/add-story/${home.id}`}>
                  <Button size="sm" data-testid="button-add-story">
                    <Plus className="w-4 h-4 mr-1" />
                    Add Story
                  </Button>
                </Link>
              )}
            </div>

            {stories && stories.length > 0 ? (
              <div className="space-y-4">
                {stories.map((story) => (
                  <StoryCard key={story.id} story={story} homeId={home.id} homeAddress={home.address} />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center border-card-border bg-card" data-testid="card-no-stories">
                <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium mb-1">No stories yet</p>
                <p className="text-sm text-muted-foreground mb-4">Be the first to share a story about this home.</p>
                {isAuthenticated ? (
                  <Link href={`/add-story/${home.id}`}>
                    <Button size="sm" data-testid="button-add-first-story">
                      <Plus className="w-4 h-4 mr-1" />
                      Add First Story
                    </Button>
                  </Link>
                ) : (
                  <a href="/api/login">
                    <Button size="sm" variant="outline" data-testid="button-signin-to-story">Sign In to Add a Story</Button>
                  </a>
                )}
              </Card>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="p-5 border-card-border bg-card">
            <h3 className="font-serif font-semibold text-base mb-3">Home Details</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                <div>
                  <p className="text-sm font-medium" data-testid="text-home-address">{home.address}</p>
                  <p className="text-xs text-muted-foreground">{home.city}, {home.state} {home.zipCode}</p>
                </div>
              </div>
              {home.homeType && (
                <div className="flex items-center gap-2">
                  <HomeIcon className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm" data-testid="text-home-type">{home.homeType}</span>
                </div>
              )}
            </div>
            {details.length > 0 && (
              <>
                <Separator className="my-3" />
                <div className="grid grid-cols-2 gap-3">
                  {details.map((d) => (
                    <div key={d.label} className="space-y-0.5">
                      <p className="text-xs text-muted-foreground">{d.label}</p>
                      <p className="text-sm font-medium">{d.value}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>

          {!isAuthenticated && (
            <Card className="p-5 border-card-border bg-card text-center">
              <p className="text-sm text-muted-foreground mb-3">Sign in to add stories to this home</p>
              <a href="/api/login">
                <Button size="sm" className="w-full" data-testid="button-signin-detail">Sign In</Button>
              </a>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
