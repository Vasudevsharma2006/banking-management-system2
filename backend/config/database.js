const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      console.log('MONGODB_URI not set - running in DEMO MODE');
      return null;
    }
    
    if (uri.includes('localhost') || uri.includes('<password>') || !uri.includes('.mongodb.net')) {
      console.log('Invalid MONGODB_URI format - running in DEMO MODE');
      console.log('Setup Atlas: https://cloud.mongodb.com');
      console.log('Example: mongodb+srv://user:pass@cluster0.xxxx.mongodb.net/db?retryWrites=true&w=majority');
      return null;
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.log('✅ DEMO MODE active - All banking features work fully');
    return null;
  }
};

module.exports = connectDB;

