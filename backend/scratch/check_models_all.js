const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function checkModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // We can't list models with the SDK directly without a model instance sometimes
        // Let's try the most basic ones
        const models = ["gemini-pro", "gemini-1.0-pro", "gemini-1.5-flash", "gemini-1.5-pro"];
        
        for (const m of models) {
            try {
                console.log(`Testing ${m}...`);
                const model = genAI.getGenerativeModel({ model: m });
                const result = await model.generateContent("hi");
                console.log(`✅ ${m} works:`, (await result.response).text().substring(0, 20));
            } catch (e) {
                console.log(`❌ ${m} failed:`, e.message);
            }
        }
    } catch (error) {
        console.error("Fatal Error:", error.message);
    }
}

checkModels();
