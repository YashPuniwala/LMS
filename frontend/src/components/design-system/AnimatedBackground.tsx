import { cn } from "@/lib/utils";

interface AnimatedBackgroundProps {
  className?: string;
  variant?: "default" | "subtle";
}

export function AnimatedBackground({
  className,
  variant = "default",
}: AnimatedBackgroundProps) {
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden",
        variant === "default" && "mesh-bg",
        variant === "subtle" && "bg-background",
        className
      )}
      aria-hidden
    >
      <div className="absolute -top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute -bottom-1/4 right-0 h-[400px] w-[400px] rounded-full bg-[hsl(280_80%_60%/0.06)] blur-3xl" />
    </div>
  );
}
