import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student?: any;
}

interface Subject {
  subject_name: string;
  marks: number;
}

export function StudentModal({ isOpen, onClose, student }: StudentModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    email: "",
    phone: "",
    gender: "",
    address: "",
    enrollment_number: "",
    course: "",
    date_of_birth: "",
    blood_group: "",
    nationality: "",
    parent_name: "",
    parent_email: "",
    parent_phone: "",
    emergency_contact: "",
    emergency_contact_relation: "",
    admission_date: "",
    status: "active",
  });
  const [subjects, setSubjects] = useState<Subject[]>([
    { subject_name: "", marks: 0 },
  ]);

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || "",
        age: student.age?.toString() || "",
        email: student.email || "",
        phone: student.phone || "",
        gender: student.gender || "",
        address: student.address || "",
        enrollment_number: student.enrollment_number || "",
        course: student.course || "",
        date_of_birth: student.date_of_birth || "",
        blood_group: student.blood_group || "",
        nationality: student.nationality || "",
        parent_name: student.parent_name || "",
        parent_email: student.parent_email || "",
        parent_phone: student.parent_phone || "",
        emergency_contact: student.emergency_contact || "",
        emergency_contact_relation: student.emergency_contact_relation || "",
        admission_date: student.admission_date || "",
        status: student.status || "active",
      });
      setSubjects(
        student.student_subjects?.length > 0
          ? student.student_subjects.map((s: any) => ({
              subject_name: s.subject_name,
              marks: s.marks,
            }))
          : [{ subject_name: "", marks: 0 }]
      );
    } else {
      resetForm();
    }
  }, [student, isOpen]);

  const resetForm = () => {
    setFormData({
      name: "",
      age: "",
      email: "",
      phone: "",
      gender: "",
      address: "",
      enrollment_number: "",
      course: "",
      date_of_birth: "",
      blood_group: "",
      nationality: "",
      parent_name: "",
      parent_email: "",
      parent_phone: "",
      emergency_contact: "",
      emergency_contact_relation: "",
      admission_date: "",
      status: "active",
    });
    setSubjects([{ subject_name: "", marks: 0 }]);
  };

  const addSubject = () => {
    setSubjects([...subjects, { subject_name: "", marks: 0 }]);
  };

  const removeSubject = (index: number) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((_, i) => i !== index));
    }
  };

  const updateSubject = (index: number, field: keyof Subject, value: string | number) => {
    const updated = [...subjects];
    updated[index] = { ...updated[index], [field]: value };
    setSubjects(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.email || !formData.enrollment_number || !formData.course) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (subjects.some(s => !s.subject_name || s.marks < 0 || s.marks > 100)) {
      toast.error("Please provide valid subject names and marks (0-100)");
      return;
    }

    setLoading(true);

    try {
      if (student) {
        // Update student
        const { error: studentError } = await supabase
          .from("students")
          .update({
            name: formData.name,
            age: parseInt(formData.age),
            email: formData.email,
            phone: formData.phone,
            gender: formData.gender,
            address: formData.address,
            course: formData.course,
            date_of_birth: formData.date_of_birth || null,
            blood_group: formData.blood_group || null,
            nationality: formData.nationality || null,
            parent_name: formData.parent_name || null,
            parent_email: formData.parent_email || null,
            parent_phone: formData.parent_phone || null,
            emergency_contact: formData.emergency_contact || null,
            emergency_contact_relation: formData.emergency_contact_relation || null,
            admission_date: formData.admission_date || null,
            status: formData.status,
          })
          .eq("id", student.id);

        if (studentError) throw studentError;

        // Delete existing subjects
        await supabase
          .from("student_subjects")
          .delete()
          .eq("student_id", student.id);

        // Insert new subjects
        const subjectsToInsert = subjects.map((s) => ({
          student_id: student.id,
          subject_name: s.subject_name,
          marks: s.marks,
        }));

        const { error: subjectsError } = await supabase
          .from("student_subjects")
          .insert(subjectsToInsert);

        if (subjectsError) throw subjectsError;

        toast.success("Student updated successfully");
      } else {
        // Create student
        const { data: newStudent, error: studentError } = await supabase
          .from("students")
          .insert([
            {
              name: formData.name,
              age: parseInt(formData.age),
              email: formData.email,
              phone: formData.phone,
              gender: formData.gender,
              address: formData.address,
              enrollment_number: formData.enrollment_number,
              course: formData.course,
              date_of_birth: formData.date_of_birth || null,
              blood_group: formData.blood_group || null,
              nationality: formData.nationality || null,
              parent_name: formData.parent_name || null,
              parent_email: formData.parent_email || null,
              parent_phone: formData.parent_phone || null,
              emergency_contact: formData.emergency_contact || null,
              emergency_contact_relation: formData.emergency_contact_relation || null,
              admission_date: formData.admission_date || null,
              status: formData.status,
            },
          ])
          .select()
          .single();

        if (studentError) throw studentError;

        // Insert subjects
        const subjectsToInsert = subjects.map((s) => ({
          student_id: newStudent.id,
          subject_name: s.subject_name,
          marks: s.marks,
        }));

        const { error: subjectsError } = await supabase
          .from("student_subjects")
          .insert(subjectsToInsert);

        if (subjectsError) throw subjectsError;

        toast.success("Student created successfully");
      }

      onClose();
    } catch (error: any) {
      console.error("Error saving student:", error);
      toast.error(error.message || "Failed to save student");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {student ? "Edit Student" : "Add New Student"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="enrollment">Enrollment Number *</Label>
                <Input
                  id="enrollment"
                  value={formData.enrollment_number}
                  onChange={(e) => setFormData({ ...formData, enrollment_number: e.target.value })}
                  required
                  disabled={!!student}
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="course">Course *</Label>
                <Input
                  id="course"
                  value={formData.course}
                  onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Additional Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="blood">Blood Group</Label>
                <Select value={formData.blood_group} onValueChange={(value) => setFormData({ ...formData, blood_group: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="nationality">Nationality</Label>
                <Input
                  id="nationality"
                  value={formData.nationality}
                  onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="admission">Admission Date</Label>
                <Input
                  id="admission"
                  type="date"
                  value={formData.admission_date}
                  onChange={(e) => setFormData({ ...formData, admission_date: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="graduated">Graduated</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Parent/Guardian Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Parent/Guardian Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="parent-name">Parent Name</Label>
                <Input
                  id="parent-name"
                  value={formData.parent_name}
                  onChange={(e) => setFormData({ ...formData, parent_name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="parent-email">Parent Email</Label>
                <Input
                  id="parent-email"
                  type="email"
                  value={formData.parent_email}
                  onChange={(e) => setFormData({ ...formData, parent_email: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="parent-phone">Parent Phone</Label>
                <Input
                  id="parent-phone"
                  value={formData.parent_phone}
                  onChange={(e) => setFormData({ ...formData, parent_phone: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Emergency Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emergency">Emergency Contact Number</Label>
                <Input
                  id="emergency"
                  value={formData.emergency_contact}
                  onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="emergency-relation">Relation</Label>
                <Input
                  id="emergency-relation"
                  placeholder="e.g., Father, Mother, Guardian"
                  value={formData.emergency_contact_relation}
                  onChange={(e) => setFormData({ ...formData, emergency_contact_relation: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Subjects */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">Subjects & Marks</h3>
              <Button type="button" onClick={addSubject} size="sm" variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Subject
              </Button>
            </div>
            {subjects.map((subject, index) => (
              <div key={index} className="flex gap-3 items-end">
                <div className="flex-1">
                  <Label htmlFor={`subject-${index}`}>Subject Name</Label>
                  <Input
                    id={`subject-${index}`}
                    value={subject.subject_name}
                    onChange={(e) => updateSubject(index, "subject_name", e.target.value)}
                    required
                  />
                </div>
                <div className="w-32">
                  <Label htmlFor={`marks-${index}`}>Marks</Label>
                  <Input
                    id={`marks-${index}`}
                    type="number"
                    min="0"
                    max="100"
                    value={subject.marks}
                    onChange={(e) => updateSubject(index, "marks", parseInt(e.target.value))}
                    required
                  />
                </div>
                {subjects.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSubject(index)}
                  >
                    <X className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-primary to-primary-glow"
            >
              {loading ? "Saving..." : student ? "Update Student" : "Create Student"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}