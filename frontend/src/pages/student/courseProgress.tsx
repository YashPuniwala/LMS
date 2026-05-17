import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAllAdminCoursesQuery } from "@/features/api/courseApi";
import {
  useGetCourseProgressQuery,
  useMarkAsCompletedMutation,
  useMarkAsInCompletedMutation,
  useUpdateLectureProgressMutation,
} from "@/features/api/progressApi";
import { Lecture, SubLecture } from "@/types/types";
import {
  CheckCircle2,
  ChevronDown,
  PlayCircle,
  Lock,
  Award,
  ChevronLeft,
  RotateCcw,
  Menu,
  X,
  BookOpen,
  Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { fadeIn, fadeUp, staggerContainer, staggerItem, easeTransition } from "@/lib/motion";

const ProgressSkeleton = () => (
  <div className="flex h-screen bg-background">
    <div className="flex-1 flex flex-col">
      <div className="h-14 border-b border-border flex items-center px-6 gap-4">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-5 w-48" />
      </div>
      <Skeleton className="flex-1 m-0" />
    </div>
    <div className="w-80 border-l border-border p-4 space-y-3">
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  </div>
);

const CourseProgress = () => {
  const navigate = useNavigate();
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId || "";
  const videoRef = useRef<HTMLVideoElement>(null);

  const { data, refetch, isLoading } = useGetCourseProgressQuery(courseId, { skip: !courseId });
  const { data: _courses } = useGetAllAdminCoursesQuery();

  const [updateLectureProgress] = useUpdateLectureProgressMutation();
  const [markAsCompleted] = useMarkAsCompletedMutation();
  const [markAsInCompleted] = useMarkAsInCompletedMutation();

  const [currentLecture, setCurrentLecture] = useState<Lecture | null>(null);
  const [currentSubLecture, setCurrentSubLecture] = useState<SubLecture | null>(null);
  const [openLectureId, setOpenLectureId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedVideos, setCompletedVideos] = useState<Set<string>>(new Set());
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  const formatDuration = (subLecture: SubLecture): string => {
    if (subLecture.duration?.hours > 0) return `${subLecture.duration.hours}h ${subLecture.duration.minutes}m`;
    return `${subLecture.duration.minutes}m`;
  };

  useEffect(() => {
    if (data?.data) {
      setProgressPercentage(data.data.progressPercentage || 0);
      const completed = new Set<string>();
      data.data.progress?.forEach((prog) => {
        if (prog.completed) completed.add(prog.lectureId);
        prog.subLectureProgress?.forEach((subProg) => {
          if (subProg.viewed) completed.add(subProg.subLectureId);
        });
      });
      setCompletedVideos(completed);
    }
  }, [data]);

  useEffect(() => {
    if (data?.data?.courseDetails?.lectures?.length && !currentLecture) {
      const firstLecture = data.data.courseDetails.lectures[0];
      setCurrentLecture(firstLecture);
      if (firstLecture?.subLectures?.length) setCurrentSubLecture(firstLecture.subLectures[0]);
      setOpenLectureId(firstLecture._id);
    }
  }, [data, currentLecture]);

  const { courseDetails, progress, completed } = data?.data || {};
  const { courseTitle, lectures } = courseDetails || {};

  const isSubLectureCompleted = (lectureId: string, subLectureId: string): boolean => {
    if (completedVideos.has(subLectureId)) return true;
    const lectureProgress = progress?.find((prog) => prog.lectureId === lectureId);
    return !!lectureProgress?.subLectureProgress?.some((sub) => sub.subLectureId === subLectureId && sub.viewed);
  };

  const isLectureCompleted = (lectureId: string): boolean => {
    const lecture = lectures?.find((lec) => lec._id === lectureId);
    if (!lecture) return false;
    return lecture.subLectures.every((sublec) => isSubLectureCompleted(lectureId, sublec._id));
  };

  const isLectureAccessible = (lecture: Lecture): boolean => {
    if (progressPercentage === 100) return true;
    const currentIndex = lectures?.findIndex((l) => l._id === currentLecture?._id) ?? -1;
    const checkIndex = lectures?.findIndex((l) => l._id === lecture._id) ?? -1;
    if (currentIndex === -1) return checkIndex === 0;
    if (checkIndex <= currentIndex) return true;
    if (checkIndex === currentIndex + 1) return isLectureCompleted(currentLecture?._id || "");
    return false;
  };

  const isSubLectureAccessible = (lecture: Lecture, subLecture: SubLecture): boolean => {
    if (progressPercentage === 100) return true;
    if (!isLectureAccessible(lecture)) return false;
    if (lecture._id === currentLecture?._id) {
      const currentSubIndex = currentLecture.subLectures.findIndex((sl) => sl._id === currentSubLecture?._id);
      const checkSubIndex = lecture.subLectures.findIndex((sl) => sl._id === subLecture._id);
      if (checkSubIndex <= currentSubIndex) return true;
      if (checkSubIndex === currentSubIndex + 1) return isSubLectureCompleted(lecture._id, currentLecture.subLectures[currentSubIndex]._id);
      return false;
    }
    const currentIndex = lectures?.findIndex((l) => l._id === currentLecture?._id) ?? -1;
    const checkIndex = lectures?.findIndex((l) => l._id === lecture._id) ?? -1;
    return checkIndex < currentIndex;
  };

  const completedLectures = lectures?.reduce((count, lecture) => isLectureCompleted(lecture._id) ? count + 1 : count, 0) || 0;
  const totalLectures = lectures?.length || 0;
  const completedSubLectures = progress?.reduce((total, prog) => total + (prog.subLectureProgress?.filter((sub) => sub.viewed).length || 0), 0) || 0;
  const totalSubLectures = lectures?.reduce((total, lecture) => total + (lecture.subLectures?.length || 0), 0) || 0;

  const findNextVideo = (): { lecture: Lecture; subLecture: SubLecture } | null => {
    if (!lectures || !currentLecture || !currentSubLecture) return null;
    const currentLectureIndex = lectures.findIndex((lec) => lec._id === currentLecture._id);
    if (currentLectureIndex === -1) return null;
    const currentSubLectureIndex = currentLecture.subLectures.findIndex((sublec) => sublec._id === currentSubLecture._id);
    if (currentSubLectureIndex === -1) return null;
    if (currentSubLectureIndex < currentLecture.subLectures.length - 1) {
      return { lecture: currentLecture, subLecture: currentLecture.subLectures[currentSubLectureIndex + 1] };
    }
    if (currentLectureIndex < lectures.length - 1) {
      const nextLecture = lectures[currentLectureIndex + 1];
      if (nextLecture.subLectures.length > 0) return { lecture: nextLecture, subLecture: nextLecture.subLectures[0] };
    }
    return null;
  };

  const handleLectureProgress = async (lectureId: string, subLectureId?: string, markCompleted = false) => {
    if (!lectureId) return;
    try {
      const response = await updateLectureProgress({ courseId, lectureId, subLectureId: subLectureId || "", completed: markCompleted }).unwrap();
      if (response.progressPercentage !== undefined) setProgressPercentage(response.progressPercentage);
      if (markCompleted && subLectureId) setCompletedVideos((prev) => new Set([...prev, subLectureId]));
      if (markCompleted && lectureId) setCompletedVideos((prev) => new Set([...prev, lectureId]));
      refetch();
    } catch {
      toast.error("Failed to update progress");
    }
  };

  const handleSelectLecture = (lecture: Lecture) => {
    if (!isLectureAccessible(lecture)) { toast.warning("Please complete previous lectures first"); return; }
    setCurrentLecture(lecture);
    if (lecture.subLectures?.length) setCurrentSubLecture(lecture.subLectures[0]);
    else setCurrentSubLecture(null);
    if (lecture._id) handleLectureProgress(lecture._id);
    setIsSidebarOpen(false);
  };

  const handleSelectSubLecture = (lecture: Lecture, subLecture: SubLecture) => {
    if (!isSubLectureAccessible(lecture, subLecture)) { toast.warning("Please complete previous lessons first"); return; }
    setCurrentLecture(lecture);
    setCurrentSubLecture(subLecture);
    if (lecture._id && subLecture._id) handleLectureProgress(lecture._id, subLecture._id);
    setIsSidebarOpen(false);
  };

  const handleCompleteCourse = async () => {
    try {
      await markAsCompleted({ courseId });
      refetch();
      setProgressPercentage(100);
      setShowCompletion(true);
      toast.success("Course marked as completed!");
    } catch { toast.error("Failed to mark course as completed"); }
  };

  const handleInCompleteCourse = async () => {
    try {
      await markAsInCompleted({ courseId });
      refetch();
      setProgressPercentage(0);
      setCompletedVideos(new Set());
      setShowCompletion(false);
      toast.success("Course marked as incomplete!");
    } catch { toast.error("Failed to mark course as incomplete"); }
  };

  const handleVideoEnded = async () => {
    setIsPlaying(false);
    if (currentLecture?._id && currentSubLecture?._id) {
      await handleLectureProgress(currentLecture._id, currentSubLecture._id, true);
      const allSubLecturesCompleted = currentLecture.subLectures.every((sublec) => isSubLectureCompleted(currentLecture._id, sublec._id));
      if (allSubLecturesCompleted) await handleLectureProgress(currentLecture._id, undefined, true);
      const response = await updateLectureProgress({ courseId, lectureId: currentLecture._id, subLectureId: currentSubLecture._id, completed: true }).unwrap();
      if (response.progressPercentage !== undefined) setProgressPercentage(response.progressPercentage);
    }
    const next = findNextVideo();
    if (next) {
      setCurrentLecture(next.lecture);
      setCurrentSubLecture(next.subLecture);
      setOpenLectureId(next.lecture._id);
      setTimeout(() => {
        if (videoRef.current && next?.subLecture?.videoUrl) {
          videoRef.current.src = next.subLecture.videoUrl;
          videoRef.current.load();
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } else {
      setProgressPercentage(100);
      setShowCompletion(true);
      toast.success("You've completed all videos!");
    }
  };

  if (isLoading) return <ProgressSkeleton />;

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      {/* Top bar */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={easeTransition}
        className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 bg-background/90 backdrop-blur-xl px-4 md:px-6 z-30"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 h-8 w-8"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="h-4 w-4 text-primary shrink-0" />
            <h1 className="font-display font-semibold text-sm md:text-base text-foreground truncate">
              {courseTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Progress pill */}
          <div className="hidden sm:flex items-center gap-2.5 bg-muted/60 rounded-full px-3 py-1.5">
            <div className="relative h-5 w-5">
              <svg className="h-5 w-5 -rotate-90" viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="8" fill="none" stroke="hsl(var(--border))" strokeWidth="2" />
                <circle
                  cx="10" cy="10" r="8" fill="none"
                  stroke="hsl(var(--primary))" strokeWidth="2"
                  strokeDasharray={`${(progressPercentage / 100) * 50.27} 50.27`}
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="text-xs font-medium text-foreground">{progressPercentage}%</span>
          </div>

          <Button
            size="sm"
            variant={completed ? "outline" : "default"}
            className={cn("h-8 gap-1.5 text-xs font-medium", completed && "border-success/30 text-success")}
            onClick={completed ? handleInCompleteCourse : handleCompleteCourse}
          >
            {completed ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Completed</span>
              </>
            ) : (
              <>
                <Award className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Mark complete</span>
              </>
            )}
          </Button>

          {/* Mobile sidebar toggle */}
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 lg:hidden"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </motion.header>

      {/* Body */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Video area */}
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-1 flex-col overflow-y-auto"
        >
          {/* Video */}
          <div className="relative w-full bg-black" style={{ aspectRatio: "16/9", maxHeight: "calc(100vh - 14rem)" }}>
            {currentSubLecture?.videoUrl ? (
              <video
                ref={videoRef}
                key={currentSubLecture._id}
                src={currentSubLecture.videoUrl}
                controls
                className="h-full w-full object-contain"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={handleVideoEnded}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-white/40">
                <PlayCircle className="h-16 w-16 opacity-20" />
                <p className="text-sm">Select a lesson to begin</p>
              </div>
            )}
          </div>

          {/* Lesson meta */}
          <div className="px-4 md:px-8 py-5 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display font-semibold text-lg text-foreground truncate">
                  {currentSubLecture?.subLectureTitle || currentLecture?.lectureTitle || "Select a lesson"}
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {currentLecture?.lectureTitle}
                </p>
              </div>
              <div className="shrink-0">
                {isSubLectureCompleted(currentLecture?._id || "", currentSubLecture?._id || "") ? (
                  <Badge className="bg-success/10 text-success border-success/20 gap-1">
                    <CheckCircle2 className="h-3 w-3" /> Watched
                  </Badge>
                ) : isPlaying ? (
                  <Badge className="bg-primary/10 text-primary border-primary/20 gap-1 animate-pulse">
                    <PlayCircle className="h-3 w-3" /> Playing
                  </Badge>
                ) : null}
              </div>
            </div>

            {/* Progress bar row */}
            <div className="flex items-center gap-3 pt-1">
              <Progress value={progressPercentage} className="h-1.5 flex-1" />
              <span className="text-xs font-medium text-muted-foreground shrink-0">
                {completedSubLectures}/{totalSubLectures} lessons
              </span>
            </div>

            {/* Stats row */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 rounded-full px-2.5 py-1">
                <BookOpen className="h-3 w-3" />
                {completedLectures}/{totalLectures} sections
              </span>
              <span className={cn(
                "inline-flex items-center gap-1.5 text-xs rounded-full px-2.5 py-1",
                completed ? "text-success bg-success/10" : "text-muted-foreground bg-muted/60"
              )}>
                <Trophy className="h-3 w-3" />
                {completed ? "Completed" : "In progress"}
              </span>
            </div>
          </div>

          {/* Completion banner */}
          <AnimatePresence>
            {showCompletion && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={easeTransition}
                className="mx-4 md:mx-8 mb-6 rounded-2xl bg-gradient-to-r from-primary/10 via-accent to-primary/5 border border-primary/20 p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/15 flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-display font-semibold text-foreground">Course completed!</p>
                    <p className="text-sm text-muted-foreground">You've finished all lessons in this course.</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="gap-1.5 shrink-0" onClick={handleInCompleteCourse}>
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.main>

        {/* Desktop Sidebar */}
        <motion.aside
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={easeTransition}
          className="hidden lg:flex flex-col w-80 xl:w-96 shrink-0 border-l border-border/60 bg-card/40 backdrop-blur-sm overflow-y-auto"
        >
          <SidebarContent
            lectures={lectures}
            currentLecture={currentLecture}
            currentSubLecture={currentSubLecture}
            openLectureId={openLectureId}
            setOpenLectureId={setOpenLectureId}
            isLectureAccessible={isLectureAccessible}
            isLectureCompleted={isLectureCompleted}
            isSubLectureCompleted={isSubLectureCompleted}
            isSubLectureAccessible={isSubLectureAccessible}
            isPlaying={isPlaying}
            handleSelectLecture={handleSelectLecture}
            handleSelectSubLecture={handleSelectSubLecture}
            formatDuration={formatDuration}
          />
        </motion.aside>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
                onClick={() => setIsSidebarOpen(false)}
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed inset-y-0 right-0 z-50 w-80 bg-card border-l border-border overflow-y-auto lg:hidden"
              >
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <p className="font-display font-semibold text-sm">Course Content</p>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsSidebarOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <SidebarContent
                  lectures={lectures}
                  currentLecture={currentLecture}
                  currentSubLecture={currentSubLecture}
                  openLectureId={openLectureId}
                  setOpenLectureId={setOpenLectureId}
                  isLectureAccessible={isLectureAccessible}
                  isLectureCompleted={isLectureCompleted}
                  isSubLectureCompleted={isSubLectureCompleted}
                  isSubLectureAccessible={isSubLectureAccessible}
                  isPlaying={isPlaying}
                  handleSelectLecture={handleSelectLecture}
                  handleSelectSubLecture={handleSelectSubLecture}
                  formatDuration={formatDuration}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

interface SidebarContentProps {
  lectures?: Lecture[];
  currentLecture: Lecture | null;
  currentSubLecture: SubLecture | null;
  openLectureId: string | null;
  setOpenLectureId: (id: string | null) => void;
  isLectureAccessible: (l: Lecture) => boolean;
  isLectureCompleted: (id: string) => boolean;
  isSubLectureCompleted: (lId: string, sId: string) => boolean;
  isSubLectureAccessible: (l: Lecture, s: SubLecture) => boolean;
  isPlaying: boolean;
  handleSelectLecture: (l: Lecture) => void;
  handleSelectSubLecture: (l: Lecture, s: SubLecture) => void;
  formatDuration: (s: SubLecture) => string;
}

const SidebarContent = ({
  lectures,
  currentLecture,
  currentSubLecture,
  openLectureId,
  setOpenLectureId,
  isLectureAccessible,
  isLectureCompleted,
  isSubLectureCompleted,
  isSubLectureAccessible,
  isPlaying,
  handleSelectLecture,
  handleSelectSubLecture,
  formatDuration,
}: SidebarContentProps) => (
  <div className="py-2">
    <div className="px-4 py-3 border-b border-border/60">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Course Content</p>
    </div>
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="divide-y divide-border/40">
      {lectures?.map((lecture, lIdx) => {
        const accessible = isLectureAccessible(lecture);
        const lCompleted = isLectureCompleted(lecture._id);
        const isActive = currentLecture?._id === lecture._id;
        const isOpen = openLectureId === lecture._id;

        return (
          <motion.div key={lecture._id} variants={staggerItem}>
            <Collapsible
              open={isOpen}
              onOpenChange={() => accessible && setOpenLectureId(isOpen ? null : lecture._id)}
            >
              <CollapsibleTrigger
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors",
                  isActive && "bg-accent/50",
                  accessible ? "hover:bg-muted/50" : "opacity-40 cursor-not-allowed"
                )}
                disabled={!accessible}
                onClick={() => accessible && handleSelectLecture(lecture)}
              >
                <div className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  lCompleted ? "bg-success/15 text-success" : isActive ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                )}>
                  {lCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : accessible ? lIdx + 1 : <Lock className="h-3 w-3" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn("text-xs font-semibold truncate", isActive ? "text-foreground" : "text-foreground/80")}>
                    {lecture.lectureTitle}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {lecture.subLectures?.length || 0} lessons
                  </p>
                </div>
                {accessible && (
                  <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground shrink-0 transition-transform", isOpen && "rotate-180")} />
                )}
              </CollapsibleTrigger>

              <CollapsibleContent>
                <div className="pb-1">
                  {lecture.subLectures?.map((subLecture) => {
                    const subAccessible = isSubLectureAccessible(lecture, subLecture);
                    const subCompleted = isSubLectureCompleted(lecture._id, subLecture._id);
                    const isCurrentSub = currentSubLecture?._id === subLecture._id && isActive;

                    return (
                      <button
                        key={subLecture._id}
                        className={cn(
                          "flex w-full items-center gap-3 px-4 py-2.5 pl-14 text-left transition-colors",
                          isCurrentSub ? "bg-primary/8 text-primary" : subCompleted ? "text-success" : "text-foreground/70",
                          subAccessible ? "hover:bg-muted/50 cursor-pointer" : "opacity-40 cursor-not-allowed"
                        )}
                        onClick={() => subAccessible && handleSelectSubLecture(lecture, subLecture)}
                        disabled={!subAccessible}
                      >
                        <div className="shrink-0">
                          {subCompleted ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                          ) : isCurrentSub && isPlaying ? (
                            <PlayCircle className="h-3.5 w-3.5 text-primary animate-pulse" />
                          ) : subAccessible ? (
                            <div className="h-3.5 w-3.5 rounded-full border border-current opacity-40" />
                          ) : (
                            <Lock className="h-3 w-3 text-muted-foreground" />
                          )}
                        </div>
                        <span className={cn("flex-1 text-xs truncate", isCurrentSub && "font-medium")}>
                          {subLecture.subLectureTitle}
                        </span>
                        {subLecture.duration?.minutes > 0 && (
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {formatDuration(subLecture)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </motion.div>
        );
      })}
    </motion.div>
  </div>
);

export default CourseProgress;
