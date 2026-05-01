"use client";
import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/seo";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Home } from "@shared/schema";
import {
  Camera, Upload, ScanLine, ChevronRight, ChevronLeft, Plus, MapPin, Calendar, ArrowLeft, ChevronDown, ChevronUp, Loader2,
} from "lucide-react";

interface ScanResultData {
  style: string;
  confidence: number;
  description: string;
  styleInfo: { name: string; description: string; characteristics: string; era: string; } | null;
  similarHomes: Home[];
}

export default function HouseScanPage() {
  const router = useRouter();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanResultData | null>(null);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [carouselOffset, setCarouselOffset] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const scanMutation = useMutation({
    mutationFn: async (image: string) => {
      const res = await apiRequest("POST", "/api/house-scan", { image });
      return res.json() as Promise<ScanResultData>;
    },
    onSuccess: (data) => { setScanResult(data); },
    onError: () => {
      toast({ title: "Scan failed", description: "Could not analyze the image. Please try again with a clear photo.", variant: "destructive" });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast({ title: "File too large", description: "Please use an image under 8MB.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setImageBase64(result);
      setScanResult(null);
      setCarouselOffset(0);
    };
    reader.readAsDataURL(file);
  };

  const handleAddHome = () => {
    if (!scanResult) return;
    if (imagePreview) {
      try { sessionStorage.setItem("brickstory_scan_image", imagePreview); } catch {}
    }
    const params = new URLSearchParams();
    if (scanResult.style) { params.set("style", scanResult.style); params.set("homeType", scanResult.style); }
    router.push(`/house-scan-add?${params.toString()}`);
  };

  const visibleHomes = scanResult?.similarHomes?.slice(carouselOffset, carouselOffset + 2) || [];
  const canScrollLeft = carouselOffset > 0;
  const canScrollRight = scanResult?.similarHomes ? carouselOffset + 2 < scanResult.similarHomes.length : false;
  const aboutText = scanResult?.styleInfo?.description || scanResult?.description || "";
  const shortAbout = aboutText.length > 200 ? aboutText.slice(0, 200) + "..." : aboutText;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-house-scan">
      <SEO title="House Scan" description="Use AI to identify your home's architectural style." />
      <Link href="/">
        <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back-home-scan">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Home
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2 flex items-center gap-2" data-testid="text-house-scan-title">
          <ScanLine className="w-7 h-7 text-primary" />
          House Scan
        </h1>
        <p className="text-muted-foreground italic">AI-powered architectural style identification</p>
      </div>

      <Card className="p-6 border-card-border bg-card mb-6">
        {!imagePreview ? (
          <div className="text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Camera className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Upload a Photo</h3>
              <p className="text-sm text-muted-foreground">Take or upload a photo of a home to identify its architectural style</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button onClick={() => cameraInputRef.current?.click()} data-testid="button-take-photo">
                <Camera className="w-4 h-4 mr-2" />
                Take Photo
              </Button>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} data-testid="button-upload-photo">
                <Upload className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} data-testid="input-file-upload" />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} data-testid="input-camera-capture" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative rounded-md overflow-hidden">
              <img src={imagePreview} alt="Home to scan" className="w-full max-h-80 object-contain bg-black/5" data-testid="img-preview" />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => { setImagePreview(null); setImageBase64(null); setScanResult(null); }}
                variant="outline"
                size="sm"
                data-testid="button-change-photo"
              >
                Change Photo
              </Button>
              <Button
                onClick={() => imageBase64 && scanMutation.mutate(imageBase64)}
                disabled={scanMutation.isPending || !imageBase64}
                size="sm"
                data-testid="button-scan"
              >
                {scanMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Analyzing...</>
                ) : (
                  <><ScanLine className="w-4 h-4 mr-2" />Scan Style</>
                )}
              </Button>
            </div>
          </div>
        )}
      </Card>

      {scanMutation.isPending && (
        <Card className="p-6 border-card-border bg-card mb-6" data-testid="card-scanning">
          <div className="space-y-3">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </Card>
      )}

      {scanResult && (
        <div className="space-y-4">
          <Card className="p-6 border-card-border bg-card" data-testid="card-scan-result">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-serif text-xl font-bold" data-testid="text-scan-style">{scanResult.style}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${scanResult.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground" data-testid="text-scan-confidence">
                    {Math.round(scanResult.confidence * 100)}% match
                  </span>
                </div>
              </div>
              <Badge className="bg-primary/10 text-primary border-0">Identified</Badge>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-scan-description">
              {scanResult.description}
            </p>

            {scanResult.styleInfo && (
              <div className="mt-4 pt-4 border-t border-border">
                <button
                  onClick={() => setAboutExpanded(!aboutExpanded)}
                  className="flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                  data-testid="button-toggle-about"
                >
                  {aboutExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  About {scanResult.style} Style
                </button>
                {aboutExpanded && (
                  <div className="mt-3 text-sm text-muted-foreground space-y-2">
                    <p>{scanResult.styleInfo.description}</p>
                    {scanResult.styleInfo.era && <p><span className="font-medium text-foreground">Era:</span> {scanResult.styleInfo.era}</p>}
                    {scanResult.styleInfo.characteristics && <p><span className="font-medium text-foreground">Characteristics:</span> {scanResult.styleInfo.characteristics}</p>}
                  </div>
                )}
                {!aboutExpanded && <p className="mt-2 text-sm text-muted-foreground">{shortAbout}</p>}
              </div>
            )}

            <div className="flex gap-3 mt-5 pt-4 border-t border-border">
              <Button onClick={handleAddHome} data-testid="button-add-this-home">
                <Plus className="w-4 h-4 mr-2" />
                Add This Home
              </Button>
              <Link href={`/search?homeType=${encodeURIComponent(scanResult.style)}`}>
                <Button variant="outline" data-testid="button-view-similar">
                  View Similar Homes
                </Button>
              </Link>
            </div>
          </Card>

          {scanResult.similarHomes && scanResult.similarHomes.length > 0 && (
            <Card className="p-5 border-card-border bg-card" data-testid="card-similar-homes">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif font-semibold">Similar Homes on BrickStory</h3>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setCarouselOffset(Math.max(0, carouselOffset - 2))}
                    disabled={!canScrollLeft}
                    data-testid="button-carousel-left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => setCarouselOffset(carouselOffset + 2)}
                    disabled={!canScrollRight}
                    data-testid="button-carousel-right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {visibleHomes.map((home) => (
                  <Link key={home.id} href={`/home/${home.id}`} data-testid={`link-similar-home-${home.id}`}>
                    <Card className="overflow-hidden border-card-border hover:shadow-md transition-shadow cursor-pointer">
                      <img
                        src={home.imageUrl || "/images/seed-home-1.png"}
                        alt={home.address}
                        className="w-full h-28 object-cover"
                      />
                      <div className="p-2">
                        <p className="text-xs font-medium truncate">{home.title || home.address}</p>
                        <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <p className="text-xs truncate">{home.city}, {home.state}</p>
                        </div>
                        {home.yearBuilt && (
                          <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                            <Calendar className="w-3 h-3" />
                            <p className="text-xs">{home.yearBuilt}</p>
                          </div>
                        )}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
