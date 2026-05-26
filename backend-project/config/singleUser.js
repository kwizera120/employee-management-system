module.exports = {
  // Default single user credentials (override via env vars if needed)
  username: process.env.SINGLE_USER_USERNAME || 'hradmin',
  password: process.env.SINGLE_USER_PASSWORD || 'password123',
  role: process.env.SINGLE_USER_ROLE || 'Human Resource',
};
