export type UserRole = 'admin' | 'receptionist' | 'trainer' | 'staff';
export type StudentStatus = 'enrolled' | 'completed' | 'passed' | 'failed' | 'pending' | 'rejected';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';
export type RequestStatus = 'pending' | 'approved' | 'rejected';
export type RegistrationStatus = 'pending' | 'approved' | 'rejected' | 'enrolled' | 'completed';
export type PaymentStatus = 'not_generated' | 'pending' | 'paid' | 'failed';

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  avatar_url: string | null;
  cover_url: string | null;
  country: string | null;
  city: string | null;
  campus: string | null;
  phone: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  duration_months: number;
  max_students: number;
  status: string;
  created_at: string;
}

export interface Trainer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  cnic: string | null;
  specialization: string | null;
  city: string | null;
  campus: string | null;
  status: string;
  avatar_url: string | null;
  joined_at: string | null;
  created_at: string;
}

export interface Student {
  id: string;
  roll_number: string;
  name: string;
  father_name: string | null;
  email: string | null;
  phone: string | null;
  cnic: string | null;
  gender: string | null;
  dob: string | null;
  address: string | null;
  city: string | null;
  country: string;
  campus: string | null;
  course_id: string | null;
  trainer_id: string | null;
  batch: string | null;
  status: StudentStatus;
  avatar_url: string | null;
  enrollment_date: string | null;
  created_at: string;
  updated_at: string;
  courses?: Course;
  trainers?: Trainer;
}

export interface Attendance {
  id: string;
  student_id: string | null;
  roll_number: string | null;
  course_id: string | null;
  trainer_id: string | null;
  date: string;
  status: AttendanceStatus;
  marked_by: string | null;
  notes: string | null;
  created_at: string;
  students?: Student;
  courses?: Course;
}

export interface AttendanceRequest {
  id: string;
  student_id: string | null;
  roll_number: string | null;
  student_name: string | null;
  course_id: string | null;
  date: string;
  reason: string | null;
  status: RequestStatus;
  reviewed_by: string | null;
  reviewed_at: string | null;
  notes: string | null;
  created_at: string;
  students?: Student;
  courses?: Course;
}

export interface Registration {
  id: string;
  applicant_name: string;
  father_name: string | null;
  email: string | null;
  phone: string;
  cnic: string | null;
  gender: string | null;
  dob: string | null;
  address: string | null;
  city: string | null;
  country: string;
  campus: string | null;
  course_id: string | null;
  status: RegistrationStatus;
  payment_status: PaymentStatus;
  notes: string | null;
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  courses?: Course;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  action_url: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  entity_name: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
