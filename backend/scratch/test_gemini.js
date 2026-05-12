const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

async function testKey() {
  const key = process.env.GEMINI_API_KEY;
  console.log("Testing Key:", key);
  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent("Hi");
    console.log("Success! Response:", result.response.text());
  } catch (error) {
    console.error("Test Failed!");
    console.error("Error Message:", error.message);
    if (error.errorDetails) {
      console.error("Error Details:", JSON.stringify(error.errorDetails, null, 2));
    }
  }
}

testKey();
