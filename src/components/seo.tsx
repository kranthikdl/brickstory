"use client";
import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
}

export function SEO({ title, description }: SEOProps) {
  const fullTitle = title ? `${title} | BrickStory` : "BrickStory - Every Home Has a Story";
  const desc = description || "Preserve and share the images, stories, and ancestral history of American homes.";

  useEffect(() => {
    document.title = fullTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", desc);
    }
  }, [fullTitle, desc]);

  return null;
}
