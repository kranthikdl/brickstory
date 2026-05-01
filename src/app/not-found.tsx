"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center" data-testid="page-not-found">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
        <Home className="w-10 h-10 text-primary" />
      </div>
      <h1 className="font-serif text-4xl font-bold mb-3">404</h1>
      <h2 className="font-serif text-xl font-semibold mb-3">Page Not Found</h2>
      <p className="text-muted-foreground mb-8">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href="/">
          <Button data-testid="button-go-home">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>
        <Link href="/search">
          <Button variant="outline" data-testid="button-search-homes">Search Homes</Button>
        </Link>
      </div>
    </div>
  );
}
