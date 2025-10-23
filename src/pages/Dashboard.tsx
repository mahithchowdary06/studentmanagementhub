import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Users, GraduationCap, TrendingUp, Award } from "lucide-react";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { TopPerformers } from "@/components/dashboard/TopPerformers";
import { RecentStudents } from "@/components/dashboard/RecentStudents";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    averageMarks: 0,
    topPerformers: 0,
    courses: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      
      // Get total students
      const { count: totalStudents } = await supabase
        .from("students")
        .select("*", { count: "exact", head: true });

      // Get all student subjects to calculate average
      const { data: subjects } = await supabase
        .from("student_subjects")
        .select("marks");

      const averageMarks = subjects && subjects.length > 0
        ? Math.round(subjects.reduce((acc, curr) => acc + curr.marks, 0) / subjects.length)
        : 0;

      // Get top performers (students with average marks > 85)
      const { data: students } = await supabase
        .from("students")
        .select("id, student_subjects(marks)");

      const topPerformers = students?.filter(student => {
        const studentMarks = student.student_subjects as any[];
        if (!studentMarks || studentMarks.length === 0) return false;
        const avg = studentMarks.reduce((acc, curr) => acc + curr.marks, 0) / studentMarks.length;
        return avg >= 85;
      }).length || 0;

      // Get unique courses
      const { data: coursesData } = await supabase
        .from("students")
        .select("course");

      const uniqueCourses = new Set(coursesData?.map(s => s.course) || []);

      setStats({
        totalStudents: totalStudents || 0,
        averageMarks,
        topPerformers,
        courses: uniqueCourses.size,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Welcome to your student management system
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Students"
            value={stats.totalStudents}
            icon={Users}
            gradient="from-primary to-primary-glow"
            loading={loading}
          />
          <StatsCard
            title="Average Marks"
            value={`${stats.averageMarks}%`}
            icon={TrendingUp}
            gradient="from-success to-success/80"
            loading={loading}
          />
          <StatsCard
            title="Top Performers"
            value={stats.topPerformers}
            icon={Award}
            gradient="from-warning to-warning/80"
            loading={loading}
          />
          <StatsCard
            title="Active Courses"
            value={stats.courses}
            icon={GraduationCap}
            gradient="from-primary/80 to-primary/60"
            loading={loading}
          />
        </div>

        {/* Charts and Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Performance Analytics</h2>
            <PerformanceChart />
          </Card>
          <Card className="p-6 shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Top Performers</h2>
            <TopPerformers />
          </Card>
        </div>

        {/* Recent Students */}
        <Card className="p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4">Recent Students</h2>
          <RecentStudents />
        </Card>
      </div>
    </div>
  );
}