require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Department = require('./models/Department');
const User = require('./models/User');
const { defaultDepartments } = require('./config/ensureDefaults');

const seed = async () => {
  await connectDB();

  await Department.deleteMany({});
  await Department.insertMany(defaultDepartments);

  const hashedPassword = await bcrypt.hash('password123', 10);
  await User.updateOne(
    { username: 'hradmin' },
    {
      username: 'hradmin',
      password: hashedPassword,
      role: 'Human Resource',
    },
    { upsert: true }
  );

  console.log('EPMS seed completed.');
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
