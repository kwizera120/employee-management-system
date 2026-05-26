const mongoose = require('mongoose');
require('dotenv').config();

const resetDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/EPMS';
    
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected successfully.');

    const dbName = mongoose.connection.name;
    console.log(`Cleaning database: ${dbName}...`);

    // Get all collections
    const collections = await mongoose.connection.db.collections();

    for (let collection of collections) {
      console.log(`Dropping collection: ${collection.collectionName}`);
      await collection.drop();
    }

    console.log('---');
    console.log('Success: Database has been cleared.');
    console.log('You can now restart your backend and register a new user for a fresh feed.');
    
    process.exit(0);
  } catch (error) {
    console.error('Error resetting database:', error.message);
    process.exit(1);
  }
};

resetDatabase();
