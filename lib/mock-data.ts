// Mock data for demonstration when Supabase is empty
export const mockStudents = [
  { id: '1', roll_number: '1122', name: 'Ahmed Ali', father_name: 'Muhammad Ali', email: 'ahmed@gmail.com', phone: '03001234567', cnic: '4220112345671', gender: 'male', dob: '2000-05-15', address: 'House 12, Block A, SITE', city: 'Karachi', campus: 'Saylani SITE Campus', course_id: null, batch: 'Batch-2026-A', status: 'enrolled', enrollment_date: '2026-01-10', created_at: '2026-01-10T00:00:00Z', updated_at: '2026-01-10T00:00:00Z', country: 'Pakistan', trainer_id: null, courses: { id: '1', name: 'Web & Mobile App Development', category: 'Technology', duration_months: 6, max_students: 35, status: 'active', created_at: '', description: null } },
  { id: '2', roll_number: '1123', name: 'Fatima Zahra', father_name: 'Zahra Khan', email: 'fatima@gmail.com', phone: '03009876543', cnic: '4220187654321', gender: 'female', dob: '2001-03-22', address: 'Flat 5, Block B, Gulshan', city: 'Karachi', campus: 'Saylani SITE Campus', course_id: null, batch: 'Batch-2026-A', status: 'enrolled', enrollment_date: '2026-01-10', created_at: '2026-01-10T00:00:00Z', updated_at: '2026-01-10T00:00:00Z', country: 'Pakistan', trainer_id: null, courses: { id: '2', name: 'Graphic Design', category: 'Design', duration_months: 3, max_students: 25, status: 'active', created_at: '', description: null } },
  { id: '3', roll_number: '1124', name: 'Bilal Hassan', father_name: 'Hassan Iqbal', email: 'bilal@gmail.com', phone: '03011234567', cnic: '4220145678901', gender: 'male', dob: '1999-11-10', address: 'Street 7, Model Town', city: 'Lahore', campus: 'Saylani Johar Campus', course_id: null, batch: 'Batch-2025-B', status: 'completed', enrollment_date: '2025-07-01', created_at: '2025-07-01T00:00:00Z', updated_at: '2025-07-01T00:00:00Z', country: 'Pakistan', trainer_id: null, courses: { id: '3', name: 'AutoCAD', category: 'Engineering', duration_months: 3, max_students: 20, status: 'active', created_at: '', description: null } },
  { id: '4', roll_number: '1125', name: 'Sohna Khan', father_name: 'Bagan Khan', email: 'sohna@gmail.com', phone: '03063737485', cnic: '5320292472197', gender: 'female', dob: '2002-08-30', address: 'Near Indus Hospital, Sukkur', city: 'Sukkur', campus: 'Saylani TITAN Sukkur Campus', course_id: null, batch: null, status: 'pending', enrollment_date: '2026-06-01', created_at: '2026-06-01T00:00:00Z', updated_at: '2026-06-01T00:00:00Z', country: 'Pakistan', trainer_id: null, courses: { id: '5', name: 'Domestic Electrician', category: 'Technical', duration_months: 3, max_students: 25, status: 'active', created_at: '', description: null } },
  { id: '5', roll_number: '1126', name: 'Zainab Mirza', father_name: 'Mirza Baig', email: 'zainab@gmail.com', phone: '03012345678', cnic: '4220156789012', gender: 'female', dob: '2001-07-04', address: 'F-7/2, Islamabad', city: 'Islamabad', campus: 'Saylani Blue Area Campus', course_id: null, batch: 'Batch-2026-B', status: 'enrolled', enrollment_date: '2026-02-15', created_at: '2026-02-15T00:00:00Z', updated_at: '2026-02-15T00:00:00Z', country: 'Pakistan', trainer_id: null, courses: { id: '6', name: 'AI & Machine Learning', category: 'Technology', duration_months: 6, max_students: 20, status: 'active', created_at: '', description: null } },
];

export const mockTrainers = [
  { id: '1', name: 'Usman Ghani', email: 'usman@saylani.org', phone: '03001112222', cnic: '4220111122221', specialization: 'Web Development', city: 'Karachi', campus: 'Saylani SITE Campus', status: 'active', avatar_url: null, joined_at: '2024-01-01', created_at: '2024-01-01T00:00:00Z' },
  { id: '2', name: 'Sara Ahmed', email: 'sara@saylani.org', phone: '03003334444', cnic: '4220133344441', specialization: 'Graphic Design', city: 'Karachi', campus: 'Saylani SITE Campus', status: 'active', avatar_url: null, joined_at: '2024-03-01', created_at: '2024-03-01T00:00:00Z' },
  { id: '3', name: 'Kamran Malik', email: 'kamran@saylani.org', phone: '03005556666', cnic: '4220155566661', specialization: 'Data Science & AI', city: 'Lahore', campus: 'Saylani Johar Campus', status: 'active', avatar_url: null, joined_at: '2024-06-01', created_at: '2024-06-01T00:00:00Z' },
  { id: '4', name: 'Nadia Hussain', email: 'nadia@saylani.org', phone: '03007778888', cnic: '4220177788881', specialization: 'Digital Marketing', city: 'Islamabad', campus: 'Saylani Blue Area Campus', status: 'inactive', avatar_url: null, joined_at: '2024-02-01', created_at: '2024-02-01T00:00:00Z' },
];

export const mockCourses = [
  { id: '1', name: 'Web & Mobile App Development', description: 'Full-stack development', category: 'Technology', duration_months: 6, max_students: 35, status: 'active', created_at: '2024-01-01T00:00:00Z' },
  { id: '2', name: 'Graphic Design', description: 'Adobe Suite mastery', category: 'Design', duration_months: 3, max_students: 25, status: 'active', created_at: '2024-01-01T00:00:00Z' },
  { id: '3', name: 'AutoCAD', description: 'Technical drawing', category: 'Engineering', duration_months: 3, max_students: 20, status: 'active', created_at: '2024-01-01T00:00:00Z' },
  { id: '4', name: 'Digital Marketing', description: 'SEO and social media', category: 'Marketing', duration_months: 3, max_students: 30, status: 'active', created_at: '2024-01-01T00:00:00Z' },
  { id: '5', name: 'Domestic Electrician', description: 'Electrical skills', category: 'Technical', duration_months: 3, max_students: 25, status: 'active', created_at: '2024-01-01T00:00:00Z' },
  { id: '6', name: 'AI & Machine Learning', description: 'Python AI/ML', category: 'Technology', duration_months: 6, max_students: 20, status: 'active', created_at: '2024-01-01T00:00:00Z' },
];

export const mockRegistrations = [
  { id: '1', applicant_name: 'Sohna Khan', father_name: 'Bagan Khan', email: null, phone: '03063737485', cnic: '5320292472197', gender: 'female', city: 'Sukkur', country: 'Pakistan', campus: 'Saylani TITAN Sukkur Campus', course_id: '5', status: 'pending', payment_status: 'not_generated', submitted_at: '2026-06-01T00:00:00Z', created_at: '2026-06-01T00:00:00Z', courses: { id: '5', name: 'Domestic Electrician', category: 'Technical', duration_months: 3, max_students: 25, status: 'active', created_at: '', description: null } },
  { id: '2', applicant_name: 'Ali Raza', father_name: 'Raza Ahmed', email: 'ali@gmail.com', phone: '03001234567', cnic: '4220112345671', gender: 'male', city: 'Karachi', country: 'Pakistan', campus: 'Saylani SITE Campus', course_id: '1', status: 'approved', payment_status: 'paid', submitted_at: '2026-05-15T00:00:00Z', created_at: '2026-05-15T00:00:00Z', courses: { id: '1', name: 'Web & Mobile App Development', category: 'Technology', duration_months: 6, max_students: 35, status: 'active', created_at: '', description: null } },
];

export const mockAttendanceRequests = [
  { id: '1', student_id: '1', roll_number: '1122', student_name: 'Ahmed Ali', course_id: '1', date: '2026-06-25', reason: 'Medical emergency - fever', status: 'pending', created_at: '2026-06-25T00:00:00Z', courses: { id: '1', name: 'Web & Mobile App Development', category: 'Technology', duration_months: 6, max_students: 35, status: 'active', created_at: '', description: null } },
  { id: '2', student_id: '2', roll_number: '1123', student_name: 'Fatima Zahra', course_id: '2', date: '2026-06-24', reason: 'Family function', status: 'approved', created_at: '2026-06-24T00:00:00Z', courses: { id: '2', name: 'Graphic Design', category: 'Design', duration_months: 3, max_students: 25, status: 'active', created_at: '', description: null } },
  { id: '3', student_id: '3', roll_number: '1124', student_name: 'Bilal Hassan', course_id: '3', date: '2026-06-23', reason: 'Power outage', status: 'rejected', created_at: '2026-06-23T00:00:00Z', courses: { id: '3', name: 'AutoCAD', category: 'Engineering', duration_months: 3, max_students: 20, status: 'active', created_at: '', description: null } },
];

export const weeklyAttendanceData = [
  { day: 'Mon', present: 142, absent: 18, late: 5 },
  { day: 'Tue', present: 155, absent: 12, late: 8 },
  { day: 'Wed', present: 148, absent: 20, late: 7 },
  { day: 'Thu', present: 160, absent: 8, late: 7 },
  { day: 'Fri', present: 138, absent: 25, late: 12 },
  { day: 'Sat', present: 120, absent: 10, late: 5 },
];

export const courseDistributionData = [
  { name: 'Web Dev', value: 35, color: '#2563eb' },
  { name: 'Design', value: 22, color: '#16a34a' },
  { name: 'AI/ML', value: 18, color: '#dc2626' },
  { name: 'AutoCAD', value: 15, color: '#f59e0b' },
  { name: 'Marketing', value: 10, color: '#7c3aed' },
];

export const monthlyEnrollmentData = [
  { month: 'Jan', enrollments: 45, completions: 12 },
  { month: 'Feb', enrollments: 52, completions: 18 },
  { month: 'Mar', enrollments: 48, completions: 22 },
  { month: 'Apr', enrollments: 65, completions: 30 },
  { month: 'May', enrollments: 70, completions: 25 },
  { month: 'Jun', enrollments: 58, completions: 35 },
];
