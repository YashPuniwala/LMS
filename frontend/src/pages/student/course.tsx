import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Course as CourseType } from "@/types/types";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Clock, Users } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

interface CourseProps {
  course: Partial<CourseType>;
}

const Course: React.FC<CourseProps> = ({ course }) => {
  const isFree = !course.coursePrice || course.isFree;

  return (
    <Link to={`/course-detail/${course._id}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden rounded-2xl border-border bg-card shadow-sm transition-all duration-300 hover:border-primary/20 hover:shadow-medium group-hover:-translate-y-0.5">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          <img
            src={course.courseThumbnail || "/placeholder-course.jpg"}
            alt={course.courseTitle || "Course"}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <Badge className="absolute right-3 top-3 border-0 bg-background/90 text-foreground backdrop-blur-sm">
            {course.courseLevel || "All levels"}
          </Badge>
        </div>

        <CardContent className="flex flex-1 flex-col gap-3 p-5">
          <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {course.courseTitle || "Untitled course"}
          </h3>

          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7 ring-1 ring-border">
              <AvatarImage src={course.creator?.photoUrl} alt={course.creator?.name} />
              <AvatarFallback className="text-xs bg-muted">
                {course.creator?.name?.charAt(0) || "?"}
              </AvatarFallback>
            </Avatar>
            <span className="truncate text-sm text-muted-foreground">
              {course.creator?.name || "Instructor"}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1 font-normal">
              <Users className="h-3 w-3" />
              {course.enrolledStudents?.length || 0}
            </Badge>
            <Badge variant="secondary" className="gap-1 font-normal">
              <Clock className="h-3 w-3" />
              {Math.floor(course.totalHours ?? 0) || "—"}h
            </Badge>
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
            <span
              className={cn(
                "font-display text-lg font-bold",
                isFree ? "text-success" : "text-foreground"
              )}
            >
              {isFree ? "Free" : formatPrice(course.coursePrice)}
            </span>
            <span className="text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
              View course →
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default Course;
