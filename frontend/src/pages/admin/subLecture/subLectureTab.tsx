import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEditSubLectureMutation,
  useGetSingleLectureSubLecturesQuery,
  useRemoveSubLectureMutation,
} from "@/features/api/courseApi";
import { Loader2, Save, Trash2, Video } from "lucide-react";
import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { staggerContainer, staggerItem } from "@/lib/motion";

const SubLectureTab: React.FC = () => {
  const [input, setInput] = useState<{ subLectureTitle: string; videoFile: File | null }>({ subLectureTitle: "", videoFile: null });
  const params = useParams();
  const lectureId = params.lectureId || "";
  const subLectureId = params.subLectureId || "";
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [editSubLecture, { isLoading: isMutationLoading, isSuccess, error }] = useEditSubLectureMutation();
  const [removeSubLecture, { data: removeData, isLoading: removeLoading, isSuccess: removeSuccess }] = useRemoveSubLectureMutation();
  const { data: subLectureData, isLoading: subLectureIsLoading, isSuccess: subLectureIsSuccess } = useGetSingleLectureSubLecturesQuery({ lectureId }, { skip: !lectureId });

  const navigate = useNavigate();

  useEffect(() => {
    if (subLectureIsSuccess && subLectureData?.subLecture) {
      setInput({ subLectureTitle: subLectureData.subLecture.subLectureTitle || "", videoFile: null });
      if (subLectureData.subLecture.videoUrl) setPreviewVideo(subLectureData.subLecture.videoUrl);
    }
  }, [subLectureIsSuccess, subLectureData]);

  const selectVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setInput({ ...input, videoFile: file }); setPreviewVideo(URL.createObjectURL(file)); }
  };

  useEffect(() => {
    if (isSuccess || error) {
      toast[isSuccess ? "success" : "error"](isSuccess ? "Sub-lecture updated!" : "Failed to update");
      if (isSuccess) navigate(`/admin/lectures/${lectureId}`);
    }
  }, [isSuccess, error, navigate, lectureId]);

  const updateSubLectureHandler = async () => {
    if (!lectureId || !subLectureId) return;
    const formData = new FormData();
    formData.append("subLectureTitle", input.subLectureTitle);
    if (input.videoFile) formData.append("videoFile", input.videoFile);
    setIsUploading(true);
    await editSubLecture({ formData, lectureId, subLectureId });
    setIsUploading(false);
  };

  const removeSubLectureHandler = async () => {
    if (!window.confirm("Delete this lesson?")) return;
    await removeSubLecture({ lectureId, subLectureId });
  };

  useEffect(() => {
    if (removeSuccess) { toast.success(removeData.message); navigate(`/admin/lectures/${lectureId}`); }
  }, [removeSuccess, removeData, navigate, lectureId]);

  if (subLectureIsLoading) return (
    <div className="space-y-4 max-w-2xl">
      {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
    </div>
  );

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-2xl space-y-6 pb-8">
      <motion.div variants={staggerItem} className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-border/60">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">Lesson Details</p>
          <p className="text-sm font-medium text-foreground">Update lesson title and video</p>
        </div>
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Lesson Title</Label>
            <Input
              name="subLectureTitle"
              value={input.subLectureTitle}
              onChange={(e) => setInput({ ...input, subLectureTitle: e.target.value })}
              placeholder="e.g. Introduction to Variables"
              className="h-10 bg-background/60"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Video <span className="text-destructive">*</span></Label>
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

      <motion.div variants={staggerItem} className="flex items-center justify-between">
        <Button
          variant="outline" size="sm"
          onClick={removeSubLectureHandler}
          disabled={removeLoading}
          className="gap-1.5 text-destructive border-destructive/20 hover:bg-destructive/5 text-xs"
        >
          {removeLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Trash2 className="h-3 w-3" />Delete Lesson</>}
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>Cancel</Button>
          <Button size="sm" onClick={updateSubLectureHandler} disabled={isMutationLoading || isUploading} className="gap-1.5 btn-glow">
            {isMutationLoading || isUploading ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving…</> : <><Save className="h-3.5 w-3.5" />Save</>}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SubLectureTab;
