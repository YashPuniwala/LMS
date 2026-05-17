import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { ArrowRight, Search, Sparkles, Users } from "lucide-react";
import React, { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { staggerContainer, staggerItem } from "@/lib/motion";

const POPULAR_TAGS = [
  "NextJS",
  "Data Science",
  "Frontend Development",
  "Fullstack Development",
  "MERN Stack",
  "JavaScript",
  "Python",
];

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const searchHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim() !== "") {
      navigate(`/course/search?query=${encodeURIComponent(searchQuery.trim())}`);
    }
    setSearchQuery("");
  };

  return (
    <section className="relative overflow-hidden border-b border-border/50">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pb-28 sm:pt-16 lg:px-8 lg:pt-20">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-3xl text-center"
        >
          <motion.div variants={staggerItem} className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden />
            <span>Expert-led courses for ambitious learners</span>
          </motion.div>

          <motion.h1
            variants={staggerItem}
            className="font-display text-display-sm sm:text-display text-foreground"
          >
            Master skills that{" "}
            <span className="text-gradient">move your career forward</span>
          </motion.h1>

          <motion.p
            variants={staggerItem}
            className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg"
          >
            Learn from industry practitioners with structured paths, hands-on projects, and progress you can measure.
          </motion.p>

          <motion.form
            variants={staggerItem}
            onSubmit={searchHandler}
            className="mx-auto mt-10 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-center sm:rounded-full sm:border sm:border-border sm:bg-card/80 sm:p-1.5 sm:shadow-soft sm:backdrop-blur-xl"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, topics, instructors..."
                className="h-12 rounded-full border-border bg-background pl-11 sm:border-0 sm:bg-transparent sm:shadow-none focus-visible:ring-primary/30"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 rounded-full px-8 btn-glow sm:shrink-0">
              Search
            </Button>
          </motion.form>

          <motion.div variants={staggerItem} className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-muted-foreground">Popular:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/course/search?query=${encodeURIComponent(tag)}`)}
                className="rounded-full border border-border bg-card/50 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-accent"
              >
                {tag}
              </button>
            ))}
          </motion.div>

          <motion.div variants={staggerItem} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              className="rounded-full btn-glow gap-2"
              onClick={() => navigate("/course/search")}
            >
              Browse all courses
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>

          <motion.div
            variants={staggerItem}
            className="mt-14 flex flex-col items-center gap-3 border-t border-border/50 pt-10"
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4 text-primary" aria-hidden />
              <span>
                Trusted by <span className="font-medium text-foreground">10,000+</span> learners worldwide
              </span>
            </div>
            <div className="flex -space-x-2">
              {["A", "B", "C", "D", "E"].map((letter, i) => (
                <div
                  key={letter}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-primary/80 to-[hsl(280_80%_60%)] text-xs font-semibold text-primary-foreground"
                  style={{ zIndex: 5 - i }}
                >
                  {letter}
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;


