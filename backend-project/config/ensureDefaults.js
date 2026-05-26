const bcrypt = require('bcryptjs');
const Department = require('../models/Department');
const User = require('../models/User');

const defaultDepartments = [
  {
    departmentCode: 'CW',
    departmentName: 'Carwash',
    grossSalary: 300000,
    totalDeduction: 20000,
  },
  {
    departmentCode: 'ST',
    departmentName: 'Stock',
    grossSalary: 200000,
    totalDeduction: 5000,
  },
  {
    departmentCode: 'MC',
    departmentName: 'Mechanic',
    grossSalary: 450000,
    totalDeduction: 40000,
  },
  {
    departmentCode: 'ADMS',
    departmentName: 'Administration Staff',
    grossSalary: 600000,
    totalDeduction: 70000,
  },
];

const ensureDefaults = async () => {
  await Promise.all(
    defaultDepartments.map((department) =>
      Department.updateOne(
        { departmentCode: department.departmentCode },
        { $setOnInsert: department },
        { upsert: true }
      )
    )
  );

  const adminExists = await User.findOne({ username: 'hradmin' });
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    await User.create({
      username: 'hradmin',
      password: hashedPassword,
      role: 'Human Resource',
    });
  }
};

module.exports = { ensureDefaults, defaultDepartments };
