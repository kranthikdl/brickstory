"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { useAuth } from "@/hooks/use-auth";
import { SEO } from "@/components/seo";
import { useEffect, useState, useCallback, useRef } from "react";
import { Home as HomeIcon, ArrowLeft, Save, AlertCircle } from "lucide-react";
import type { Home } from "@shared/schema";

const HOME_TYPES = ["Victorian", "Craftsman", "Colonial", "Tudor", "Mid-Century Modern", "Ranch", "Cape Cod", "Farmhouse", "Bungalow", "Georgian", "Other"];
const STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

const addHomeSchema = z.object({
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().optional(),
  title: z.string().optional(),
  yearBuilt: z.coerce.number().min(1600).max(new Date().getFullYear()).optional().or(z.literal("")),
  homeType: z.string().optional(),
  squareFootage: z.coerce.number().positive().optional().or(z.literal("")),
  bedrooms: z.coerce.number().min(0).optional().or(z.literal("")),
  bathrooms: z.coerce.number().min(0).optional().or(z.literal("")),
  architecturalStyle: z.string().optional(),
  builderName: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  imageSource: z.string().max(30).optional(),
});

type AddHomeForm = z.infer<typeof addHomeSchema>;

export default function AddHomePage() {
  const router = useRouter();
  const searchParamsObj = useSearchParams();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [fuzzyMatch, setFuzzyMatch] = useState<Home | null>(null);
  const [showFuzzyDialog, setShowFuzzyDialog] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState<AddHomeForm | null>(null);
  const fuzzyCheckedRef = useRef(false);

  const prefillAddress = searchParamsObj.get("address") || "";
  const prefillCity = searchParamsObj.get("city") || "";
  const prefillState = searchParamsObj.get("state") || "";
  const prefillStyle = searchParamsObj.get("style") || "";
  const prefillType = searchParamsObj.get("homeType") || "";
  const hasScanImage = searchParamsObj.get("hasScanImage") === "true";

  const [prefillImage] = useState(() => {
    if (hasScanImage) {
      try { return sessionStorage.getItem("brickstory_scan_image") || ""; } catch { return ""; }
    }
    return "";
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Please sign in", description: "You need to sign in to add a home.", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const form = useForm<AddHomeForm>({
    resolver: zodResolver(addHomeSchema),
    defaultValues: {
      address: prefillAddress,
      city: prefillCity,
      state: prefillState,
      zipCode: "",
      title: "",
      homeType: prefillType,
      architecturalStyle: prefillStyle,
      builderName: "",
      description: "",
      imageUrl: prefillImage,
      imageSource: "",
    },
  });

  const checkFuzzyMatch = useCallback(async (address: string, city: string, state: string) => {
    if (!address || !city || !state || fuzzyCheckedRef.current) return null;
    try {
      const res = await fetch(`/api/homes/fuzzy-match?address=${encodeURIComponent(address)}&city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`);
      const matches = await res.json();
      return matches.length > 0 ? matches[0] : null;
    } catch {
      return null;
    }
  }, []);

  const mutation = useMutation({
    mutationFn: async (data: AddHomeForm) => {
      const cleanData = {
        ...data,
        yearBuilt: data.yearBuilt === "" ? undefined : data.yearBuilt ? Number(data.yearBuilt) : undefined,
        squareFootage: data.squareFootage === "" ? undefined : data.squareFootage ? Number(data.squareFootage) : undefined,
        bedrooms: data.bedrooms === "" ? undefined : data.bedrooms ? Number(data.bedrooms) : undefined,
        bathrooms: data.bathrooms === "" ? undefined : data.bathrooms ? Number(data.bathrooms) : undefined,
      };
      const res = await apiRequest("POST", "/api/my-homes", cleanData);
      return res.json();
    },
    onSuccess: (data: Home) => {
      toast({ title: "Home added!", description: "Your home has been added to BrickStory." });
      queryClient.invalidateQueries({ queryKey: ["/api/homes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-homes"] });
      router.push(`/home/${data.id}`);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = async (data: AddHomeForm) => {
    if (!fuzzyCheckedRef.current) {
      fuzzyCheckedRef.current = true;
      const match = await checkFuzzyMatch(data.address, data.city, data.state);
      if (match) {
        setFuzzyMatch(match);
        setPendingSubmit(data);
        setShowFuzzyDialog(true);
        return;
      }
    }
    mutation.mutate(data);
  };

  const handleYesSameHome = () => {
    setShowFuzzyDialog(false);
    if (fuzzyMatch) router.push(`/home/${fuzzyMatch.id}`);
  };

  const handleNoDifferentHome = () => {
    setShowFuzzyDialog(false);
    if (pendingSubmit) mutation.mutate(pendingSubmit);
  };

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-add-home">
      <SEO title="Add a Home" description="Add a historic home to BrickStory." />
      <Link href="/my-homes">
        <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back-my-homes">
          <ArrowLeft className="w-4 h-4 mr-1" />
          My Homes
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-1" data-testid="text-add-home-title">Add a Home</h1>
        <p className="text-muted-foreground">Share the history of a home with the BrickStory community.</p>
      </div>

      <Card className="p-6 border-card-border bg-card">
        <div className="flex items-center gap-2 mb-6 text-primary">
          <HomeIcon className="w-5 h-5" />
          <span className="font-serif font-semibold">Home Information</span>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="address" render={({ field }) => (
                <FormItem className="sm:col-span-2">
                  <FormLabel>Street Address *</FormLabel>
                  <FormControl><Input placeholder="123 Main St" {...field} data-testid="input-address" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="city" render={({ field }) => (
                <FormItem>
                  <FormLabel>City *</FormLabel>
                  <FormControl><Input placeholder="Springfield" {...field} data-testid="input-city" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="state" render={({ field }) => (
                <FormItem>
                  <FormLabel>State *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger data-testid="select-home-state">
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="zipCode" render={({ field }) => (
                <FormItem>
                  <FormLabel>ZIP Code</FormLabel>
                  <FormControl><Input placeholder="12345" {...field} data-testid="input-zip" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Home Name (optional)</FormLabel>
                  <FormControl><Input placeholder="e.g., The Henderson Victorian" {...field} data-testid="input-title" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="yearBuilt" render={({ field }) => (
                <FormItem>
                  <FormLabel>Year Built</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 1920" {...field} data-testid="input-year-built" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="homeType" render={({ field }) => (
                <FormItem>
                  <FormLabel>Home Type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger data-testid="select-home-type">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {HOME_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="architecturalStyle" render={({ field }) => (
                <FormItem>
                  <FormLabel>Architectural Style</FormLabel>
                  <FormControl><Input placeholder="e.g., Queen Anne" {...field} data-testid="input-arch-style" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="squareFootage" render={({ field }) => (
                <FormItem>
                  <FormLabel>Square Footage</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 2000" {...field} data-testid="input-sqft" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="bedrooms" render={({ field }) => (
                <FormItem>
                  <FormLabel>Bedrooms</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 4" {...field} data-testid="input-bedrooms" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="bathrooms" render={({ field }) => (
                <FormItem>
                  <FormLabel>Bathrooms</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 2" {...field} data-testid="input-bathrooms" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="builderName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Builder / Architect</FormLabel>
                  <FormControl><Input placeholder="e.g., Frank Lloyd Wright" {...field} data-testid="input-builder" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="Describe the home's history, notable features, or your connection to it..." className="min-h-[120px]" {...field} data-testid="input-description" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="imageUrl" render={({ field }) => (
              <FormItem>
                <FormLabel>Photo URL (optional)</FormLabel>
                <FormControl><Input placeholder="https://..." {...field} data-testid="input-image-url" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {form.watch("imageUrl") && (
              <FormField control={form.control} name="imageSource" render={({ field }) => (
                <FormItem>
                  <FormLabel>Photo Source (optional, max 30 chars)</FormLabel>
                  <FormControl><Input placeholder="e.g., Family Archive" {...field} data-testid="input-image-source" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            )}

            <Button type="submit" disabled={mutation.isPending} className="w-full sm:w-auto" data-testid="button-submit-home">
              <Save className="w-4 h-4 mr-2" />
              {mutation.isPending ? "Adding Home..." : "Add Home"}
            </Button>
          </form>
        </Form>
      </Card>

      <Dialog open={showFuzzyDialog} onOpenChange={setShowFuzzyDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              Possible Match Found
            </DialogTitle>
            <DialogDescription>
              We found a home that may match the address you entered. Is this the same home?
            </DialogDescription>
          </DialogHeader>
          {fuzzyMatch && (
            <Card className="p-4 border-card-border bg-muted/50">
              <div className="flex gap-4">
                {fuzzyMatch.imageUrl && (
                  <img src={fuzzyMatch.imageUrl} alt={fuzzyMatch.address} className="w-20 h-20 rounded-md object-cover shrink-0" />
                )}
                <div>
                  <h4 className="font-semibold text-sm">{fuzzyMatch.title || fuzzyMatch.address}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{fuzzyMatch.address}, {fuzzyMatch.city}, {fuzzyMatch.state}</p>
                  {fuzzyMatch.yearBuilt && <p className="text-xs text-muted-foreground">Built {fuzzyMatch.yearBuilt}</p>}
                </div>
              </div>
            </Card>
          )}
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button onClick={handleYesSameHome} data-testid="button-fuzzy-yes">Yes, this is the home</Button>
            <Button variant="outline" onClick={handleNoDifferentHome} data-testid="button-fuzzy-no">No, this is different</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
