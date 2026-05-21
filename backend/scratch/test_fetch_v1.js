require('dotenv').config();

async function testFetchV1() {
    const key = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${key}`;
    
    try {
        console.log("Testing v1 endpoint with fetch...");
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "hi" }] }]
            })
        });
        
        const data = await response.json();
        if (response.ok) {
            console.log("✅ v1 success:", data.candidates[0].content.parts[0].text);
        } else {
            console.log("❌ v1 failed:", data.error.message);
        }
    } catch (e) {
        console.error("Fetch Error:", e.message);
    }
}

testFetchV1();
