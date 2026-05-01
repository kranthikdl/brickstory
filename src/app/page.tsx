"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { HomeCard } from "@/components/home-card";
import type { Home } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/seo";
import {
  Search,
  Plus,
  BookOpen,
  Clock,
  ArrowRight,
  Home as HomeIcon,
  Users,
  MapPin,
} from "lucide-react";

function HeroSection() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="relative min-h-[420px] sm:min-h-[540px] flex items-center overflow-hidden" data-testid="section-hero">
      <div className="absolute inset-0">
        <img
          src="/images/hero-bg.png"
          alt="Historic American neighborhood"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/30" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="max-w-2xl space-y-6">
          <p className="text-primary font-medium tracking-wide uppercase text-sm">Preserving America&apos;s Residential Heritage</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight tracking-tight">
            Every Home Has a<br />
            <span className="text-primary">Story to Tell</span>
          </h1>
          <p className="text-lg text-white/80 leading-relaxed max-w-lg font-light">
            We are preservationists by trade and storytellers at heart. BrickStory is the place
            to preserve and share the images, stories, and ancestral history of the American home.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {isAuthenticated ? (
              <>
                <Link href="/add-home">
                  <Button size="lg" data-testid="button-hero-add-home">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your Home
                  </Button>
                </Link>
                <Link href="/search">
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10" data-testid="button-hero-search">
                    <Search className="w-4 h-4 mr-2" />
                    Search Homes
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <a href="/api/login">
                  <Button size="lg" data-testid="button-hero-signin">
                    <Users className="w-4 h-4 mr-2" />
                    Start Your Story
                  </Button>
                </a>
                <Link href="/search">
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10" data-testid="button-hero-explore">
                    <Search className="w-4 h-4 mr-2" />
                    Explore Homes
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  return (
    <section className="bg-primary text-primary-foreground py-10" data-testid="section-stats">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="font-serif text-3xl font-bold">1000+</p>
            <p className="text-sm text-primary-foreground/70 mt-1">Historic Homes</p>
          </div>
          <div>
            <p className="font-serif text-3xl font-bold">500+</p>
            <p className="text-sm text-primary-foreground/70 mt-1">Stories Shared</p>
          </div>
          <div>
            <p className="font-serif text-3xl font-bold">50</p>
            <p className="text-sm text-primary-foreground/70 mt-1">States Covered</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturedSection() {
  const { data: homes, isLoading } = useQuery<Home[]>({
    queryKey: ["/api/homes/featured"],
  });

  return (
    <section className="py-12" data-testid="section-featured">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-2xl font-bold" data-testid="text-featured-title">Featured Homes</h2>
            <p className="text-sm text-muted-foreground italic mt-1">Handpicked historic homes with rich stories</p>
          </div>
          <Link href="/search">
            <Button variant="outline" size="sm" data-testid="button-view-all-featured">
              View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="border-card-border">
                <Skeleton className="h-52 rounded-t-md" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {homes?.map((home) => <HomeCard key={home.id} home={home} />)}
          </div>
        )}
      </div>
    </section>
  );
}

function LatestSection() {
  const { data: homes, isLoading } = useQuery<Home[]>({
    queryKey: ["/api/homes"],
  });

  return (
    <section className="py-12 bg-muted/30" data-testid="section-latest">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif text-2xl font-bold" data-testid="text-latest-title">Recently Added</h2>
            <p className="text-sm text-muted-foreground italic mt-1">The latest homes added to BrickStory</p>
          </div>
          <Link href="/search">
            <Button variant="outline" size="sm" data-testid="button-view-all-latest">
              Browse All <ArrowRight className="w-3.5 h-3.5 ml-1" />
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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {homes?.map((home) => <HomeCard key={home.id} home={home} />)}
          </div>
        )}
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    { icon: HomeIcon, title: "Add Your Home", desc: "Add your home's address, year built, and style." },
    { icon: BookOpen, title: "Share Stories", desc: "Write about your memories and experiences." },
    { icon: Clock, title: "Build a Timeline", desc: "Watch the home's history come alive over time." },
    { icon: MapPin, title: "Discover Nearby", desc: "Find historic homes near your location." },
  ];

  return (
    <section className="py-14" data-testid="section-how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="font-serif text-2xl font-bold mb-2">How It Works</h2>
          <p className="text-muted-foreground italic">Preserving history one home at a time</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <div key={i} className="text-center space-y-3" data-testid={`card-how-step-${i + 1}`}>
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <step.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-serif font-semibold text-sm">{step.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href="/how-it-works">
            <Button variant="outline" data-testid="button-learn-more-how">
              Learn More <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <>
      <SEO />
      <HeroSection />
      <StatsSection />
      <FeaturedSection />
      <LatestSection />
      <HowItWorksSection />
    </>
  );
}
