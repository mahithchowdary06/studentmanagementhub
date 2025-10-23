import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export function PerformanceChart() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetchChartData();
  }, []);

  const fetchChartData = async () => {
    try {
      const { data: subjects } = await supabase
        .from("student_subjects")
        .select("subject_name, marks");

      if (!subjects) return;

      // Group by subject and calculate average
      const subjectMap = new Map<string, { total: number; count: number }>();
      
      subjects.forEach(({ subject_name, marks }) => {
        if (!subjectMap.has(subject_name)) {
          subjectMap.set(subject_name, { total: 0, count: 0 });
        }
        const current = subjectMap.get(subject_name)!;
        current.total += marks;
        current.count += 1;
      });

      const chartData = Array.from(subjectMap.entries()).map(([name, { total, count }]) => ({
        subject: name,
        average: Math.round(total / count),
      }));

      setData(chartData);
    } catch (error) {
      console.error("Error fetching chart data:", error);
    }
  };

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="subject" className="text-xs" />
          <YAxis domain={[0, 100]} className="text-xs" />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
            }}
          />
          <Legend />
          <Bar dataKey="average" fill="hsl(var(--primary))" name="Average Marks" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}