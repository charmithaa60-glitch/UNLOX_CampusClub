const Notification = require('../models/Notification');
const Student = require('../models/Student');

/**
 * Sends a notification to all students matching the given semester and department.
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.message
 * @param {string} options.type  - 'assignment' | 'announcement' | 'event' | 'schedule'
 * @param {mongoose.Types.ObjectId} options.related_id
 * @param {string} options.related_model - e.g. 'Assignment'
 * @param {number|null} options.target_semester - null means all
 * @param {string|null} options.target_department - null means all
 */
const sendNotificationsToStudents = async ({
  title,
  message,
  type,
  related_id,
  related_model,
  target_semester,
  target_department,
}) => {
  try {
    const query = {};
    if (target_semester) query.semester = target_semester;
    if (target_department) query.department = target_department;

    const students = await Student.find(query).select('user');
    if (!students.length) return;

    const notifications = students.map((s) => ({
      recipient: s.user,
      title,
      message,
      type,
      related_id,
      related_model,
    }));

    await Notification.insertMany(notifications);
    console.log(`[Notifications] Sent ${notifications.length} notifications (type: ${type})`);
  } catch (err) {
    console.error('[Notifications] Failed to send:', err.message);
  }
};

module.exports = { sendNotificationsToStudents };
