"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Home, Menu, Moon, Sun, X, Plus, Search, User, LogOut, BookOpen, Info, Phone, HelpCircle, ScanLine, MapPin } from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/search", label: "Search", icon: Search },
    { href: "/near-me", label: "Near Me", icon: MapPin },
    { href: "/house-scan", label: "House Scan", icon: ScanLine },
    { href: "/about", label: "About Us", icon: Info },
    { href: "/how-it-works", label: "How it Works", icon: HelpCircle },
    { href: "/contact", label: "Contact Us", icon: Phone },
  ];

  const authLinks = isAuthenticated
    ? [
        { href: "/my-homes", label: "My Homes", icon: BookOpen },
        { href: "/add-home", label: "Add a Home", icon: Plus },
      ]
    : [];

  const allLinks = [...navLinks.slice(0, 2), ...authLinks, ...navLinks.slice(2)];

  return (
    <nav className="sticky top-0 z-50 bg-primary text-primary-foreground" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-14">
          <Link href="/" className="flex items-center gap-2 shrink-0" data-testid="link-home-logo">
            <span className="font-serif text-xl font-bold tracking-tight text-white">BrickStory</span>
          </Link>

          <div className="hidden lg:flex items-center gap-0.5">
            {allLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant={pathname === link.href ? "secondary" : "ghost"}
                  size="sm"
                  className="text-primary-foreground"
                  data-testid={`link-nav-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  <link.icon className="w-3.5 h-3.5 mr-1.5" />
                  {link.label}
                </Button>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" className="text-primary-foreground" onClick={toggleTheme} data-testid="button-theme-toggle">
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </Button>

            {!isLoading && (
              <>
                {isAuthenticated && user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="gap-2 text-primary-foreground" data-testid="button-user-menu">
                        <Avatar className="w-7 h-7">
                          <AvatarImage src={user.profileImageUrl || undefined} />
                          <AvatarFallback className="text-xs">
                            {(user.firstName?.[0] || "") + (user.lastName?.[0] || "")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="hidden sm:inline text-sm">
                          {user.firstName || "User"}
                        </span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem asChild>
                        <Link href="/my-homes" className="flex items-center gap-2" data-testid="link-dropdown-my-homes">
                          <BookOpen className="w-4 h-4" />
                          My Homes
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/add-home" className="flex items-center gap-2" data-testid="link-dropdown-add-home">
                          <Plus className="w-4 h-4" />
                          Add a Home
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <a href="/api/logout" className="flex items-center gap-2" data-testid="link-logout">
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </a>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <a href="/api/login">
                    <Button variant="outline" size="sm" className="text-primary-foreground border-primary-foreground/30" data-testid="button-login">
                      <User className="w-3.5 h-3.5 mr-1.5" />
                      Sign In
                    </Button>
                  </a>
                )}
              </>
            )}

            <Button
              size="icon"
              variant="ghost"
              className="lg:hidden text-primary-foreground"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-primary-foreground/10 bg-primary">
          <div className="px-4 py-3 space-y-1">
            {allLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
                <Button
                  variant={pathname === link.href ? "secondary" : "ghost"}
                  className="w-full justify-start text-primary-foreground"
                  size="sm"
                  data-testid={`link-mobile-${link.label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  <link.icon className="w-4 h-4 mr-2" />
                  {link.label}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
