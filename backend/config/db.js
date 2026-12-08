const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/freelancehub', {
      serverSelectionTimeoutMS: 30000,
      family: 4,
    });
    console.log(`[MongoDB Connected]: Host -> ${conn.connection.host}, Database -> ${conn.connection.name}`);
  } catch (error) {
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    // Meaningful database error logging as requested in prompt
    console.error('Please ensure MongoDB is running locally or provide a valid MONGO_URI in backend/.env');
    process.exit(1);
  }
};

module.exports = connectDB;
