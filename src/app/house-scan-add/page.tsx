"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { SEO } from "@/components/seo";
import { ArrowLeft, Search, Home as HomeIcon, Plus, MapPin, Calendar, Loader2, ArrowRight } from "lucide-react";
import type { Home } from "@shared/schema";

export default function HouseScanAddPage() {
  const router = useRouter();
  const searchParamsObj = useSearchParams();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  const scanStyle = searchParamsObj.get("style") || "";
  const scanHomeType = searchParamsObj.get("homeType") || "";

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchDone, setSearchDone] = useState(false);
  const [matchedHome, setMatchedHome] = useState<Home | null>(null);
  const [uploading, setUploading] = useState(false);

  const [scanImageUrl] = useState(() => {
    try { return sessionStorage.getItem("brickstory_scan_image") || ""; } catch { return ""; }
  });

  const handleSearch = async () => {
    if (!address || !city || !state) {
      toast({ title: "Please fill in address, city, and state", variant: "destructive" });
      return;
    }
    setSearching(true);
    setSearchDone(false);
    setMatchedHome(null);
    try {
      const res = await fetch(`/api/homes/fuzzy-match?address=${encodeURIComponent(address)}&city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`);
      const matches = await res.json();
      setMatchedHome(matches.length > 0 ? matches[0] : null);
      setSearchDone(true);
    } catch {
      setMatchedHome(null);
      setSearchDone(true);
    }
    setSearching(false);
  };

  const handleLoadImageToHome = async () => {
    if (!matchedHome || !scanImageUrl || !isAuthenticated) return;
    setUploading(true);
    try {
      await apiRequest("POST", `/api/homes/${matchedHome.id}/stories`, {
        title: "Photo added via House Scan",
        content: "This photo was added using BrickStory's AI House Scan feature.",
        imageUrl: scanImageUrl,
        imageSource: "House Scan",
        year: new Date().getFullYear(),
      });
      toast({ title: "Photo added!", description: "Your photo has been added to this home." });
      queryClient.invalidateQueries({ queryKey: [`/api/homes/${matchedHome.id}/stories`] });
      router.push(`/home/${matchedHome.id}`);
    } catch {
      toast({ title: "Error", description: "Failed to add photo. Please sign in and try again.", variant: "destructive" });
    }
    setUploading(false);
  };

  const handleAddNewHome = () => {
    const addParams = new URLSearchParams();
    if (address) addParams.set("address", address);
    if (city) addParams.set("city", city);
    if (state) addParams.set("state", state);
    if (scanStyle) addParams.set("style", scanStyle);
    if (scanHomeType) addParams.set("homeType", scanHomeType);
    if (scanImageUrl) addParams.set("hasScanImage", "true");
    router.push(`/add-home?${addParams.toString()}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-house-scan-add">
      <SEO title="Add Scanned Home" description="Add a home identified by House Scan to BrickStory." />
      <Link href="/house-scan">
        <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back-scan">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to House Scan
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2" data-testid="text-scan-add-title">Add This Home</h1>
        <p className="text-muted-foreground italic">
          {scanStyle ? `Identified as ${scanStyle} — ` : ""}Enter the address to find or add this home.
        </p>
      </div>

      <Card className="p-6 border-card-border bg-card mb-6">
        <h3 className="font-semibold mb-4">Enter Home Address</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <Input
            placeholder="Street Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="sm:col-span-3"
            data-testid="input-scan-address"
          />
          <Input
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            data-testid="input-scan-city"
          />
          <Input
            placeholder="State (e.g., MI)"
            value={state}
            onChange={(e) => setState(e.target.value.toUpperCase().slice(0, 2))}
            data-testid="input-scan-state"
          />
          <Button onClick={handleSearch} disabled={searching} data-testid="button-search-address">
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
            {searching ? "Searching..." : "Search"}
          </Button>
        </div>
      </Card>

      {searchDone && matchedHome && (
        <Card className="p-5 border-card-border bg-card mb-4" data-testid="card-matched-home">
          <h3 className="font-semibold mb-3 text-primary">Existing Home Found</h3>
          <div className="flex gap-4 mb-4">
            {matchedHome.imageUrl && (
              <img src={matchedHome.imageUrl} alt={matchedHome.address} className="w-20 h-20 rounded-md object-cover shrink-0" />
            )}
            <div>
              <p className="font-semibold">{matchedHome.title || matchedHome.address}</p>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                <MapPin className="w-3.5 h-3.5" />
                {matchedHome.address}, {matchedHome.city}, {matchedHome.state}
              </div>
              {matchedHome.yearBuilt && (
                <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Built {matchedHome.yearBuilt}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Link href={`/home/${matchedHome.id}`}>
              <Button variant="outline" size="sm" data-testid="button-view-existing">
                <ArrowRight className="w-4 h-4 mr-1" />
                View Home
              </Button>
            </Link>
            {isAuthenticated && scanImageUrl && (
              <Button size="sm" onClick={handleLoadImageToHome} disabled={uploading} data-testid="button-add-photo-existing">
                {uploading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
                Add Scan Photo to This Home
              </Button>
            )}
          </div>
        </Card>
      )}

      {searchDone && !matchedHome && (
        <Card className="p-6 border-card-border bg-card text-center" data-testid="card-no-match">
          <HomeIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold mb-2">No Existing Home Found</h3>
          <p className="text-sm text-muted-foreground mb-4">This home isn&apos;t on BrickStory yet. Add it to start its story!</p>
          <Button onClick={handleAddNewHome} data-testid="button-add-new-home-scan">
            <Plus className="w-4 h-4 mr-2" />
            Add This Home to BrickStory
          </Button>
        </Card>
      )}

      {!searchDone && (
        <Card className="p-6 border-card-border bg-card text-center" data-testid="card-add-new-fallback">
          <p className="text-sm text-muted-foreground mb-4">Or skip the search and add this home directly.</p>
          <Button variant="outline" onClick={handleAddNewHome} data-testid="button-skip-add-home">
            <Plus className="w-4 h-4 mr-2" />
            Add as New Home
          </Button>
        </Card>
      )}
    </div>
  );
}
