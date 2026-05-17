import { Badge } from "@/components/ui/badge";
import { Course } from "@/features/api/courseApi";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

type SearchResultProps = {
  course: Course;
};

const SearchResult = ({ course }: SearchResultProps) => {
  const isFree = !course.coursePrice || course.isFree;

  return (
    <Link
      to={`/course-detail/${course._id}`}
      className="group flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:border-primary/25 hover:shadow-medium md:flex-row md:items-center md:p-5"
    >
      <img
        src={course.courseThumbnail}
        alt={course.courseTitle}
        className="h-36 w-full shrink-0 rounded-xl object-cover md:h-28 md:w-48"
        loading="lazy"
      />
      <div className="min-w-0 flex-1 space-y-2">
        <h2 className="font-display text-lg font-semibold text-foreground group-hover:text-primary">
          {course.courseTitle}
        </h2>
        {course.subTitle && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{course.subTitle}</p>
        )}
        <p className="text-sm text-muted-foreground">
          Instructor: <span className="font-medium text-foreground">{course.creator?.name}</span>
        </p>
        <Badge variant="secondary" className="w-fit">
          {course.courseLevel}
        </Badge>
      </div>
      <div className="flex items-center justify-between gap-4 md:flex-col md:items-end md:justify-center">
        <span
          className={cn(
            "font-display text-xl font-bold",
            isFree ? "text-success" : "text-foreground"
          )}
        >
          {formatPrice(course.coursePrice, { freeLabel: "Free" })}
        </span>
        <span className="flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
          View <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
};

export default SearchResult;
