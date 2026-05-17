import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetDashboardMetricsQuery } from "@/features/api/purchaseApi";
import { motion } from "framer-motion";
import {
  TrendingUp,
  ShoppingBag,
  Users,
  BarChart2,
  BookOpen,
  Video,
  Clock,
  Zap,
  ArrowUpRight,
} from "lucide-react";
import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";
import { staggerContainer, staggerItem, easeTransition } from "@/lib/motion";

const CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
    </div>
    <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
      {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)}
    </div>
  </div>
);

interface KpiCardProps {
  title: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
  color: string;
  delay?: number;
}

const KpiCard = ({ title, value, sub, icon: Icon, color, delay = 0 }: KpiCardProps) => (
  <motion.div
    variants={staggerItem}
    whileHover={{ y: -2, transition: { duration: 0.2 } }}
  >
    <Card className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm hover:shadow-medium transition-shadow duration-300">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="h-4.5 w-4.5" size={18} />
          </div>
          <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40" />
        </div>
        <p className="text-xs font-medium text-muted-foreground mb-1">{title}</p>
        <p className="font-display text-2xl font-bold text-foreground tracking-tight">{value}</p>
        <p className="text-[11px] text-muted-foreground mt-1">{sub}</p>
      </CardContent>
    </Card>
  </motion.div>
);

const ChartTooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: "10px",
  boxShadow: "0 4px 16px -4px hsl(var(--shadow-color) / 0.1)",
  color: "hsl(var(--foreground))",
  fontSize: "12px",
};

const EmptyChart = ({ message }: { message: string }) => (
  <div className="flex h-full items-center justify-center">
    <div className="flex flex-col items-center gap-2 text-muted-foreground">
      <BarChart2 className="h-8 w-8 opacity-20" />
      <p className="text-sm">{message}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { data, isError, isLoading } = useGetDashboardMetricsQuery();

  if (isLoading) return (
    <div className="p-6">
      <div className="mb-6">
        <Skeleton className="h-7 w-40 mb-1" />
        <Skeleton className="h-4 w-56" />
      </div>
      <DashboardSkeleton />
    </div>
  );

  if (isError || !data) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center space-y-2">
        <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
          <BarChart2 className="h-5 w-5 text-destructive" />
        </div>
        <p className="text-sm font-medium text-foreground">Failed to load metrics</p>
        <p className="text-xs text-muted-foreground">Please try refreshing the page</p>
      </div>
    </div>
  );

  const monthlyData = data?.data?.monthlyTrend?.map((item) => ({
    name: item?.month || "",
    revenue: item?.revenue || 0,
    sales: item?.sales || 0,
    newStudents: item?.newStudents || 0,
  })) || [];

  const categoryData = data?.data?.categories?.map((item) => ({
    name: item?.category || "Unknown",
    value: item?.revenue || 0,
  })) || [];

  const topCourses = data?.data?.topCourses?.map((course) => ({
    courseId: course?.courseId || "",
    title: course?.title || "Unknown",
    revenue: course?.revenue || 0,
    enrollments: course?.enrollments || 0,
  })) || [];

  const activeStudentPct = data?.data?.totalStudents
    ? Math.round((data.data.activeStudents / data.data.totalStudents) * 100)
    : 0;

  const kpis: KpiCardProps[] = [
    {
      title: "Total Revenue",
      value: `₹${(data?.data?.totalRevenue || 0).toLocaleString()}`,
      sub: "All time earnings",
      icon: TrendingUp,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Total Sales",
      value: data?.data?.totalSales || 0,
      sub: "Course enrollments",
      icon: ShoppingBag,
      color: "bg-chart-2/10 text-chart-2",
    },
    {
      title: "Conversion Rate",
      value: `${(data?.data?.conversionRate || 0).toFixed(1)}%`,
      sub: "Paid vs total",
      icon: Zap,
      color: "bg-chart-3/10 text-chart-3",
    },
    {
      title: "Avg. Sale",
      value: `₹${(data?.data?.avgSaleValue || 0).toFixed(0)}`,
      sub: "Per transaction",
      icon: BarChart2,
      color: "bg-chart-4/10 text-chart-4",
    },
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* Page header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Your instructor analytics overview</p>
      </div>

      {/* KPI Cards */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((kpi) => <KpiCard key={kpi.title} {...kpi} />)}
      </motion.div>

      {/* Charts row 1 */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-5 grid-cols-1 lg:grid-cols-2"
      >
        {/* Monthly Performance */}
        <motion.div variants={staggerItem}>
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold text-foreground">Monthly Performance</CardTitle>
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary inline-block" />Revenue</span>
                  <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-chart-2 inline-block" />Students</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="h-56">
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={ChartTooltipStyle}
                      formatter={(value, name) => name === "Revenue" ? [`₹${value}`, name] : [value, name]}
                    />
                    <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} activeDot={{ r: 4 }} name="Revenue" />
                    <Line yAxisId="right" type="monotone" dataKey="newStudents" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} activeDot={{ r: 4 }} name="Students" />
                  </LineChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="No monthly data yet" />}
            </CardContent>
          </Card>
        </motion.div>

        {/* Enrollment breakdown */}
        <motion.div variants={staggerItem}>
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-semibold text-foreground">Enrollment Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              <div className="grid grid-cols-2 gap-4 h-full">
                {[
                  { label: "Paid Enrollments", value: data?.data?.paidEnrollments || 0, color: "text-primary", bg: "bg-primary/8" },
                  { label: "Free Enrollments", value: data?.data?.freeEnrollments || 0, color: "text-chart-2", bg: "bg-chart-2/8" },
                  { label: "Total Students", value: data?.data?.totalStudents || 0, color: "text-chart-3", bg: "bg-chart-3/8" },
                  { label: "Active Students", value: `${data?.data?.activeStudents || 0} (${activeStudentPct}%)`, color: "text-chart-4", bg: "bg-chart-4/8" },
                ].map(({ label, value, color, bg }) => (
                  <div key={label} className={`rounded-xl ${bg} p-4 flex flex-col justify-between`}>
                    <p className="text-[11px] text-muted-foreground font-medium">{label}</p>
                    <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Charts row 2 */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-5 grid-cols-1 lg:grid-cols-2"
      >
        {/* Revenue by Category */}
        <motion.div variants={staggerItem}>
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-semibold text-foreground">Revenue by Category</CardTitle>
            </CardHeader>
            <CardContent className="h-56">
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} cx="40%" cy="50%" outerRadius={75} dataKey="value" nameKey="name">
                      {categoryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={ChartTooltipStyle} formatter={(value) => [`₹${value}`, "Revenue"]} />
                    <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: "hsl(var(--muted-foreground))" }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <EmptyChart message="No category data yet" />}
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Courses */}
        <motion.div variants={staggerItem}>
          <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm font-semibold text-foreground">Top Performing Courses</CardTitle>
            </CardHeader>
            <CardContent className="h-56 overflow-y-auto">
              {topCourses.length > 0 ? (
                <div className="space-y-2">
                  {topCourses.map((course, index) => (
                    <div key={course.courseId} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                        index === 0 ? "bg-primary/15 text-primary" : index === 1 ? "bg-chart-2/15 text-chart-2" : index === 2 ? "bg-chart-3/15 text-chart-3" : "bg-muted text-muted-foreground"
                      }`}>
                        {index + 1}
                      </div>
                      <p className="flex-1 text-xs text-foreground font-medium truncate">{course.title}</p>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-semibold text-foreground">₹{course.revenue.toLocaleString()}</p>
                        <p className="text-[10px] text-muted-foreground">{course.enrollments} sales</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : <EmptyChart message="No course data yet" />}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Content & Student metrics */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-5"
      >
        {[
          { label: "Total Courses", value: data?.data?.totalCourses || 0, icon: BookOpen, color: "bg-primary/10 text-primary" },
          { label: "Total Lectures", value: data?.data?.totalLectures || 0, icon: Video, color: "bg-chart-2/10 text-chart-2" },
          { label: "Avg. Duration", value: data?.data?.avgCourseDuration || "0h", icon: Clock, color: "bg-chart-3/10 text-chart-3" },
          { label: "Total Students", value: data?.data?.totalStudents || 0, icon: Users, color: "bg-chart-4/10 text-chart-4" },
          { label: "Active Students", value: data?.data?.activeStudents || 0, icon: Zap, color: "bg-chart-5/10 text-chart-5" },
        ].map(({ label, value, icon: Icon, color }) => (
          <motion.div key={label} variants={staggerItem}>
            <Card className="border-border/60 bg-card/60 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                  <Icon size={15} />
                </div>
                <p className="font-display text-xl font-bold text-foreground">{value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Dashboard;
