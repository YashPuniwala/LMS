import React from "react";
import { useNavigate } from "react-router-dom";
import { useGetAllAdminCoursesQuery } from "@/features/api/courseApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Edit2, PlusCircle, BookOpen, Globe, Lock } from "lucide-react";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { cn } from "@/lib/utils";

const TableSkeleton = () => (
  <div className="space-y-2">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center gap-4 px-4 py-3 rounded-xl border border-border/40">
        <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
        <Skeleton className="h-8 w-16 rounded-lg" />
      </div>
    ))}
  </div>
);

const CourseTable: React.FC = () => {
  const { data, isLoading } = useGetAllAdminCoursesQuery();
  const navigate = useNavigate();
  const courses = data?.courses ?? [];

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">Courses</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isLoading ? "Loading…" : `${courses.length} course${courses.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button
          onClick={() => navigate("create")}
          size="sm"
          className="gap-2 btn-glow"
        >
          <PlusCircle className="h-4 w-4" />
          New Course
        </Button>
      </div>

      {/* Table */}
      {isLoading ? (
        <TableSkeleton />
      ) : courses.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center gap-3 border border-dashed border-border rounded-2xl bg-muted/20"
        >
          <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center">
            <BookOpen className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-foreground">No courses yet</p>
            <p className="text-sm text-muted-foreground mt-1">Create your first course to get started.</p>
          </div>
          <Button size="sm" className="mt-2 gap-2" onClick={() => navigate("create")}>
            <PlusCircle className="h-3.5 w-3.5" />
            Create a course
          </Button>
        </motion.div>
      ) : (
        <>
          {/* Column labels */}
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 pb-1">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Course</p>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider w-20 text-center">Price</p>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider w-20 text-center">Status</p>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider w-16 text-right">Edit</p>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="space-y-1.5"
          >
            {courses.map((course) => (
              <motion.div
                key={course._id}
                variants={staggerItem}
                whileHover={{ x: 2 }}
                transition={{ duration: 0.15 }}
                className="group grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center px-4 py-3.5 rounded-xl border border-border/50 bg-card/50 hover:bg-card hover:border-border hover:shadow-soft transition-all duration-200 cursor-default"
              >
                {/* Title + meta */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-lg bg-primary/8 border border-primary/10 flex items-center justify-center shrink-0">
                    <BookOpen className="h-4.5 w-4.5 text-primary" size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{course.courseTitle}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {course.category || "Uncategorized"}
                    </p>
                  </div>
                </div>

                {/* Price */}
                <div className="w-20 text-center">
                  <span className={cn(
                    "text-sm font-semibold",
                    course.isFree ? "text-success" : "text-foreground"
                  )}>
                    {course.isFree ? "Free" : course.coursePrice ? `₹${course.coursePrice}` : "—"}
                  </span>
                </div>

                {/* Status */}
                <div className="w-20 flex justify-center">
                  <Badge
                    variant="outline"
                    className={cn(
                      "gap-1 text-[10px] font-semibold px-2 py-0.5 border",
                      course.isPublished
                        ? "bg-success/8 text-success border-success/20"
                        : "bg-muted text-muted-foreground border-border"
                    )}
                  >
                    {course.isPublished ? (
                      <><Globe className="h-2.5 w-2.5" />Live</>
                    ) : (
                      <><Lock className="h-2.5 w-2.5" />Draft</>
                    )}
                  </Badge>
                </div>

                {/* Edit */}
                <div className="w-16 flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(course._id)}
                    className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
};

export default CourseTable;
