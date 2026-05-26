const express = require('express');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const Salary = require('../models/Salary');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/summary', async (req, res) => {
  const [departmentCount, employeeCount, salaryCount, totalNetSalary] = await Promise.all([
    Department.countDocuments({ createdBy: req.user.userId }),
    Employee.countDocuments({ createdBy: req.user.userId }),
    Salary.countDocuments({ createdBy: req.user.userId }),
    Salary.aggregate([
      {
        $match: { createdBy: new (require('mongoose').Types.ObjectId)(req.user.userId) },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$netSalary' },
        },
      },
    ]),
  ]);

  res.json({
    departmentCount,
    employeeCount,
    salaryCount,
    totalNetSalary: totalNetSalary[0]?.total || 0,
  });
});

router.get('/monthly-payroll', async (req, res) => {
  const filter = { createdBy: req.user.userId };
  if (req.query.month) {
    const [year, month] = req.query.month.split('-');
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);
    filter.paymentDate = { $gte: startDate, $lte: endDate };
  }

  const payroll = await Salary.find(filter)
    .populate({
      path: 'employee',
      populate: {
        path: 'department',
      },
    })
    .populate('department')
    .sort({ paymentDate: -1, createdAt: -1 });

  const report = payroll.map((entry) => ({
    id: entry._id,
    paymentDate: entry.paymentDate,
    firstName: entry.employee?.firstName,
    lastName: entry.employee?.lastName,
    position: entry.employee?.position,
    department: entry.department?.departmentName || entry.employee?.department?.departmentName,
    netSalary: entry.netSalary,
  }));

  res.json(report);
});

module.exports = router;
