const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;

  try {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    console.log('⏳ Connecting to MongoDB...');
    
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
    });

    isConnected = !!conn.connections[0].readyState;
    console.log(`\n✅  MongoDB Connected: ${conn.connection.host}`);
    console.log(`📡  Database: ${conn.connection.name}\n`);

  } catch (error) {
    isConnected = false;
    console.error(`\n❌  MongoDB Connection Error: ${error.message}`);
    
    if (error.message.includes('IP address') || error.message.includes('whitelist')) {
      console.error('💡  CRITICAL: Your current IP is not whitelisted in MongoDB Atlas.');
      console.error('👉  Action: Go to Atlas > Network Access and add your current IP.\n');
    } else if (error.message.includes('Authentication failed')) {
      console.error('💡  CRITICAL: Database authentication failed. Check your MONGO_URI username/password.\n');
    }
    
    // In production, we might want to exit, but in dev we keep server alive
    // process.exit(1);
  }
};

// Check connection status
const checkConnection = () => {
  const status = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  return {
    isConnected: status === 1,
    statusText: ['disconnected', 'connected', 'connecting', 'disconnecting'][status]
  };
};

module.exports = { connectDB, checkConnection };
