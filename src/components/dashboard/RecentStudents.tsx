import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

export function RecentStudents() {
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => {
    fetchRecentStudents();
  }, []);

  const fetchRecentStudents = async () => {
    try {
      const { data } = await supabase
        .from("students")
        .select("id, name, course, email, profile_picture_url, created_at")
        .order("created_at", { ascending: false })
        .limit(5);

      setStudents(data || []);
    } catch (error) {
      console.error("Error fetching recent students:", error);
    }
  };

  if (students.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No students added yet
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-semibold">Student</th>
            <th className="text-left py-3 px-4 font-semibold">Course</th>
            <th className="text-left py-3 px-4 font-semibold">Email</th>
            <th className="text-left py-3 px-4 font-semibold">Added</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id} className="border-b hover:bg-accent/50 transition-colors">
              <td className="py-3 px-4">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={student.profile_picture_url} />
                    <AvatarFallback className="bg-primary/10">
                      {student.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{student.name}</span>
                </div>
              </td>
              <td className="py-3 px-4">
                <Badge variant="outline">{student.course}</Badge>
              </td>
              <td className="py-3 px-4 text-muted-foreground">{student.email}</td>
              <td className="py-3 px-4 text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(student.created_at), { addSuffix: true })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}