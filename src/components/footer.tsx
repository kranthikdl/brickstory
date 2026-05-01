"use client";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-auto" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-3" data-testid="link-footer-brand">
              <span className="font-serif text-lg font-bold text-white">BrickStory</span>
            </Link>
            <p className="text-sm text-white/70 leading-relaxed italic" data-testid="text-footer-mission">
              &ldquo;Every home has a story to tell &mdash; BrickStory.com is the place to find those stories.&rdquo;
            </p>
          </div>

          <div>
            <h4 className="font-serif font-semibold text-sm mb-3 text-white">Explore</h4>
            <div className="space-y-2">
              <Link href="/search" className="block text-sm text-white/70 hover:text-white transition-colors" data-testid="link-footer-search">
                Search Homes
              </Link>
              <Link href="/near-me" className="block text-sm text-white/70 hover:text-white transition-colors" data-testid="link-footer-near-me">
                Near Me
              </Link>
              <Link href="/about" className="block text-sm text-white/70 hover:text-white transition-colors" data-testid="link-footer-about">
                About Us
              </Link>
              <Link href="/how-it-works" className="block text-sm text-white/70 hover:text-white transition-colors" data-testid="link-footer-how">
                How it Works
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-serif font-semibold text-sm mb-3 text-white">Contribute</h4>
            <div className="space-y-2">
              <Link href="/contact" className="block text-sm text-white/70 hover:text-white transition-colors" data-testid="link-footer-contact">
                Contact Us
              </Link>
              <Link href="/add-home" className="block text-sm text-white/70 hover:text-white transition-colors" data-testid="link-footer-add">
                Add a Home
              </Link>
              <Link href="/house-scan" className="block text-sm text-white/70 hover:text-white transition-colors" data-testid="link-footer-scan">
                House Scan
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-primary/80 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/60">
            &copy; {new Date().getFullYear()} BrickStory, LLC. All rights reserved.
          </p>
          <p className="text-xs text-white/60">
            Preserving America&apos;s residential heritage, one story at a time.
          </p>
        </div>
      </div>
    </footer>
  );
}
