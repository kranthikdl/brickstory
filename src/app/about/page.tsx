"use client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SEO } from "@/components/seo";
import { Search, Home, Clock, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="page-about">
      <SEO title="About Us" description="Learn about BrickStory's mission to preserve America's residential heritage." />
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl font-bold mb-4" data-testid="text-about-title">About BrickStory</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto italic">
          We are preservationists by trade and storytellers at heart.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16 items-center">
        <div className="space-y-5">
          <p className="text-muted-foreground leading-relaxed text-base">
            Our reason for existing is to preserve and share the images, stories, and ancestral history
            of the American home. Every home has a story to tell &mdash; BrickStory.com is the place to
            find those stories.
          </p>
          <p className="text-muted-foreground leading-relaxed text-base">
            Our service is a social solution that offers a digitized directory for photos and stories
            shared about the homes that we have lived in, had experiences at, or have historical
            knowledge of.
          </p>
          <p className="text-muted-foreground leading-relaxed text-base">
            Through the collective aggregation of information and the engagement of various
            communities, BrickStory.com is building an online resource for residential and family history.
          </p>
        </div>
        <div className="relative">
          <img
            src="/images/seed-home-2.png"
            alt="Historic Craftsman home"
            className="rounded-md w-full h-80 object-cover"
          />
        </div>
      </div>

      <div className="mb-16">
        <h2 className="font-serif text-2xl font-bold text-center mb-8">Our Service</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 border-card-border bg-card" data-testid="card-about-search">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Search className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-serif font-semibold text-lg mb-2">Search</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Search all the homes on BrickStory.com. Refine by type, age, size, and more. Navigate to find photos and stories.
            </p>
          </Card>
          <Card className="p-6 border-card-border bg-card" data-testid="card-about-my-homes">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Home className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-serif font-semibold text-lg mb-2">My Homes</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Add and manage the homes you want to preserve. Share your stories and photos with the community.
            </p>
          </Card>
          <Card className="p-6 border-card-border bg-card" data-testid="card-about-timeline">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-serif font-semibold text-lg mb-2">Timeline</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Build a rich timeline of stories and photos for each home, spanning generations of history.
            </p>
          </Card>
        </div>
      </div>

      <div className="text-center">
        <Link href="/search">
          <Button size="lg" data-testid="button-about-explore">
            Explore Homes <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
