import {
  BookOpen,
  Menu,
  Home,
  User as UserIcon,
  LogOut,
  Bookmark,
  Search,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTrigger,
} from "./ui/sheet";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useLogoutMutation } from "@/features/api/authApi";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store";
import { User } from "../types/types";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const Navbar: React.FC = () => {
  const { user } = useSelector((store: RootState) => store.auth) as {
    user: User | null;
  };
  const [logoutUser, { data, isSuccess }] = useLogoutMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  const isAdmin = location.pathname.startsWith("/admin");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  
  useEffect(() => {
    if (isSuccess) {
      toast.success(data?.message || "Logged out successfully");
      navigate("/login");
    }
  }, [isSuccess, data, navigate]);
  
  if (isAdmin) return null;

  const logoutHandler = async () => {
    await logoutUser();
  };

  const navLinkClass = (path: string) =>
    cn(
      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      location.pathname === path
        ? "bg-accent text-accent-foreground"
        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
    );

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "glass-strong border-b shadow-soft"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-2.5 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-glow transition-transform group-hover:scale-105">
            <BookOpen size={20} aria-hidden />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-foreground">
            E-Learning
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          <Link to="/course/search" className={navLinkClass("/course/search")}>
            Explore
          </Link>
          {user && (
            <>
              <Link to="/my-learning" className={navLinkClass("/my-learning")}>
                My Learning
              </Link>
            </>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="hidden sm:flex rounded-full"
            onClick={() => navigate("/course/search")}
            aria-label="Search courses"
          >
            <Search className="h-4 w-4" />
          </Button>

          <ThemeToggle />

          <div className="hidden lg:flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full p-1 pr-3 outline-none ring-offset-background transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="h-8 w-8 ring-2 ring-border">
                      <AvatarImage src={user.photoUrl} alt={user.name} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-[120px] truncate text-sm font-medium text-foreground">
                      {user.name}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 glass-strong">
                  <DropdownMenuLabel className="font-normal">
                    <p className="font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="flex w-full cursor-pointer items-center gap-2">
                        <UserIcon className="h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/my-learning" className="flex w-full cursor-pointer items-center gap-2">
                        <Bookmark className="h-4 w-4" />
                        My Courses
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  {user?.role === "instructor" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel className="text-xs text-primary">
                        Instructor
                      </DropdownMenuLabel>
                      <DropdownMenuItem asChild>
                        <Link to="/admin/dashboard" className="flex w-full cursor-pointer items-center gap-2">
                          <Home className="h-4 w-4" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/admin/courses" className="flex w-full cursor-pointer items-center gap-2">
                          <BookOpen className="h-4 w-4" />
                          Manage Courses
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logoutHandler}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate("/login")}>
                  Log in
                </Button>
                <Button
                  className="btn-glow rounded-full"
                  onClick={() => navigate("/login?tab=signup")}
                >
                  Get started
                </Button>
              </>
            )}
          </div>

          <MobileNavbar user={user} logoutHandler={logoutHandler} />
        </div>
      </div>
    </header>
  );
};

interface MobileNavbarProps {
  user: User | null;
  logoutHandler: () => Promise<void>;
}

const MobileNavbar: React.FC<MobileNavbarProps> = ({ user, logoutHandler }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const linkClass = (path: string) =>
    cn(
      "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
      location.pathname === path
        ? "bg-accent text-accent-foreground"
        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
    );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden rounded-full" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full border-l border-border bg-background p-0 sm:max-w-sm">
        <SheetHeader className="border-b border-border p-6 text-left">
          {user ? (
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 ring-2 ring-border">
                <AvatarImage src={user.photoUrl} alt={user.name} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-foreground">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="font-display text-lg font-semibold">Welcome</p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => navigate("/login")}>
                  Log in
                </Button>
                <Button className="flex-1" onClick={() => navigate("/login?tab=signup")}>
                  Sign up
                </Button>
              </div>
            </div>
          )}
        </SheetHeader>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <SheetClose asChild>
            <Link to="/" className={linkClass("/")}>
              <Home className="h-4 w-4" />
              Home
            </Link>
          </SheetClose>
          <SheetClose asChild>
            <Link to="/course/search" className={linkClass("/course/search")}>
              <Search className="h-4 w-4" />
              Explore courses
            </Link>
          </SheetClose>
          {user && (
            <>
              <SheetClose asChild>
                <Link to="/my-learning" className={linkClass("/my-learning")}>
                  <Bookmark className="h-4 w-4" />
                  My learning
                </Link>
              </SheetClose>
              <SheetClose asChild>
                <Link to="/profile" className={linkClass("/profile")}>
                  <UserIcon className="h-4 w-4" />
                  Profile
                </Link>
              </SheetClose>
              {user.role === "instructor" && (
                <>
                  <p className="px-4 pt-4 text-xs font-semibold uppercase tracking-wider text-primary">
                    Instructor
                  </p>
                  <SheetClose asChild>
                    <Link to="/admin/dashboard" className={linkClass("/admin/dashboard")}>
                      <Home className="h-4 w-4" />
                      Dashboard
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link to="/admin/courses" className={linkClass("/admin/courses")}>
                      <BookOpen className="h-4 w-4" />
                      Courses
                    </Link>
                  </SheetClose>
                </>
              )}
            </>
          )}
        </nav>

        {user && (
          <SheetFooter className="border-t border-border p-4">
            <Button
              variant="outline"
              className="w-full text-destructive hover:text-destructive"
              onClick={logoutHandler}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default Navbar;
