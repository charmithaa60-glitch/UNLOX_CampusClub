const aiService = require('../services/aiService');

/**
 * AI Chat Orchestrator
 * Handles role-based context injection and Gemini API interaction.
 */
exports.handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    const user = req.user; // From protect middleware
    
    console.log(`[Chat Controller] Incoming message from user ${user?.email}: "${message}"`);

    if (!message) {
      return res.status(400).json({ error: 'Message payload is empty' });
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY not configured.');
      return res.status(500).json({ error: 'AI Brain not initialized. Please configure API key.' });
    }

    const reply = await aiService.getAIResponse(user._id, user.role, message);

    return res.json({ reply });

  } catch (err) {
    console.error('Fatal Chat Error:', err);
    return res.status(500).json({ 
      error: 'Neural Link Failure',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};
