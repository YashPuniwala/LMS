import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useEditCourseMutation,
  useGetCourseByIdQuery,
  usePublishCourseMutation,
  useRemoveCourseMutation,
} from "@/features/api/courseApi";
import { Loader2, Globe, Lock, Trash2, Save, ImagePlus, Video, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import RichTextEditor, { CourseInputState } from "@/components/richTextEditor";
import { toast } from "sonner";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import TutorialDescriptionEditor from "@/components/tutorialDescriptionEditor";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion";

const CATEGORIES = [
  "NextJS", "Data Science", "Frontend Development", "Fullstack Development",
  "MERN Stack Development", "Javascript", "Python", "Docker", "MongoDB", "HTML",
];

const LEVELS = ["Beginner", "Medium", "Advance"];

interface FieldErrorProps { message?: string }
const FieldError = ({ message }: FieldErrorProps) =>
  message ? (
    <p className="flex items-center gap-1 text-xs text-destructive mt-1">
      <AlertCircle className="h-3 w-3" />{message}
    </p>
  ) : null;

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">{children}</p>
);

const CourseTab = () => {
  const [input, setInput] = useState<CourseInputState>({
    courseTitle: "", isFree: false, subTitle: "", description: "",
    category: "", courseLevel: "", coursePrice: "", courseThumbnail: "", tutorialDescription: "",
  });

  const [errors, setErrors] = useState({
    courseTitle: "", subTitle: "", description: "", category: "",
    courseLevel: "", coursePrice: "", tutorialDescription: "", courseThumbnail: "", tutorialVideo: "",
  });

  const params = useParams();
  const courseId = params.courseId || "";
  const [editCourse, { data, isLoading, isSuccess, error }] = useEditCourseMutation();
  const [removeCourse, { isLoading: isRemoving }] = useRemoveCourseMutation();
  const { data: courseData, isLoading: courseIsLoading, isSuccess: courseIsSuccess } = useGetCourseByIdQuery(courseId, { skip: !courseId });
  const [publishCourse] = usePublishCourseMutation();
  const [previewThumbnail, setPreviewThumbnail] = useState<string | null>("");
  const [previewTutorialVideo, setPreviewTutorialVideo] = useState<string | null>(null);
  const [tutorialVideo, setTutorialVideo] = useState<File | null>(null);
  const [hasExistingTutorialVideo, setHasExistingTutorialVideo] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (courseIsSuccess && courseData?.course) {
      const course = courseData.course;
      setInput({
        courseTitle: course.courseTitle || "", isFree: course.isFree || false,
        subTitle: course.subTitle || "", description: course.description || "",
        category: course.category || "", courseLevel: course.courseLevel || "",
        coursePrice: course.coursePrice?.toString() || "", courseThumbnail: course.courseThumbnail || "",
        tutorialDescription: course.tutorial?.tutorialDescription || "",
      });
      if (course.courseThumbnail) setPreviewThumbnail(course.courseThumbnail);
      if (course.tutorial?.videoUrl) { setPreviewTutorialVideo(course.tutorial.videoUrl); setHasExistingTutorialVideo(true); }
    }
  }, [courseIsSuccess, courseData]);

  const validateForm = () => {
    const newErrors = {
      courseTitle: !input.courseTitle.trim() ? "Required" : "",
      subTitle: !input.subTitle.trim() ? "Required" : "",
      description: !input.description.trim() ? "Required" : "",
      category: !input.category ? "Required" : "",
      courseLevel: !input.courseLevel ? "Required" : "",
      coursePrice: !input.isFree && !input.coursePrice ? "Required for paid courses" : "",
      tutorialDescription: !input.tutorialDescription.trim() ? "Required" : "",
      courseThumbnail: !input.courseThumbnail ? "Required" : "",
      tutorialVideo: !previewTutorialVideo && !hasExistingTutorialVideo ? "Required" : "",
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const changeEventHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInput((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const selectThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setInput((prev) => ({ ...prev, courseThumbnail: file }));
      const fr = new FileReader();
      fr.onloadend = () => setPreviewThumbnail(fr.result as string);
      fr.readAsDataURL(file);
      setErrors((prev) => ({ ...prev, courseThumbnail: "" }));
    }
  };

  const selectTutorialVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setTutorialVideo(file);
      setPreviewTutorialVideo(URL.createObjectURL(file));
      setErrors((prev) => ({ ...prev, tutorialVideo: "" }));
    }
  };

  const updateCourseHandler = async () => {
    if (!courseId || !validateForm()) { toast.error("Please fill all required fields"); return; }
    const formData = new FormData();
    formData.append("courseTitle", input.courseTitle);
    formData.append("isFree", input.isFree.toString());
    formData.append("subTitle", input.subTitle);
    formData.append("description", input.description);
    formData.append("category", input.category);
    formData.append("courseLevel", input.courseLevel);
    if (!input.isFree) {
      const price = parseFloat(input.coursePrice).toString();
      if (!isNaN(parseFloat(price))) formData.append("coursePrice", price);
      else { toast.error("Enter a valid price"); return; }
    }
    if (input.courseThumbnail instanceof File) formData.append("courseThumbnail", input.courseThumbnail);
    else if (typeof input.courseThumbnail === "string") formData.append("existingThumbnail", input.courseThumbnail);
    if (tutorialVideo) formData.append("tutorialVideo", tutorialVideo);
    else if (hasExistingTutorialVideo && !previewTutorialVideo?.startsWith("blob:")) formData.append("keepExistingVideo", "true");
    formData.append("tutorialDescription", input.tutorialDescription);
    await editCourse({ formData, courseId });
  };

  useEffect(() => {
    if (isSuccess) { toast.success(data?.message || "Course updated!"); setTutorialVideo(null); navigate("/admin/courses"); }
    if (error) { const msg = ((error as FetchBaseQueryError)?.data as { message?: string })?.message; toast.error(msg || "Failed to update"); }
  }, [isSuccess, error, data, navigate]);

  const publishStatusHandler = async (publish: boolean) => {
    if (!courseId) return;
    try {
      const response = await publishCourse({ courseId, query: publish }).unwrap();
      toast.success(response.message || "Status updated!");
    } catch { toast.error("Failed to update status"); }
  };

  const handleRemoveCourse = async () => {
    if (!courseId || !window.confirm("Delete this course? This cannot be undone.")) return;
    try {
      const response = await removeCourse({ courseId }).unwrap();
      toast.success(response.message || "Course deleted");
      navigate("/admin/courses");
    } catch { const msg = ((error as FetchBaseQueryError)?.data as { message?: string })?.message; toast.error(msg || "Failed to delete"); }
  };

  const isPublished = courseData?.course?.isPublished;

  if (courseIsLoading) return (
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
    </div>
  );

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-6 pb-8">
      {/* Publish strip */}
      <motion.div
        variants={staggerItem}
        className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm px-5 py-4"
      >
        <div className="flex items-center gap-3">
          <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", isPublished ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
            {isPublished ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">{isPublished ? "Published" : "Draft"}</p>
            <p className="text-xs text-muted-foreground">{isPublished ? "Visible to students" : "Not yet visible"}</p>
          </div>
          <Badge variant="outline" className={cn("ml-1 text-[10px]", isPublished ? "border-success/30 text-success" : "border-border text-muted-foreground")}>
            {isPublished ? "Live" : "Draft"}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => publishStatusHandler(!isPublished)} className="h-8 gap-1.5 text-xs">
            {isPublished ? <><Lock className="h-3 w-3" />Unpublish</> : <><Globe className="h-3 w-3" />Publish</>}
          </Button>
          <Button size="sm" variant="outline" onClick={handleRemoveCourse} disabled={isRemoving} className="h-8 gap-1.5 text-xs text-destructive border-destructive/20 hover:bg-destructive/5">
            {isRemoving ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Trash2 className="h-3 w-3" />Delete</>}
          </Button>
        </div>
      </motion.div>

      {/* Preview content */}
      <motion.div variants={staggerItem} className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-border/60">
          <SectionLabel>Course Preview</SectionLabel>
          <p className="text-sm font-medium text-foreground">Tutorial video & description shown on the course detail page</p>
        </div>
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Tutorial Video <span className="text-destructive">*</span></Label>
            <div className={cn("relative rounded-xl border-2 border-dashed border-border/60 bg-muted/20 p-4 transition-colors hover:border-primary/30 hover:bg-primary/3", errors.tutorialVideo && "border-destructive/40")}>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Video className="h-4.5 w-4.5 text-primary" size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">MP4, MOV, AVI up to 2GB</p>
                </div>
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-background border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors">
                    {previewTutorialVideo ? "Replace" : "Upload"}
                  </span>
                  <Input type="file" accept="video/*" onChange={selectTutorialVideo} className="sr-only" />
                </label>
              </div>
            </div>
            {previewTutorialVideo && (
              <div className="rounded-xl overflow-hidden border border-border/60 bg-black">
                <video src={previewTutorialVideo} controls className="w-full max-h-52 object-contain" />
              </div>
            )}
            <FieldError message={errors.tutorialVideo} />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Tutorial Description <span className="text-destructive">*</span></Label>
            <TutorialDescriptionEditor value={input.tutorialDescription} onChange={(v) => { setInput((p) => ({ ...p, tutorialDescription: v })); setErrors((p) => ({ ...p, tutorialDescription: "" })); }} />
            <FieldError message={errors.tutorialDescription} />
          </div>
        </div>
      </motion.div>

      {/* Basic info */}
      <motion.div variants={staggerItem} className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-border/60">
          <SectionLabel>Basic Information</SectionLabel>
          <p className="text-sm font-medium text-foreground">Core course details and categorization</p>
        </div>
        <div className="p-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Title <span className="text-destructive">*</span></Label>
              <Input name="courseTitle" value={input.courseTitle} onChange={changeEventHandler} placeholder="e.g. Complete React Developer" className={cn("h-10 bg-background/60", errors.courseTitle && "border-destructive")} />
              <FieldError message={errors.courseTitle} />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Subtitle <span className="text-destructive">*</span></Label>
              <Input name="subTitle" value={input.subTitle} onChange={changeEventHandler} placeholder="Short compelling tagline" className={cn("h-10 bg-background/60", errors.subTitle && "border-destructive")} />
              <FieldError message={errors.subTitle} />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Description <span className="text-destructive">*</span></Label>
            <RichTextEditor input={input} setInput={setInput} />
            <FieldError message={errors.description} />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Category <span className="text-destructive">*</span></Label>
              <Select value={input.category} onValueChange={(v) => { setInput((p) => ({ ...p, category: v })); setErrors((p) => ({ ...p, category: "" })); }}>
                <SelectTrigger className={cn("h-10 bg-background/60", errors.category && "border-destructive")}>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Categories</SelectLabel>
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError message={errors.category} />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Level <span className="text-destructive">*</span></Label>
              <Select value={input.courseLevel} onValueChange={(v) => { setInput((p) => ({ ...p, courseLevel: v })); setErrors((p) => ({ ...p, courseLevel: "" })); }}>
                <SelectTrigger className={cn("h-10 bg-background/60", errors.courseLevel && "border-destructive")}>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Course Level</SelectLabel>
                    {LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldError message={errors.courseLevel} />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">
                {input.isFree ? "Pricing" : <>Price (₹) <span className="text-destructive">*</span></>}
              </Label>
              <div className="flex items-center gap-2">
                {!input.isFree && (
                  <Input
                    type="number" name="coursePrice" value={input.coursePrice} min="0" step="1"
                    onChange={(e) => { setInput((p) => ({ ...p, coursePrice: e.target.value.replace(/[^0-9.]/g, "") })); setErrors((p) => ({ ...p, coursePrice: "" })); }}
                    placeholder="499"
                    className={cn("h-10 bg-background/60 flex-1", errors.coursePrice && "border-destructive")}
                  />
                )}
                <div className={cn("flex items-center gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 h-10", input.isFree && "flex-1 justify-between")}>
                  <Label htmlFor="is-free" className="text-xs font-medium cursor-pointer text-muted-foreground whitespace-nowrap">Free</Label>
                  <Switch id="is-free" checked={input.isFree} onCheckedChange={(v) => { setInput((p) => ({ ...p, isFree: v, coursePrice: v ? "" : p.coursePrice })); setErrors((p) => ({ ...p, coursePrice: "" })); }} />
                </div>
              </div>
              <FieldError message={errors.coursePrice} />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Thumbnail */}
      <motion.div variants={staggerItem} className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-border/60">
          <SectionLabel>Thumbnail</SectionLabel>
          <p className="text-sm font-medium text-foreground">Course cover image shown in listings</p>
        </div>
        <div className="p-6">
          <div className={cn("relative rounded-xl border-2 border-dashed border-border/60 bg-muted/20 p-4 hover:border-primary/30 transition-colors", errors.courseThumbnail && "border-destructive/40")}>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <ImagePlus className="h-4.5 w-4.5 text-primary" size={18} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">PNG, JPG, WebP — 16:9 recommended</p>
              </div>
              <label className="cursor-pointer">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-background border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors">
                  {previewThumbnail ? "Replace" : "Upload"}
                </span>
                <Input type="file" accept="image/*" onChange={selectThumbnail} className="sr-only" />
              </label>
            </div>
          </div>
          {previewThumbnail && (
            <div className="mt-3 rounded-xl overflow-hidden border border-border/60">
              <img src={previewThumbnail} alt="Thumbnail preview" className="w-full max-h-52 object-cover" />
            </div>
          )}
          <FieldError message={errors.courseThumbnail} />
        </div>
      </motion.div>

      {/* Save */}
      <motion.div variants={staggerItem} className="flex items-center justify-end gap-3 pt-2">
        <Button variant="outline" onClick={() => navigate("/admin/courses")}>Cancel</Button>
        <Button onClick={updateCourseHandler} disabled={isLoading} className="gap-2 btn-glow">
          {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" />Saving…</> : <><Save className="h-4 w-4" />Save Changes</>}
        </Button>
      </motion.div>
    </motion.div>
  );
};

export default CourseTab;
