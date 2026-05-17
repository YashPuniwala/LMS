import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  ChartNoAxesColumn,
  ChevronLeft,
  Menu,
  SquareLibrary,
} from "lucide-react";
import React, { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AnimatedBackground } from "@/components/design-system/AnimatedBackground";

const navItems = [
  { to: "dashboard", label: "Dashboard", icon: ChartNoAxesColumn },
  { to: "courses", label: "Courses", icon: SquareLibrary },
];

const Sidebar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const linkClass = (path: string) =>
    cn(
      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
      location.pathname.includes(path)
        ? "bg-primary text-primary-foreground shadow-sm"
        : "text-muted-foreground hover:bg-accent hover:text-foreground"
    );

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="space-y-1">
      {navItems.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className={linkClass(to)}
          onClick={onNavigate}
        >
          <Icon size={18} aria-hidden />
          {!collapsed && <span>{label}</span>}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-background lg:flex-row">
      <AnimatedBackground variant="subtle" />

      {/* Mobile header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3 lg:hidden">
        <Link to="/" className="flex items-center gap-2 font-display font-semibold">
          <BookOpen className="h-5 w-5 text-primary" />
          Admin
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open admin menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-border bg-background p-6">
              <p className="mb-6 font-display text-lg font-semibold">Instructor</p>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden border-r border-border bg-card/50 backdrop-blur-xl lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          {!collapsed && (
            <Link to="/admin/dashboard" className="font-display font-semibold text-foreground">
              Instructor
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
          </Button>
        </div>

        <div className="flex-1 p-4">
          <NavLinks />
        </div>

        <div className="border-t border-border p-4">
          <ThemeToggle />
        </div>
      </aside>

      {/* Main */}
      <div className="relative flex-1 overflow-auto">
        <div className="hidden lg:flex h-14 items-center justify-end gap-2 border-b border-border px-6">
          <Link to="/">
            <Button variant="ghost" size="sm">
              Back to site
            </Button>
          </Link>
          <ThemeToggle />
        </div>
        <div className="p-4 md:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
