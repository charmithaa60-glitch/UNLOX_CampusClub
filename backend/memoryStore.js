// In-memory data store — used when Supabase is not configured
const { v4: uuidv4 } = require('uuid');

const store = {
  profiles: [
    {
      id: '1',
      name: 'Alex Johnson',
      department: 'Computer Science',
      semester: '6th Semester',
      email: 'alex.johnson@campus.edu',
    },
  ],

  schedules: [
    { id: uuidv4(), subject: 'Data Structures', day: 'Monday', time_start: '09:00', time_end: '10:30', location: 'Room 301', professor: 'Dr. Smith', color: '#6366F1' },
    { id: uuidv4(), subject: 'Operating Systems', day: 'Monday', time_start: '11:00', time_end: '12:30', location: 'Room 204', professor: 'Prof. Lee', color: '#EC4899' },
    { id: uuidv4(), subject: 'Linear Algebra', day: 'Tuesday', time_start: '10:00', time_end: '11:30', location: 'Room 105', professor: 'Dr. Patel', color: '#F59E0B' },
    { id: uuidv4(), subject: 'Web Development', day: 'Wednesday', time_start: '14:00', time_end: '15:30', location: 'Lab 2', professor: 'Prof. Garcia', color: '#10B981' },
    { id: uuidv4(), subject: 'Database Systems', day: 'Thursday', time_start: '09:00', time_end: '10:30', location: 'Room 302', professor: 'Dr. Kim', color: '#3B82F6' },
    { id: uuidv4(), subject: 'Software Engineering', day: 'Friday', time_start: '11:00', time_end: '12:30', location: 'Room 401', professor: 'Prof. Brown', color: '#8B5CF6' },
  ],

  assignments: [
    { id: uuidv4(), course: 'Data Structures', title: 'Binary Tree Implementation', due_date: '2026-03-20', priority: 'High', status: 'Pending' },
    { id: uuidv4(), course: 'Web Development', title: 'React Dashboard Project', due_date: '2026-03-22', priority: 'High', status: 'Pending' },
    { id: uuidv4(), course: 'Operating Systems', title: 'Process Scheduling Report', due_date: '2026-03-25', priority: 'Medium', status: 'Pending' },
    { id: uuidv4(), course: 'Linear Algebra', title: 'Matrix Operations Worksheet', due_date: '2026-03-18', priority: 'Low', status: 'Completed' },
    { id: uuidv4(), course: 'Database Systems', title: 'ER Diagram Design', due_date: '2026-03-28', priority: 'Medium', status: 'Pending' },
  ],

  events: [
    { id: uuidv4(), name: 'Tech Fest 2026', date: '2026-03-25', time: '10:00 AM', location: 'Main Auditorium', description: 'Annual technology festival with workshops, hackathons, and project showcases.' },
    { id: uuidv4(), name: 'Career Fair', date: '2026-03-28', time: '09:00 AM', location: 'Convention Center', description: 'Connect with top companies and explore internship and job opportunities.' },
    { id: uuidv4(), name: 'AI Workshop', date: '2026-04-02', time: '02:00 PM', location: 'Lab 3', description: 'Hands-on session covering machine learning basics and neural networks.' },
    { id: uuidv4(), name: 'Sports Day', date: '2026-04-05', time: '08:00 AM', location: 'Sports Complex', description: 'Annual inter-department sports competition.' },
  ],
};

function genId() {
  return uuidv4();
}

module.exports = { store, genId };
