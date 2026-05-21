const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function testGemini() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        console.log("Testing with gemini-1.5-flash...");
        const result = await model.generateContent("Say 'hello world'");
        const response = await result.response;
        console.log("Success:", response.text());
    } catch (error) {
        console.error("Gemini 1.5 Flash Error:", error.message);
        
        try {
            console.log("\nTesting with gemini-pro (fallback)...");
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const result = await model.generateContent("Say 'hello world'");
            const response = await result.response;
            console.log("Success (gemini-pro):", response.text());
        } catch (err2) {
            console.error("Gemini Pro Error:", err2.message);
        }
    }
}

testGemini();
