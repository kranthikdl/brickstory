"use client";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HomeCard } from "@/components/home-card";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/seo";
import { Locate, MapPin, AlertCircle } from "lucide-react";
import type { Home } from "@shared/schema";

type NearbyHome = Home & { distanceMiles: number };

export default function NearMePage() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  const requestLocation = () => {
    setLocating(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Your browser doesn't support location services.");
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError("Location access was denied. Please allow location access in your browser settings.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setLocationError("Your location could not be determined. Please try again.");
        } else {
          setLocationError("Location request timed out. Please try again.");
        }
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  const nearbyUrl = location
    ? `/api/homes/nearby?lat=${location.lat}&lng=${location.lng}&radius=500`
    : null;

  const { data: homes, isLoading } = useQuery<NearbyHome[]>({
    queryKey: [nearbyUrl],
    enabled: !!nearbyUrl,
  });

  const formatDistance = (miles: number) => {
    if (miles < 1) return "Less than 1 mile away";
    if (miles < 10) return `${miles.toFixed(1)} miles away`;
    return `${Math.round(miles)} miles away`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-near-me">
      <SEO title="Near Me - BrickStory" description="Discover historic homes near your location." />
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2" data-testid="text-near-me-title">Near Me</h1>
        <p className="text-muted-foreground italic" data-testid="text-near-me-subtitle">
          Discover historic homes and their stories near your location
        </p>
      </div>

      {!location && !locationError && (
        <Card className="p-12 text-center border-card-border bg-card" data-testid="card-locating">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
              <Locate className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Finding your location...</h3>
              <p className="text-sm text-muted-foreground">Please allow location access when prompted.</p>
            </div>
          </div>
        </Card>
      )}

      {locationError && (
        <Card className="p-12 text-center border-card-border bg-card" data-testid="card-location-error">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Location Unavailable</h3>
              <p className="text-sm text-muted-foreground mb-4">{locationError}</p>
              <Button onClick={requestLocation} data-testid="button-retry-location">
                <Locate className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </div>
          </div>
        </Card>
      )}

      {location && (
        <>
          <div className="flex items-center gap-2 mb-6 text-sm text-muted-foreground" data-testid="div-location-found">
            <MapPin className="w-4 h-4 text-primary" />
            <span>Showing homes within 500 miles of your location</span>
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
              {homes.map((home) => (
                <div key={home.id} className="space-y-1">
                  <HomeCard home={home} />
                  <p className="text-xs text-muted-foreground pl-1" data-testid={`text-distance-${home.id}`}>
                    {formatDistance(home.distanceMiles)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center border-card-border bg-card" data-testid="card-no-nearby">
              <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-lg mb-2">No homes found nearby</h3>
              <p className="text-muted-foreground">No homes have been added near your location yet.</p>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
