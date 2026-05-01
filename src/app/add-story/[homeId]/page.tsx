"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { useAuth } from "@/hooks/use-auth";
import { SEO } from "@/components/seo";
import { useEffect } from "react";
import type { Home } from "@shared/schema";
import { ArrowLeft, BookOpen, Save } from "lucide-react";

const addStorySchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Story content is required"),
  year: z.coerce.number().min(1600).max(new Date().getFullYear()).optional().or(z.literal("")),
  imageUrl: z.string().optional(),
  imageSource: z.string().max(30).optional(),
});

type AddStoryForm = z.infer<typeof addStorySchema>;

export default function AddStoryPage() {
  const params = useParams<{ homeId: string }>();
  const router = useRouter();
  const searchParamsObj = useSearchParams();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const prefillImage = searchParamsObj.get("imageUrl") || "";
  const prefillImageSource = searchParamsObj.get("imageSource") || "";
  const prefillYear = searchParamsObj.get("year") || "";

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({ title: "Please sign in", description: "You need to sign in to add a story.", variant: "destructive" });
      setTimeout(() => { window.location.href = "/api/login"; }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: home } = useQuery<Home>({
    queryKey: [`/api/homes/${params.homeId}`],
  });

  const form = useForm<AddStoryForm>({
    resolver: zodResolver(addStorySchema),
    defaultValues: {
      title: "",
      content: "",
      imageUrl: prefillImage,
      imageSource: prefillImageSource,
      year: prefillYear as any,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: AddStoryForm) => {
      const cleanData = {
        ...data,
        homeId: params.homeId,
        year: data.year === "" ? undefined : data.year ? Number(data.year) : undefined,
      };
      const res = await apiRequest("POST", `/api/homes/${params.homeId}/stories`, cleanData);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Story added!", description: "Your story has been added to this home's timeline." });
      queryClient.invalidateQueries({ queryKey: [`/api/homes/${params.homeId}/stories`] });
      router.push(`/home/${params.homeId}`);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="page-add-story">
      <SEO title="Add a Story" description="Share a story about this home." />
      <Link href={`/home/${params.homeId}`}>
        <Button variant="ghost" size="sm" className="mb-4" data-testid="button-back-home">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Home
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-1" data-testid="text-add-story-title">Add a Story</h1>
        {home && <p className="text-muted-foreground">{home.address}, {home.city}, {home.state}</p>}
      </div>

      <Card className="p-6 border-card-border bg-card">
        <div className="flex items-center gap-2 mb-6 text-primary">
          <BookOpen className="w-5 h-5" />
          <span className="font-serif font-semibold">Your Story</span>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-5">
            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem>
                <FormLabel>Story Title *</FormLabel>
                <FormControl><Input placeholder="e.g., The Summer of 1962" {...field} data-testid="input-story-title" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="content" render={({ field }) => (
              <FormItem>
                <FormLabel>Your Story *</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Share your memories, experiences, or historical knowledge about this home..."
                    className="min-h-[160px]"
                    {...field}
                    data-testid="input-story-content"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="year" render={({ field }) => (
              <FormItem>
                <FormLabel>Year (optional)</FormLabel>
                <FormControl><Input type="number" placeholder="e.g., 1975" {...field} data-testid="input-story-year" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="imageUrl" render={({ field }) => (
              <FormItem>
                <FormLabel>Photo URL (optional)</FormLabel>
                <FormControl><Input placeholder="https://..." {...field} data-testid="input-story-image-url" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            {form.watch("imageUrl") && (
              <FormField control={form.control} name="imageSource" render={({ field }) => (
                <FormItem>
                  <FormLabel>Photo Source (optional, max 30 chars)</FormLabel>
                  <FormControl><Input placeholder="e.g., Family Archive" {...field} data-testid="input-story-image-source" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            )}

            <Button type="submit" disabled={mutation.isPending} className="w-full sm:w-auto" data-testid="button-submit-story">
              <Save className="w-4 h-4 mr-2" />
              {mutation.isPending ? "Adding Story..." : "Add Story"}
            </Button>
          </form>
        </Form>
      </Card>
    </div>
  );
}
