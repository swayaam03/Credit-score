const mongoose = require('mongoose');
const env = require('./env');

const globalCache = globalThis.__creditboostMongoose || { conn: null, promise: null };
globalThis.__creditboostMongoose = globalCache;

async function connectDatabase() {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  if (!globalCache.promise) {
    mongoose.set('strictQuery', true);
    globalCache.promise = mongoose
      .connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 10,
      })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      })
      .catch((error) => {
        globalCache.promise = null;
        console.error('MongoDB connection error:', error.message);
        throw error;
      });
  }

  globalCache.conn = await globalCache.promise;
  return globalCache.conn;
}

module.exports = connectDatabase;
