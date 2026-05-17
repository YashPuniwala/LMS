import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/design-system/PageHeader";
import { PageShell } from "@/components/design-system/PageShell";
import { EmptyState } from "@/components/design-system/EmptyState";
import { motion } from "framer-motion";
import { useGetPublishedCourseQuery } from "@/features/api/courseApi";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { BookOpen, RefreshCw } from "lucide-react";
import Course from "./course";

const Courses = () => {
  const { data, isLoading, isError, refetch } = useGetPublishedCourseQuery();
  const courses = data?.courses ?? [];

  if (isLoading) {
    return (
      <PageShell className="py-12 md:py-16">
        <CourseGridSkeleton />
      </PageShell>
    );
  }

  if (isError) {
    return (
      <PageShell className="py-16">
        <EmptyState
          icon={RefreshCw}
          title="Couldn't load courses"
          description="Something went wrong while fetching courses. Please try again."
          actionLabel="Retry"
          onAction={() => refetch()}
        />
      </PageShell>
    );
  }

  return (
    <section className="pb-20 pt-4">
      <PageShell>
        <PageHeader
          title="Explore courses"
          description="Handpicked learning paths to help you grow faster — from fundamentals to advanced."
        >
          <span className="rounded-full border border-border bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground">
            {courses.length} available
          </span>
        </PageHeader>

        {courses.length === 0 ? (
          <EmptyState
            className="mt-12"
            icon={BookOpen}
            title="No courses yet"
            description="Check back soon — new courses are added regularly."
            actionLabel="Browse search"
            onAction={() => (window.location.href = "/course/search")}
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {courses.map((course) => (
              <motion.div key={course._id} variants={staggerItem}>
                <Course course={course} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </PageShell>
    </section>
  );
};

const CourseGridSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, i) => (
      <CourseCardSkeleton key={i} />
    ))}
  </div>
);

const CourseCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border bg-card">
    <Skeleton className="aspect-[16/10] w-full skeleton-shimmer" />
    <div className="space-y-3 p-5">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex justify-between pt-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20" />
      </div>
    </div>
  </div>
);

export default Courses;
