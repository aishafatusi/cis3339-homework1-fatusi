const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

/**
 * Connects to MongoDB and makes sure every collection and index exists.
 * Works against an empty or nonexistent database - MongoDB creates the
 * database on first write, and createCollection/syncIndexes build the rest.
 */
async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined. Check the .env file in the project root.');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

  for (const model of [Student, Course, Enrollment]) {
    await model.createCollection();
    await model.syncIndexes();
  }

  console.log(`Connected to MongoDB: ${mongoose.connection.name}`);
}

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('MongoDB reconnected');
});

module.exports = { connectDatabase };