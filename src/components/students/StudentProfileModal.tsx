import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Mail, Phone, MapPin, GraduationCap, Calendar, Hash } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface StudentProfileModalProps {
  student: any;
  isOpen: boolean;
  onClose: () => void;
}

export function StudentProfileModal({ student, isOpen, onClose }: StudentProfileModalProps) {
  if (!student) return null;

  const calculateAverage = () => {
    if (!student.student_subjects || student.student_subjects.length === 0) return 0;
    const total = student.student_subjects.reduce((acc: number, curr: any) => acc + curr.marks, 0);
    return Math.round(total / student.student_subjects.length);
  };

  const average = calculateAverage();

  const getPerformanceColor = (marks: number) => {
    if (marks >= 85) return "text-success";
    if (marks >= 70) return "text-primary";
    if (marks >= 50) return "text-warning";
    return "text-destructive";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Student Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
            <Avatar className="h-24 w-24">
              <AvatarImage src={student.profile_picture_url} />
              <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground">
                {student.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">{student.name}</h2>
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge className="bg-primary">{student.course}</Badge>
                {student.gender && <Badge variant="outline">{student.gender}</Badge>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {student.email}
                </div>
                {student.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {student.phone}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Hash className="h-4 w-4" />
                  {student.enrollment_number}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Age: {student.age}
                </div>
                {student.address && (
                  <div className="flex items-center gap-2 md:col-span-2">
                    <MapPin className="h-4 w-4" />
                    {student.address}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Performance Overview */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Academic Performance
            </h3>
            <div className="mb-4">
              <div className="flex justify-between mb-2">
                <span className="font-semibold">Overall Average</span>
                <span className={`text-2xl font-bold ${getPerformanceColor(average)}`}>
                  {average}%
                </span>
              </div>
              <Progress value={average} className="h-3" />
            </div>
          </Card>

          {/* Subjects Details */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Subject-wise Performance</h3>
            {student.student_subjects && student.student_subjects.length > 0 ? (
              <div className="space-y-4">
                {student.student_subjects.map((subject: any) => (
                  <div key={subject.id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{subject.subject_name}</span>
                      <span className={`font-bold ${getPerformanceColor(subject.marks)}`}>
                        {subject.marks}%
                      </span>
                    </div>
                    <Progress value={subject.marks} className="h-2" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">
                No subjects added yet
              </p>
            )}
          </Card>

          {/* Summary Stats */}
          {student.student_subjects && student.student_subjects.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Total Subjects</p>
                <p className="text-2xl font-bold">{student.student_subjects.length}</p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Highest Score</p>
                <p className="text-2xl font-bold text-success">
                  {Math.max(...student.student_subjects.map((s: any) => s.marks))}%
                </p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Lowest Score</p>
                <p className="text-2xl font-bold text-destructive">
                  {Math.min(...student.student_subjects.map((s: any) => s.marks))}%
                </p>
              </Card>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}