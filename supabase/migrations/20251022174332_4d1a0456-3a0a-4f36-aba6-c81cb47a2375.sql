-- Create students table
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age > 0 AND age < 150),
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  gender TEXT CHECK (gender IN ('Male', 'Female', 'Other')),
  address TEXT,
  enrollment_number TEXT NOT NULL UNIQUE,
  course TEXT NOT NULL,
  profile_picture_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create student_subjects table for dynamic subject-marks mapping
CREATE TABLE public.student_subjects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject_name TEXT NOT NULL,
  marks INTEGER NOT NULL CHECK (marks >= 0 AND marks <= 100),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(student_id, subject_name)
);

-- Enable Row Level Security
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_subjects ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (admin system)
CREATE POLICY "Allow public read access to students"
  ON public.students FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to students"
  ON public.students FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to students"
  ON public.students FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete to students"
  ON public.students FOR DELETE
  USING (true);

CREATE POLICY "Allow public read access to student_subjects"
  ON public.student_subjects FOR SELECT
  USING (true);

CREATE POLICY "Allow public insert to student_subjects"
  ON public.student_subjects FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public update to student_subjects"
  ON public.student_subjects FOR UPDATE
  USING (true);

CREATE POLICY "Allow public delete to student_subjects"
  ON public.student_subjects FOR DELETE
  USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX idx_students_enrollment ON public.students(enrollment_number);
CREATE INDEX idx_students_course ON public.students(course);
CREATE INDEX idx_student_subjects_student_id ON public.student_subjects(student_id);
CREATE INDEX idx_student_subjects_marks ON public.student_subjects(marks);