import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  useCreateLectureMutation,
  useCreateSubLectureMutation,
  useGetCourseLectureQuery,
  useRemoveSubLectureMutation,
  useEditSubLectureMutation,
  useEditLectureMutation,
  useRemoveLectureMutation,
} from "@/features/api/courseApi";
import {
  Loader2, Plus, Trash2, Pencil, Video, Clock, BookOpen, Search, X,
  ArrowLeft, ChevronDown, Play, GripVertical, MoreHorizontal,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { staggerContainer, staggerItem, easeTransition } from "@/lib/motion";

const StatCard = ({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string | number; color: string }) => (
  <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card/60 p-4">
    <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
      <Icon size={16} />
    </div>
    <div>
      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className="font-display text-xl font-bold text-foreground">{value}</p>
    </div>
  </div>
);

const CreateLecture = () => {
  const [lectureTitle, setLectureTitle] = useState("");
  const [subLectureTitle, setSubLectureTitle] = useState("");
  const [durationHours, setDurationHours] = useState(0);
  const [durationMinutes, setDurationMinutes] = useState(0);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openUpdateDialog, setOpenUpdateDialog] = useState(false);
  const [openEditLectureDialog, setOpenEditLectureDialog] = useState(false);
  const [currentLectureId, setCurrentLectureId] = useState<string | null>(null);
  const [currentSubLectureId, setCurrentSubLectureId] = useState<string | null>(null);
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [activeAccordionItem, setActiveAccordionItem] = useState<string | null>(null);
  const [highlightedItem, setHighlightedItem] = useState<{ lectureId: string | null; subLectureId: string | null }>({ lectureId: null, subLectureId: null });
  const [editLectureData, setEditLectureData] = useState({ lectureTitle: "", lectureId: "" });
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);

  const params = useParams();
  const navigate = useNavigate();
  const courseId = params.courseId || "";

  const [createLecture, { data, isLoading, isSuccess, error }] = useCreateLectureMutation();
  const [createSubLecture, { isLoading: isSubLectureLoading }] = useCreateSubLectureMutation();
  const [editSubLecture, { isLoading: isUpdateSubLectureLoading }] = useEditSubLectureMutation();
  const [editLecture, { isLoading: isEditLectureLoading }] = useEditLectureMutation();
  const [removeLecture, { isLoading: isRemoveLectureLoading }] = useRemoveLectureMutation();
  const { data: lectureData, isLoading: lectureLoading, refetch } = useGetCourseLectureQuery(courseId);
  const [removeSubLecture, { isLoading: isRemoving }] = useRemoveSubLectureMutation();

  useEffect(() => {
    if (!openDialog) {
      setSubLectureTitle(""); setDurationHours(0); setDurationMinutes(0);
      setVideoFile(null); setCurrentVideoUrl(null); setVideoPreviewUrl(null);
    }
  }, [openDialog]);

  useEffect(() => {
    if (searchQuery.trim() === "") { setHighlightedItem({ lectureId: null, subLectureId: null }); return; }
    const lowerQuery = searchQuery.toLowerCase();
    let foundLectureId = null, foundSubLectureId = null;
    for (const lecture of lectureData?.lectures || []) {
      if (lecture.lectureTitle.toLowerCase().includes(lowerQuery)) { foundLectureId = lecture._id; setActiveAccordionItem(lecture._id); break; }
      for (const subLecture of lecture.subLectures) {
        if (subLecture.subLectureTitle.toLowerCase().includes(lowerQuery)) { foundLectureId = lecture._id; foundSubLectureId = subLecture._id; setActiveAccordionItem(lecture._id); break; }
      }
      if (foundLectureId) break;
    }
    setHighlightedItem({ lectureId: foundLectureId, subLectureId: foundSubLectureId });
  }, [searchQuery, lectureData]);

  const filteredLectures = lectureData?.lectures?.filter((l) =>
    l.lectureTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.subLectures.some((s) => s.subLectureTitle.toLowerCase().includes(searchQuery.toLowerCase()))
  ) || [];

  const sortedLectures = [...filteredLectures].sort((a, b) =>
    sortOrder === "asc" ? a.lectureTitle.localeCompare(b.lectureTitle) : b.lectureTitle.localeCompare(a.lectureTitle)
  );

  const totalDuration = lectureData?.lectures?.reduce((total, l) =>
    total + l.subLectures.reduce((s, sl) => s + (sl.duration?.hours || 0) * 60 + (sl.duration?.minutes || 0), 0), 0) || 0;
  const totalHours = Math.floor(totalDuration / 60);
  const totalMinutes = totalDuration % 60;
  const totalSubLectures = lectureData?.lectures?.reduce((t, l) => t + l.subLectures.length, 0) || 0;

  const handleRemoveSubLecture = async (lectureId: string, subLectureId: string) => {
    try { await removeSubLecture({ lectureId, subLectureId }).unwrap(); toast.success("Lesson deleted"); refetch(); }
    catch { toast.error("Failed to delete lesson"); }
  };

  const createLectureHandler = async () => {
    if (!lectureTitle) { toast.error("Section title is required"); return; }
    const result = await createLecture({ lectureTitle, courseId });
    if ("data" in result) { toast.success("Section created!"); setLectureTitle(""); refetch(); }
  };

  const createSubLectureHandler = async () => {
    if (!subLectureTitle || !currentLectureId || !videoFile) { toast.error("Title and video are required"); return; }
    const formData = new FormData();
    formData.append("subLectureTitle", subLectureTitle);
    formData.append("hours", durationHours.toString());
    formData.append("minutes", durationMinutes.toString());
    formData.append("videoFile", videoFile);
    try {
      const result = await createSubLecture({ formData, subLectureTitle, hours: durationHours, minutes: durationMinutes, lectureId: currentLectureId });
      if ("data" in result) { toast.success("Lesson added!"); setOpenDialog(false); refetch(); }
    } catch { toast.error("Failed to add lesson"); }
  };

  const updateSubLectureHandler = async () => {
    if (!subLectureTitle || !currentLectureId || !currentSubLectureId) { toast.error("Title is required"); return; }
    const formData = new FormData();
    formData.append("subLectureTitle", subLectureTitle);
    formData.append("hours", durationHours.toString());
    formData.append("minutes", durationMinutes.toString());
    if (videoFile) formData.append("videoFile", videoFile);
    try {
      const result = await editSubLecture({ formData, lectureId: currentLectureId, subLectureId: currentSubLectureId, hours: durationHours, minutes: durationMinutes });
      if ("data" in result) { toast.success("Lesson updated!"); setOpenUpdateDialog(false); refetch(); }
    } catch { toast.error("Failed to update lesson"); }
  };

  const updateLectureHandler = async () => {
    if (!editLectureData.lectureTitle || !editLectureData.lectureId || !courseId) { toast.error("Title is required"); return; }
    const formData = new FormData();
    formData.append("lectureTitle", editLectureData.lectureTitle);
    try {
      const result = await editLecture({ formData, courseId, lectureId: editLectureData.lectureId });
      if ("data" in result) { toast.success("Section updated!"); setOpenEditLectureDialog(false); refetch(); }
    } catch { toast.error("Failed to update section"); }
  };

  const removeLectureHandler = async (lectureId: string) => {
    try { await removeLecture({ lectureId }).unwrap(); setOpenEditLectureDialog(false); toast.success("Section deleted"); refetch(); }
    catch { toast.error("Failed to delete section"); }
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setVideoFile(file);
    setVideoPreviewUrl(file ? URL.createObjectURL(file) : null);
    setCurrentVideoUrl(file ? URL.createObjectURL(file) : currentVideoUrl);
  };

  useEffect(() => {
    if (isSuccess) { toast.success(data?.message || "Section created!"); setLectureTitle(""); }
    if (error) toast.error("Failed to create section");
  }, [isSuccess, error, data]);

  if (lectureLoading) return (
    <div className="space-y-4 pb-8">
      <div className="grid grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
    </div>
  );

  const SubLectureVideoInput = ({ preview }: { preview: string | null }) => (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Video <span className="text-destructive">*</span></Label>
      <div className="relative rounded-xl border-2 border-dashed border-border/60 bg-muted/20 p-4 hover:border-primary/30 transition-colors">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Video className="h-4 w-4 text-primary" />
          </div>
          <p className="flex-1 text-xs text-muted-foreground">MP4, MOV, AVI</p>
          <label className="cursor-pointer">
            <span className="inline-flex items-center rounded-lg bg-background border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors">
              {preview ? "Replace" : "Upload"}
            </span>
            <input type="file" accept="video/*" onChange={handleVideoFileChange} className="sr-only" />
          </label>
        </div>
      </div>
      {preview && (
        <div className="rounded-xl overflow-hidden border border-border/60 bg-black">
          <video src={preview} controls className="w-full max-h-40 object-contain" />
        </div>
      )}
    </div>
  );

  const DurationInputs = () => (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">Duration</Label>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Input type="number" min="0" max="99" value={durationHours} onChange={(e) => setDurationHours(parseInt(e.target.value) || 0)} className="pr-8 h-10 bg-background/60" />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">h</span>
        </div>
        <div className="relative flex-1">
          <Input type="number" min="0" max="59" value={durationMinutes} onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 0)} className="pr-8 h-10 bg-background/60" />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">m</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Back */}
      <Button
        variant="ghost" size="sm"
        className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2"
        onClick={() => navigate(`/admin/courses/${courseId}`)}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to course
      </Button>

      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">Lecture Manager</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Build and organize your course content</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard icon={BookOpen} label="Sections" value={lectureData?.lectures?.length || 0} color="bg-primary/10 text-primary" />
        <StatCard icon={Video} label="Lessons" value={totalSubLectures} color="bg-chart-2/10 text-chart-2" />
        <StatCard icon={Clock} label="Duration" value={`${totalHours}h ${totalMinutes}m`} color="bg-chart-3/10 text-chart-3" />
      </div>

      {/* Search + Sort */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search sections or lessons…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-8 h-9 bg-background/60"
          />
          {searchQuery && (
            <button onClick={() => { setSearchQuery(""); setHighlightedItem({ lectureId: null, subLectureId: null }); }} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
        <Button
          size="sm" variant={sortOrder === "asc" ? "default" : "outline"}
          className="h-9 text-xs" onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
        >
          {sortOrder === "asc" ? "A→Z" : "Z→A"}
        </Button>
      </div>

      {/* Add Section */}
      <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm p-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">New Section</p>
        <div className="flex gap-2">
          <Input
            id="lecture-title-input"
            value={lectureTitle}
            onChange={(e) => setLectureTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && createLectureHandler()}
            placeholder="Section title…"
            className="h-9 bg-background/60 flex-1"
          />
          <Button size="sm" onClick={createLectureHandler} disabled={isLoading} className="h-9 gap-1.5 shrink-0 btn-glow">
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Plus className="h-3.5 w-3.5" />Add</>}
          </Button>
        </div>
      </div>

      {/* Lectures list */}
      {sortedLectures.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-16 text-center gap-3 border border-dashed border-border rounded-2xl bg-muted/20"
        >
          <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center">
            <BookOpen className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-foreground">No sections yet</p>
            <p className="text-sm text-muted-foreground">Add your first section above to get started.</p>
          </div>
        </motion.div>
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-2">
          <Accordion
            type="single" collapsible
            value={activeAccordionItem || undefined}
            onValueChange={setActiveAccordionItem}
          >
            {sortedLectures.map((lecture, index) => {
              const isHighlighted = highlightedItem.lectureId === lecture._id;
              return (
                <motion.div key={lecture._id} variants={staggerItem}>
                  <AccordionItem
                    value={lecture._id}
                    className={cn(
                      "rounded-xl border mb-2 overflow-hidden bg-card/60 backdrop-blur-sm transition-all",
                      isHighlighted ? "border-primary/40 shadow-soft" : "border-border/50"
                    )}
                  >
                    <AccordionTrigger className="px-4 py-3.5 hover:no-underline hover:bg-muted/30 transition-colors [&>svg]:hidden">
                      <div className="flex items-center gap-3 flex-1 text-left">
                        <div className={cn(
                          "h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors",
                          isHighlighted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}>
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">{lecture.lectureTitle}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {lecture.subLectures.length} lesson{lecture.subLectures.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {/* Edit section */}
                          <Button
                            variant="ghost" size="icon" className="h-7 w-7"
                            onClick={(e) => { e.stopPropagation(); setEditLectureData({ lectureTitle: lecture.lectureTitle, lectureId: lecture._id }); setOpenEditLectureDialog(true); }}
                          >
                            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                          {/* Add lesson */}
                          <Button
                            variant="ghost" size="icon" className="h-7 w-7"
                            onClick={(e) => { e.stopPropagation(); setCurrentLectureId(lecture._id); setOpenDialog(true); }}
                          >
                            <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                          <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 [[data-state=open]_&]:rotate-180 ml-1" />
                        </div>
                      </div>
                    </AccordionTrigger>

                    <AccordionContent className="px-4 pb-3 pt-0">
                      {lecture.subLectures.length === 0 ? (
                        <div className="flex items-center justify-center py-6 text-sm text-muted-foreground border border-dashed border-border/60 rounded-lg bg-muted/10">
                          <button onClick={() => { setCurrentLectureId(lecture._id); setOpenDialog(true); }} className="flex items-center gap-1.5 hover:text-foreground transition-colors">
                            <Plus className="h-3.5 w-3.5" />Add first lesson
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1.5 mt-1">
                          {lecture.subLectures.map((subLecture, subIndex) => {
                            const isSubHighlighted = highlightedItem.subLectureId === subLecture._id;
                            return (
                              <div
                                key={subLecture._id}
                                className={cn(
                                  "group flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-all",
                                  isSubHighlighted ? "border-primary/30 bg-primary/5" : "border-border/40 bg-background/40 hover:bg-muted/30"
                                )}
                              >
                                <div className="h-5 w-5 rounded-md bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground shrink-0">
                                  {subIndex + 1}
                                </div>
                                <Play className="h-3 w-3 text-primary shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-foreground truncate">{subLecture.subLectureTitle}</p>
                                  {(subLecture.duration?.hours > 0 || subLecture.duration?.minutes > 0) && (
                                    <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                                      <Clock className="h-2.5 w-2.5" />
                                      {subLecture.duration.hours > 0 ? `${subLecture.duration.hours}h ` : ""}{subLecture.duration.minutes}m
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button
                                    variant="ghost" size="icon" className="h-6 w-6"
                                    onClick={() => {
                                      setCurrentLectureId(lecture._id); setCurrentSubLectureId(subLecture._id);
                                      setSubLectureTitle(subLecture.subLectureTitle);
                                      setDurationHours(subLecture.duration?.hours || 0); setDurationMinutes(subLecture.duration?.minutes || 0);
                                      setCurrentVideoUrl(subLecture.videoUrl || null); setVideoFile(null); setVideoPreviewUrl(null);
                                      setOpenUpdateDialog(true);
                                    }}
                                  >
                                    <Pencil className="h-3 w-3 text-muted-foreground" />
                                  </Button>
                                  <Button
                                    variant="ghost" size="icon" className="h-6 w-6"
                                    onClick={() => handleRemoveSubLecture(lecture._id, subLecture._id)}
                                    disabled={isRemoving}
                                  >
                                    <Trash2 className="h-3 w-3 text-destructive/70" />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                          <button
                            className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-muted-foreground hover:text-primary hover:bg-primary/3 rounded-lg border border-dashed border-border/40 transition-colors mt-1"
                            onClick={() => { setCurrentLectureId(lecture._id); setOpenDialog(true); }}
                          >
                            <Plus className="h-3.5 w-3.5" />Add lesson
                          </button>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              );
            })}
          </Accordion>
        </motion.div>
      )}

      {/* Add Sub-Lecture Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display font-semibold">Add Lesson</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Lesson Title <span className="text-destructive">*</span></Label>
              <Input value={subLectureTitle} onChange={(e) => setSubLectureTitle(e.target.value)} placeholder="e.g. Introduction to Variables" className="h-10 bg-background/60" />
            </div>
            <DurationInputs />
            <SubLectureVideoInput preview={videoPreviewUrl} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>Cancel</Button>
            <Button onClick={createSubLectureHandler} disabled={isSubLectureLoading} className="gap-1.5 btn-glow">
              {isSubLectureLoading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Adding…</> : "Add Lesson"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Sub-Lecture Dialog */}
      <Dialog open={openUpdateDialog} onOpenChange={setOpenUpdateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display font-semibold">Edit Lesson</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Lesson Title</Label>
              <Input value={subLectureTitle} onChange={(e) => setSubLectureTitle(e.target.value)} placeholder="Lesson title" className="h-10 bg-background/60" />
            </div>
            <DurationInputs />
            <SubLectureVideoInput preview={videoPreviewUrl || currentVideoUrl} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setOpenUpdateDialog(false); setSubLectureTitle(""); setVideoFile(null); setVideoPreviewUrl(null); }}>Cancel</Button>
            <Button onClick={updateSubLectureHandler} disabled={isUpdateSubLectureLoading} className="gap-1.5 btn-glow">
              {isUpdateSubLectureLoading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving…</> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Lecture Dialog */}
      <Dialog open={openEditLectureDialog} onOpenChange={setOpenEditLectureDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display font-semibold">Edit Section</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Section Title</Label>
              <Input
                value={editLectureData.lectureTitle}
                onChange={(e) => setEditLectureData({ ...editLectureData, lectureTitle: e.target.value })}
                placeholder="Section title"
                className="h-10 bg-background/60"
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline" size="sm"
              className="text-destructive border-destructive/20 hover:bg-destructive/5 gap-1.5 sm:mr-auto"
              onClick={() => removeLectureHandler(editLectureData.lectureId)}
              disabled={isRemoveLectureLoading}
            >
              {isRemoveLectureLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <><Trash2 className="h-3.5 w-3.5" />Delete</>}
            </Button>
            <Button variant="outline" onClick={() => setOpenEditLectureDialog(false)}>Cancel</Button>
            <Button onClick={updateLectureHandler} disabled={isEditLectureLoading} className="gap-1.5 btn-glow">
              {isEditLectureLoading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving…</> : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreateLecture;
