const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // The SDK doesn't have a direct listModels, we might need to use fetch or a different approach
        // but let's try a different known model name first, or check the error message again.
        console.log("Checking API key availability...");
        if (!process.env.GEMINI_API_KEY) {
            console.error("No API key found in .env");
            return;
        }
        
        // Try gemini-1.0-pro
        console.log("Testing gemini-1.0-pro...");
        const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });
        const result = await model.generateContent("test");
        console.log("Success:", (await result.response).text());
    } catch (error) {
        console.error("Error:", error.message);
    }
}

listModels();
