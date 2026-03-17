require('dotenv').config();

exports.handleChat = async (req, res) => {
  try {
    const { message, role, userId } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/campus-chat';

    try {
      // Forward the request to the n8n webhook
      // We wrap this in a try/catch so if n8n isn't running it returns a mock fallback.
      const response = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          role,
          userId,
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error(`n8n responded with status: ${response.status}`);
      }

      // n8n should respond with { reply: "the string" }
      const data = await response.json();
      
      // Allow n8n to send back { reply: "..." } or { text: "..." } or { message: "..." }
      const replyText = data.reply || data.text || data.message || data.output || JSON.stringify(data);

      return res.json({ reply: replyText });

    } catch (fetchError) {
      console.warn('⚠️ n8n webhook unreachable. Falling back to mock response.', fetchError.message);
      
      // Mock Fallback logic if n8n is not running locally.
      let mockReply = '';
      const lowercaseMsg = message.toLowerCase();
      
      if (role === 'teacher') {
        if (lowercaseMsg.includes('assignment')) {
          mockReply = "Here is an overview of the recent assignment submissions: Most students have completed the Data Structures project. 3 students are pending.";
        } else if (lowercaseMsg.includes('student')) {
          mockReply = "Alex Johnson is currently maintaining an A grade in your courses.";
        } else {
          mockReply = "(Mock CampusBuddy fallback): I am an AI assistant for faculty. Please deploy the n8n workflow to activate live data fetching! To answer your query conceptually, I can help you analyze trends or manage scheduling.";
        }
      } else {
        if (lowercaseMsg.includes('assignment')) {
          mockReply = "You have 2 pending assignments due soon: 'Binary Tree Implementation' and 'React Dashboard Project'.";
        } else if (lowercaseMsg.includes('class') || lowercaseMsg.includes('schedule')) {
          mockReply = "Your next class is Data Structures on Monday at 09:00 AM in Room 301.";
        } else if (lowercaseMsg.includes('event')) {
          mockReply = "Tech Fest 2026 is coming up on March 25th in the Main Auditorium!";
        } else {
          mockReply = "(Mock StudentBuddy fallback): I am an AI assistant for students. Please deploy the n8n workflow to activate real RAG responses! I typically pull from your schedule, events, and assignments.";
        }
      }

      return res.json({ reply: mockReply });
    }
  } catch (err) {
    console.error('Chat error:', err);
    return res.status(500).json({ error: 'Internal server error while processing chat' });
  }
};
