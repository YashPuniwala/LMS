import { Button } from "@/components/ui/button";
import { ArrowLeft, Video } from "lucide-react";
import React from "react";
import { Link, useParams } from "react-router-dom";
import LectureTab from "./lectureTab";

const EditLecture = () => {
  const { courseId } = useParams();

  return (
    <div className="space-y-6 pb-8">
      <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2">
        <Link to={`/admin/courses/${courseId}/lecture`}>
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to lectures
        </Link>
      </Button>

      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Video className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-foreground tracking-tight">Edit Lecture</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Update lecture title and settings</p>
        </div>
      </div>

      <LectureTab />
    </div>
  );
};

export default EditLecture;
