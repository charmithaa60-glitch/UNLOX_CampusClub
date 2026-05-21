const { GoogleGenerativeAI } = require("@google/generative-ai");
const Student = require("../models/Student");
const Assignment = require("../models/Assignment");
const Attendance = require("../models/Attendance");
const Schedule = require("../models/Schedule");
const Announcement = require("../models/Announcement");
const Event = require("../models/Event");
const AIChatHistory = require("../models/AIChatHistory");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * AI Service to handle context building and Gemini API interaction
 */
const getAIResponse = async (userId, userRole, message) => {
  console.log(`[AI Service] Starting response for user: ${userId}, role: ${userRole}`);
  try {
    console.log("[AI Service] Initializing Gemini Flash Latest model...");
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

    // 1. Fetch User Context (Profile)
    let profileContext = `User Role: ${userRole}\n`;
    let studentData = null;
    
    if (userRole === 'student') {
      try {
        studentData = await Student.findOne({ user: userId });
        if (studentData) {
          profileContext += `Department: ${studentData.department}, Semester: ${studentData.semester}, Section: ${studentData.section}\n`;
        } else {
          console.warn(`[AI Service] No student profile found for user ${userId}`);
        }
      } catch (err) {
        console.error(`[AI Service] Error fetching student profile:`, err);
      }
    }

    // 2. Fetch Relevant Dynamic Data based on keywords
    let dynamicData = "";
    const query = (message || "").toLowerCase();

    try {
      if (query.includes("assignment") || query.includes("deadline") || query.includes("due")) {
        const filter = userRole === 'student' 
          ? { target_semester: studentData?.semester || 0, target_department: studentData?.department || "", status: 'Active' }
          : { lecturer: userId };
        const assignments = await Assignment.find(filter).sort({ due_date: 1 }).limit(5);
        dynamicData += "\n--- Assignments ---\n" + (assignments.length > 0 
          ? assignments.map(a => `- ${a.title} (Subject: ${a.subject}, Due: ${a.due_date ? a.due_date.toDateString() : 'N/A'})`).join("\n")
          : "No active assignments found.");
      }

      if (query.includes("attendance") || query.includes("present") || query.includes("absent")) {
        if (userRole === 'student' && studentData) {
          const attendance = await Attendance.find({ 
            target_semester: studentData.semester, 
            target_department: studentData.department,
            "records.student": userId 
          }).sort({ date: -1 }).limit(10);
          
          let presentCount = 0;
          let totalCount = attendance.length;
          attendance.forEach(a => {
            const record = a.records.find(r => r.student.toString() === userId.toString());
            if (record && record.status === 'Present') presentCount++;
          });
          
          const percentage = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(2) : "N/A";
          dynamicData += `\n--- Attendance ---\nRecent classes: ${totalCount}, Attended: ${presentCount}, Percentage (last 10 classes): ${percentage}%\n`;
        } else {
          const attendanceRisk = await Attendance.find({ lecturer: userId }).sort({ date: -1 }).limit(5);
          dynamicData += `\n--- Attendance (Teacher View) ---\nRecent logs found for ${attendanceRisk.length} sessions. Check dashboard for high-risk students.`;
        }
      }

      if (query.includes("schedule") || query.includes("class") || query.includes("timetable")) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const today = days[new Date().getDay()];
        const filter = userRole === 'student'
          ? { target_semester: studentData?.semester || 0, target_department: studentData?.department || "", day: today }
          : { lecturer: userId, day: today };
        
        const schedules = await Schedule.find(filter).sort({ start_time: 1 });
        dynamicData += `\n--- Schedule for Today (${today}) ---\n` + (schedules.length > 0
          ? schedules.map(s => `- ${s.start_time} - ${s.end_time}: ${s.subject} (${s.type}) in ${s.room}`).join("\n")
          : "No classes scheduled for today.");
      }

      if (query.includes("announcement") || query.includes("news") || query.includes("update")) {
        const announcements = await Announcement.find({}).sort({ createdAt: -1 }).limit(3);
        dynamicData += "\n--- Recent Announcements ---\n" + (announcements.length > 0 
          ? announcements.map(a => `- ${a.title}: ${a.content ? a.content.substring(0, 50) : ""}...`).join("\n")
          : "No recent announcements.");
      }

      if (query.includes("event") || query.includes("upcoming") || query.includes("club")) {
        const events = await Event.find({ date: { $gte: new Date() } }).sort({ date: 1 }).limit(3);
        dynamicData += "\n--- Upcoming Events ---\n" + (events.length > 0
          ? events.map(e => `- ${e.title} (${e.date ? e.date.toDateString() : 'TBD'})`).join("\n")
          : "No upcoming events found.");
      }
    } catch (dataErr) {
      console.error("[AI Service] Context data fetch error:", dataErr);
    }

    // 3. Conversational Memory
    let history = await AIChatHistory.findOne({ userId });
    if (!history) {
      history = new AIChatHistory({ userId, role: userRole, messages: [] });
    }
    
    // Get messages, ensuring we start with a 'user' role for Gemini
    let rawMessages = (history.messages || []).slice(-6);
    // Find the first index that is 'user'
    const firstUserIndex = rawMessages.findIndex(m => m.role === 'user');
    if (firstUserIndex !== -1) {
      rawMessages = rawMessages.slice(firstUserIndex);
    } else {
      rawMessages = []; // No user messages found, start fresh
    }

    const recentMessages = rawMessages.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    // 4. Build System Prompt
    const systemPrompt = `
You are the "UNLOX CampusClub" AI Assistant.
Instructions:
- Be VERY CONCISE. Use maximum 2-3 short sentences unless specifically asked for details.
- DO NOT use Markdown formatting (like ** or #). Use plain text only.
- Your name is ${userRole === 'lecturer' ? 'Commander AI' : 'StudentBuddy'}.
- Role: ${userRole}.
- Use the provided context to answer.
Context: ${profileContext}
Data: ${dynamicData}
`;

    // 5. Call Gemini API
    console.log("[AI Service] Sending request to Gemini...");
    let result;
    try {
      const chat = model.startChat({
        history: recentMessages,
      });
      result = await chat.sendMessage(systemPrompt + "\n\nUser Query: " + message);
    } catch (modelError) {
      console.warn(`[AI Service] primary model failed, trying fallback: ${modelError.message}`);
      const fallbackModel = genAI.getGenerativeModel({ model: "gemini-pro" });
      const chat = fallbackModel.startChat({
        history: recentMessages,
      });
      result = await chat.sendMessage(systemPrompt + "\n\nUser Query: " + message);
    }
    const responseText = result.response.text();

    // 6. Save History
    history.messages.push({ role: 'user', content: message });
    history.messages.push({ role: 'model', content: responseText });
    history.lastInteraction = new Date();
    await history.save();

    return responseText;

  } catch (error) {
    console.error("Critical AI Service Error:", error);
    throw error;
  }
};

module.exports = { getAIResponse };
