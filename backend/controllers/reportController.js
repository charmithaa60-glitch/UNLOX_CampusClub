const Assignment = require('../models/Assignment');
const Student = require('../models/Student');
const Announcement = require('../models/Announcement');
const Lecturer = require('../models/Lecturer');
const User = require('../models/User');
const { checkConnection } = require('../config/db');

// GET /api/reports/generate
exports.generateReport = async (req, res) => {
  const dbStatus = checkConnection();
  if (!dbStatus.isConnected) {
    return res.status(503).json({ error: 'Database connection is not established.' });
  }

  try {
    const lecturerId = req.user._id;

    // Get Lecturer Profile to know their department
    const lecturerProfile = await Lecturer.findOne({ user: lecturerId });
    const department = lecturerProfile ? lecturerProfile.department : null;

    if (!department) {
      return res.status(400).json({ error: 'Lecturer profile department not found. Please complete your profile.' });
    }

    // 1. Get assignments created by this lecturer
    const assignments = await Assignment.find({ lecturer: lecturerId })
      .sort({ createdAt: -1 });

    // 2. Get students in the lecturer's department
    const students = await Student.find({ department: department })
      .populate('user', 'name email')
      .sort({ semester: 1, section: 1 });

    // 3. Get announcements made by this lecturer
    const announcements = await Announcement.find({ lecturer: lecturerId });

    // Calculate stats
    const totalStudents = students.length;
    const totalAssignments = assignments.length;
    const activeAssignments = assignments.filter(a => a.status === 'Active').length;
    const totalAnnouncements = announcements.length;

    // Compile csv data
    let csvContent = 'UNLOX CampusClub Academic Report\n';
    csvContent += `Generated On,${new Date().toLocaleString()}\n`;
    csvContent += `Lecturer,${req.user.name} (${req.user.email})\n`;
    csvContent += `Department,${department}\n\n`;

    // Section 1: Overview Stats
    csvContent += '--- OVERVIEW METRICS ---\n';
    csvContent += `Metric,Value\n`;
    csvContent += `Total Students in Department,${totalStudents}\n`;
    csvContent += `Total Assignments Created,${totalAssignments}\n`;
    csvContent += `Active Assignments,${activeAssignments}\n`;
    csvContent += `Total Broadcasts/Announcements,${totalAnnouncements}\n\n`;

    // Section 2: Assignments Breakdown
    csvContent += '--- ASSIGNMENTS BREAKDOWN ---\n';
    csvContent += 'Subject,Title,Semester,Due Date,Max Marks,Submissions Count,Status\n';
    assignments.forEach(a => {
      const dueDate = new Date(a.due_date).toLocaleDateString();
      const subsCount = a.submissions ? a.submissions.length : 0;
      // Escape commas in title
      const title = a.title.replace(/"/g, '""');
      const subject = a.subject.replace(/"/g, '""');
      csvContent += `"${subject}","${title}",${a.target_semester},${dueDate},${a.max_marks},${subsCount},${a.status}\n`;
    });
    csvContent += '\n';

    // Section 3: Student Cohort List
    csvContent += '--- STUDENT COHORT LIST ---\n';
    csvContent += 'Student Name,Email,USN,Semester,Section,Batch\n';
    students.forEach(s => {
      const name = s.user ? s.user.name.replace(/"/g, '""') : 'N/A';
      const email = s.user ? s.user.email : 'N/A';
      const usn = s.usn || 'N/A';
      csvContent += `"${name}","${email}","${usn}",${s.semester},"${s.section}","${s.batch || ''}"\n`;
    });

    res.json({
      success: true,
      stats: {
        totalStudents,
        totalAssignments,
        activeAssignments,
        totalAnnouncements
      },
      assignments: assignments.map(a => ({
        id: a._id,
        title: a.title,
        subject: a.subject,
        target_semester: a.target_semester,
        due_date: a.due_date,
        max_marks: a.max_marks,
        submissions_count: a.submissions ? a.submissions.length : 0,
        status: a.status
      })),
      students: students.map(s => ({
        id: s._id,
        name: s.user ? s.user.name : 'Unknown',
        email: s.user ? s.user.email : 'N/A',
        usn: s.usn,
        semester: s.semester,
        section: s.section,
        batch: s.batch
      })),
      csv: csvContent
    });

  } catch (err) {
    console.error('[Reports] Generation error:', err);
    res.status(500).json({ error: err.message });
  }
};
