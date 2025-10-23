-- Add more comprehensive fields to students table
ALTER TABLE public.students
ADD COLUMN date_of_birth DATE,
ADD COLUMN blood_group TEXT CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
ADD COLUMN nationality TEXT,
ADD COLUMN parent_name TEXT,
ADD COLUMN parent_email TEXT,
ADD COLUMN parent_phone TEXT,
ADD COLUMN emergency_contact TEXT,
ADD COLUMN emergency_contact_relation TEXT,
ADD COLUMN admission_date DATE DEFAULT CURRENT_DATE,
ADD COLUMN status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'graduated', 'suspended'));