"use client";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";
import type { Home } from "@shared/schema";

export function HomeCard({ home }: { home: Home }) {
  return (
    <Link href={`/home/${home.id}`} data-testid={`link-home-${home.id}`}>
      <Card
        className="group cursor-pointer overflow-visible border-card-border bg-card transition-all duration-200 hover:shadow-md"
        data-testid={`card-home-${home.id}`}
      >
        <div className="relative overflow-hidden rounded-t-md">
          <img
            src={home.imageUrl || "/images/seed-home-1.png"}
            alt={home.address}
            className="w-full h-52 object-cover transition-opacity duration-300 group-hover:opacity-95"
            data-testid={`img-home-${home.id}`}
          />
          {home.yearBuilt && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-primary text-primary-foreground font-semibold text-xs">
                {home.yearBuilt}
              </Badge>
            </div>
          )}
          {home.isFeatured && (
            <div className="absolute top-3 right-3">
              <Badge className="text-xs">Featured</Badge>
            </div>
          )}
        </div>
        <div className="p-4 space-y-2">
          {home.title && (
            <h3 className="font-serif font-semibold text-sm truncate" data-testid={`text-home-title-${home.id}`}>
              {home.title}
            </h3>
          )}
          <div className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm truncate" data-testid={`text-home-address-${home.id}`}>{home.address}</p>
              <p className="text-xs">{home.city}, {home.state} {home.zipCode}</p>
            </div>
          </div>
          {home.architecturalStyle && (
            <p className="text-xs text-muted-foreground italic">{home.architecturalStyle}</p>
          )}
        </div>
      </Card>
    </Link>
  );
}
