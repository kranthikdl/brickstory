"use client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/seo";
import { Search, Home, Clock, BookOpen, ArrowRight, UserPlus } from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    { step: 1, icon: UserPlus, title: "Create Your Account", description: "Sign up for free and join our community of home storytellers." },
    { step: 2, icon: Home, title: "Add Your Home", description: "Enter your home's address, year built, style, and upload photos." },
    { step: 3, icon: BookOpen, title: "Share Your Stories", description: "Write stories about your experiences and add photos from different eras." },
    { step: 4, icon: Search, title: "Discover & Explore", description: "Search for homes across America and discover their stories." },
    { step: 5, icon: Clock, title: "Build the Timeline", description: "Each story builds the home's complete history." },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="page-how-it-works">
      <SEO title="How It Works" description="Learn how to use BrickStory to document and share home histories." />
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl font-bold mb-4" data-testid="text-how-title">How It Works</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto italic">
          Five simple steps to start preserving the stories of America&apos;s homes
        </p>
      </div>

      <div className="space-y-6 mb-16">
        {steps.map((s) => (
          <Card key={s.step} className="p-6 border-card-border bg-card" data-testid={`card-step-${s.step}`}>
            <div className="flex items-start gap-5">
              <div className="shrink-0 w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                {s.step}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className="w-5 h-5 text-primary" />
                  <h3 className="font-serif font-semibold text-lg">{s.title}</h3>
                </div>
                <p className="text-muted-foreground leading-relaxed">{s.description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="text-center">
        <a href="/api/login">
          <Button size="lg" data-testid="button-get-started">
            Get Started <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </a>
      </div>
    </div>
  );
}
