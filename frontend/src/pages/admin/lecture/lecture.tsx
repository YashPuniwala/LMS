import { Lecture } from "@/features/api/courseApi";
import { Edit2, Video } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import React from "react";
import { useNavigate } from "react-router-dom";
import { staggerItem } from "@/lib/motion";

interface LectureProps {
  lecture: Lecture;
  courseId: string;
  index: number;
}

const LectureItem = ({ lecture, courseId, index }: LectureProps) => {
  const navigate = useNavigate();

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ x: 2 }}
      transition={{ duration: 0.15 }}
      className="group flex items-center gap-4 rounded-xl border border-border/50 bg-card/50 px-4 py-3.5 hover:bg-card hover:border-border hover:shadow-soft transition-all duration-200"
    >
      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
        <span className="text-xs font-bold text-muted-foreground">{index + 1}</span>
      </div>
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Video className="h-3.5 w-3.5 text-primary shrink-0" />
        <p className="text-sm font-medium text-foreground truncate">{lecture.lectureTitle}</p>
      </div>
      <Button
        size="sm"
        variant="outline"
        onClick={() => navigate(`/admin/courses/${courseId}/lecture/${lecture._id}`)}
        className="h-8 gap-1.5 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Edit2 className="h-3 w-3" />
        Edit
      </Button>
    </motion.div>
  );
};

export default LectureItem;
