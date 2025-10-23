import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { StudentProfileModal } from "./StudentProfileModal";

interface StudentsTableProps {
  students: any[];
  loading: boolean;
  onEdit: (student: any) => void;
  onDelete: (studentId: string) => void;
}

export function StudentsTable({ students, loading, onEdit, onDelete }: StudentsTableProps) {
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const calculateAverage = (subjects: any[]) => {
    if (!subjects || subjects.length === 0) return 0;
    const total = subjects.reduce((acc, curr) => acc + curr.marks, 0);
    return Math.round(total / subjects.length);
  };

  const getPerformanceBadge = (average: number) => {
    if (average >= 85) return <Badge className="bg-success">Excellent</Badge>;
    if (average >= 70) return <Badge className="bg-primary">Good</Badge>;
    if (average >= 50) return <Badge className="bg-warning">Average</Badge>;
    return <Badge className="bg-destructive">Needs Improvement</Badge>;
  };

  const handleViewProfile = (student: any) => {
    setSelectedStudent(student);
    setIsProfileOpen(true);
  };

  if (loading) {
    return (
      <div className="bg-card rounded-lg shadow-lg overflow-hidden">
        <div className="p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="bg-card rounded-lg shadow-lg p-12 text-center">
        <p className="text-muted-foreground text-lg">No students found</p>
        <p className="text-sm text-muted-foreground mt-2">
          Try adjusting your filters or add a new student
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-card rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left py-4 px-6 font-semibold">Student</th>
                <th className="text-left py-4 px-6 font-semibold">Enrollment</th>
                <th className="text-left py-4 px-6 font-semibold">Course</th>
                <th className="text-left py-4 px-6 font-semibold">Subjects</th>
                <th className="text-left py-4 px-6 font-semibold">Average</th>
                <th className="text-left py-4 px-6 font-semibold">Performance</th>
                <th className="text-left py-4 px-6 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const average = calculateAverage(student.student_subjects);
                return (
                  <tr key={student.id} className="border-b hover:bg-accent/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={student.profile_picture_url} />
                          <AvatarFallback className="bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
                            {student.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{student.name}</p>
                          <p className="text-sm text-muted-foreground">{student.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono text-sm">
                      {student.enrollment_number}
                    </td>
                    <td className="py-4 px-6">
                      <Badge variant="outline">{student.course}</Badge>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-muted-foreground">
                        {student.student_subjects?.length || 0} subjects
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-semibold text-lg">{average}%</span>
                    </td>
                    <td className="py-4 px-6">{getPerformanceBadge(average)}</td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleViewProfile(student)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(student)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Student</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {student.name}? This action
                                cannot be undone and will delete all associated records.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => onDelete(student.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <StudentProfileModal
        student={selectedStudent}
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </>
  );
}