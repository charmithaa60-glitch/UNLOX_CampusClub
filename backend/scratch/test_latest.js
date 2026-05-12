const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function testLatest() {
  const key = process.env.GEMINI_API_KEY;
  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent("Hi");
    console.log("Success! Response:", result.response.text());
  } catch (error) {
    console.error("Test Failed!", error.message);
  }
}

testLatest();
