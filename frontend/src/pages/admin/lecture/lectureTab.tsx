import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  useEditLectureMutation,
  useGetLectureByIdQuery,
  useRemoveLectureMutation,
} from "@/features/api/courseApi";
import { Loader2, Save, Trash2, Video } from "lucide-react";
import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion";
import { cn } from "@/lib/utils";

const LectureTab: React.FC = () => {
  const [input, setInput] = useState<{ lectureTitle: string; isFree: boolean; videoFile: File | null }>({
    lectureTitle: "", isFree: false, videoFile: null,
  });

  const params = useParams();
  const courseId = params.courseId || "";
  const lectureId = params.lectureId || "";
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [editLecture, { isLoading: isMutationLoading, isSuccess, error }] = useEditLectureMutation();
  const [removeLecture, { data: removeData, isLoading: removeLoading, isSuccess: removeSuccess }] = useRemoveLectureMutation();
  const { data: lectureData, isLoading: lectureIsLoading, isSuccess: lectureIsSuccess } = useGetLectureByIdQuery({ lectureId }, { skip: !lectureId });

  const navigate = useNavigate();

  useEffect(() => {
    if (lectureIsSuccess && lectureData?.lecture) {
      setInput({ lectureTitle: lectureData.lecture.lectureTitle || "", isFree: lectureData.lecture.isFree || false, videoFile: null });
    }
  }, [lectureIsSuccess, lectureData]);

  const selectVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setInput({ ...input, videoFile: file }); setPreviewVideo(URL.createObjectURL(file)); }
  };

  useEffect(() => {
    if (isSuccess || error) {
      toast[isSuccess ? "success" : "error"](isSuccess ? "Lecture updated!" : "Failed to update lecture");
      if (isSuccess) navigate(`/admin/courses/${courseId}`);
    }
  }, [isSuccess, error, navigate, courseId]);

  const updateLectureHandler = async () => {
    if (!lectureId || !courseId) return;
    const formData = new FormData();
    formData.append("lectureTitle", input.lectureTitle);
    formData.append("isFree", input.isFree.toString());
    setIsUploading(true);
    await editLecture({ formData, courseId, lectureId });
    setIsUploading(false);
  };

  const removeLectureHandler = async () => {
    if (!window.confirm("Delete this lecture?")) return;
    await removeLecture({ lectureId });
  };

  useEffect(() => {
    if (removeSuccess) { toast.success(removeData.message); navigate(`/admin/courses/${courseId}`); }
  }, [removeSuccess]);

  if (lectureIsLoading) return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
    </div>
  );

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-2xl space-y-6 pb-8">
      {/* Main form card */}
      <motion.div variants={staggerItem} className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-border/60">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Lecture Details</p>
          <p className="text-sm font-medium text-foreground">Edit lecture title and free access settings</p>
        </div>
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Lecture Title</Label>
            <Input
              name="lectureTitle"
              value={input.lectureTitle}
              onChange={(e) => setInput({ ...input, lectureTitle: e.target.value })}
              placeholder="e.g. Introduction to JavaScript"
              className="h-10 bg-background/60"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3.5">
            <div>
              <p className="text-sm font-medium text-foreground">Free preview</p>
              <p className="text-xs text-muted-foreground mt-0.5">Students can watch this without purchasing</p>
            </div>
            <Switch
              id="is-free"
              checked={input.isFree}
              onCheckedChange={(v) => setInput({ ...input, isFree: v })}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Video File</Label>
            <div className="relative rounded-xl border-2 border-dashed border-border/60 bg-muted/20 p-4 hover:border-primary/30 transition-colors">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Video className="h-4.5 w-4.5 text-primary" size={18} />
                </div>
                <p className="flex-1 text-xs text-muted-foreground">MP4, MOV, AVI</p>
                <label className="cursor-pointer">
                  <span className="inline-flex items-center rounded-lg bg-background border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted transition-colors">
                    {previewVideo ? "Replace" : "Upload"}
                  </span>
                  <Input type="file" accept="video/*" onChange={selectVideoFile} className="sr-only" />
                </label>
              </div>
            </div>
            {previewVideo && (
              <div className="rounded-xl overflow-hidden border border-border/60 bg-black">
                <video src={previewVideo} controls className="w-full max-h-48 object-contain" />
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Action row */}
      <motion.div variants={staggerItem} className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={removeLectureHandler}
          disabled={removeLoading}
          className="gap-1.5 text-destructive border-destructive/20 hover:bg-destructive/5 text-xs"
        >
          {removeLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Trash2 className="h-3 w-3" />Delete Lecture</>}
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(`/admin/courses/${courseId}`)}>Cancel</Button>
          <Button size="sm" onClick={updateLectureHandler} disabled={isMutationLoading || isUploading} className="gap-1.5 btn-glow">
            {isMutationLoading || isUploading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving…</> : <><Save className="h-3.5 w-3.5" />Save</>}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default LectureTab;
