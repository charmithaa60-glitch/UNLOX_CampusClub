require('dotenv').config();

async function listModels() {
    const key = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    
    try {
        console.log("Listing available models...");
        const response = await fetch(url);
        const data = await response.json();
        
        if (response.ok) {
            console.log("Available models:");
            data.models.forEach(m => console.log(`- ${m.name}`));
        } else {
            console.log("❌ Failed to list models:", data.error.message);
        }
    } catch (e) {
        console.error("Error:", e.message);
    }
}

listModels();
