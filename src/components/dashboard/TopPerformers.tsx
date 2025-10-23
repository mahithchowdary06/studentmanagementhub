import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface TopPerformer {
  id: string;
  name: string;
  course: string;
  average: number;
  profile_picture_url?: string;
}

export function TopPerformers() {
  const [performers, setPerformers] = useState<TopPerformer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopPerformers();
  }, []);

  const fetchTopPerformers = async () => {
    try {
      setLoading(true);
      const { data: students } = await supabase
        .from("students")
        .select(`
          id,
          name,
          course,
          profile_picture_url,
          student_subjects (marks)
        `);

      if (!students) return;

      const studentsWithAverage = students
        .map(student => {
          const subjects = student.student_subjects as any[];
          const average = subjects.length > 0
            ? subjects.reduce((acc, curr) => acc + curr.marks, 0) / subjects.length
            : 0;
          return { ...student, average };
        })
        .filter(s => s.average > 0)
        .sort((a, b) => b.average - a.average)
        .slice(0, 5);

      setPerformers(studentsWithAverage);
    } catch (error) {
      console.error("Error fetching top performers:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-6 w-12" />
          </div>
        ))}
      </div>
    );
  }

  if (performers.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No student data available yet
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {performers.map((performer, index) => (
        <div
          key={performer.id}
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors"
        >
          <div className="font-bold text-lg text-muted-foreground w-6">
            #{index + 1}
          </div>
          <Avatar className="h-10 w-10">
            <AvatarImage src={performer.profile_picture_url} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
              {performer.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="font-semibold">{performer.name}</p>
            <p className="text-sm text-muted-foreground">{performer.course}</p>
          </div>
          <Badge className="bg-gradient-to-r from-success to-success/80">
            {Math.round(performer.average)}%
          </Badge>
        </div>
      ))}
    </div>
  );
}