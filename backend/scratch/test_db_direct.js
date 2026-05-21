const mongoose = require('mongoose');
require('dotenv').config();

async function testDB() {
    try {
        console.log("Connecting to:", process.env.MONGO_URI.replace(/:([^@]+)@/, ":****@"));
        await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
        console.log("✅ DB Connected");
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log("Collections:", collections.map(c => c.name));
        process.exit(0);
    } catch (e) {
        console.error("❌ DB Error:", e.message);
        process.exit(1);
    }
}

testDB();
