import { Button } from "@/components/ui/button";
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, GraduationCap } from "lucide-react";
import CourseTab from "./courseTab";

const EditCourse = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 pb-8">
      {/* Back */}
      <Button
        variant="ghost"
        size="sm"
        className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2"
        onClick={() => navigate("/admin/courses")}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to courses
      </Button>

      {/* Page title row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <GraduationCap className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground tracking-tight">Edit Course</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Update course details and content</p>
          </div>
        </div>
        <Link to="lecture">
          <Button variant="outline" size="sm" className="gap-2">
            <GraduationCap className="h-3.5 w-3.5" />
            Manage Lectures
          </Button>
        </Link>
      </div>

      <CourseTab />
    </div>
  );
};

export default EditCourse;
