import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateCourseMutation } from "@/features/api/courseApi";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { Loader2, BookOpen, ArrowLeft, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { fadeUp, easeTransition } from "@/lib/motion";

const CATEGORIES = [
  "NextJS", "Data Science", "Frontend Development", "Fullstack Development",
  "MERN Stack Development", "Javascript", "Python", "Docker", "MongoDB", "HTML",
];

const AddCourse = () => {
  const [courseTitle, setCourseTitle] = useState("");
  const [category, setCategory] = useState("");
  const [isFree, setIsFree] = useState(false);

  const [createCourse, { data, error, isSuccess, isLoading }] = useCreateCourseMutation();
  const navigate = useNavigate();

  const createCourseHandler = async () => {
    await createCourse({ courseTitle, category, isFree });
  };

  useEffect(() => {
    if (isSuccess) {
      toast.success((data as { message: string })?.message || "Course created!");
      navigate("/admin/courses");
    }
    if (error) {
      const msg = ((error as FetchBaseQueryError)?.data as { message?: string })?.message;
      toast.error(msg || "Failed to create course");
    }
  }, [isSuccess, error, data, navigate]);

  const canSubmit = courseTitle.trim() && category;

  return (
    <div className="space-y-8 pb-8">
      {/* Back */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2 mb-4"
          onClick={() => navigate("/admin/courses")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to courses
        </Button>

        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">Create a course</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Start with the basics — you can add details next.</p>
          </div>
        </div>
      </div>

      {/* Form card */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="max-w-lg rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-6 md:p-8 space-y-6"
      >
        {/* Title */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground">
            Course title <span className="text-destructive">*</span>
          </Label>
          <Input
            value={courseTitle}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setCourseTitle(e.target.value)}
            placeholder="e.g. Complete React Developer in 2025"
            className="h-10 bg-background/60"
          />
          <p className="text-xs text-muted-foreground">Keep it clear and searchable</p>
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground">
            Category <span className="text-destructive">*</span>
          </Label>
          <Select onValueChange={setCategory}>
            <SelectTrigger className="h-10 bg-background/60 w-full">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Categories</SelectLabel>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {/* Free toggle */}
        <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3.5">
          <div>
            <p className="text-sm font-medium text-foreground">Free course</p>
            <p className="text-xs text-muted-foreground mt-0.5">Students can enroll without payment</p>
          </div>
          <Switch
            id="is-free"
            checked={isFree}
            onCheckedChange={setIsFree}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            variant="outline"
            onClick={() => navigate("/admin/courses")}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            disabled={isLoading || !canSubmit}
            onClick={createCourseHandler}
            className={cn("flex-1 btn-glow", !canSubmit && "opacity-50")}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating…
              </>
            ) : "Create Course"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default AddCourse;
