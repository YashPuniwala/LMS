import { useLoadUserQuery } from "@/features/api/authApi";
import { EmptyState } from "@/components/design-system/EmptyState";
import { PageHeader } from "@/components/design-system/PageHeader";
import { PageShell } from "@/components/design-system/PageShell";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Course from "./course";

const MyLearning = () => {
  const navigate = useNavigate();
  const { data, isLoading } = useLoadUserQuery();
  const myLearningCourses = data?.enrolledCourses || [];

  return (
    <PageShell className="py-10 md:py-14" size="wide">
      <PageHeader
        title="My learning"
        description="Pick up where you left off and continue your progress."
      />

      <div className="mt-10">
        {isLoading ? (
          <MyLearningSkeleton />
        ) : myLearningCourses.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No courses yet"
            description="Enroll in a course to start learning and track your progress here."
            actionLabel="Explore courses"
            onAction={() => navigate("/course/search")}
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {myLearningCourses.map((course) => (
              <motion.div key={course._id} variants={staggerItem}>
                <Course course={course} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </PageShell>
  );
};

const MyLearningSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="overflow-hidden rounded-2xl border border-border">
        <Skeleton className="aspect-[16/10] w-full skeleton-shimmer" />
        <div className="space-y-3 p-5">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export default MyLearning;
