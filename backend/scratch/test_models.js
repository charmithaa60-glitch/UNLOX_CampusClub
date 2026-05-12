const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function listModels() {
  const key = process.env.GEMINI_API_KEY;
  try {
    const genAI = new GoogleGenerativeAI(key);
    // There isn't a direct listModels in the simple SDK, but we can try common ones
    const models = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro"];
    for (const modelName of models) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hi");
        console.log(`Model ${modelName} works!`);
        return modelName;
      } catch (e) {
        console.log(`Model ${modelName} failed: ${e.message}`);
      }
    }
  } catch (error) {
    console.error("Listing Failed!", error);
  }
}

listModels();
