const express = require('express');
const Salary = require('../models/Salary');
const Department = require('../models/Department');
const Employee = require('../models/Employee');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

const populateSalary = (query) =>
  query.populate('employee').populate('department').sort({ createdAt: -1 });

router.get('/', async (req, res) => {
  const salaries = await populateSalary(Salary.find({ createdBy: req.user.userId }));
  res.json(salaries);
});

router.post('/', async (req, res) => {
  try {
    const { employee: employeeId, paymentDate, grossSalary, totalDeduction } = req.body;

    if (!employeeId || !paymentDate) {
      return res.status(400).json({ message: 'Employee and payment date are required.' });
    }

    // Logic: No negative salary
    if (Number(totalDeduction) > Number(grossSalary)) {
      return res.status(400).json({ message: 'Deductions cannot exceed Gross Salary. Net salary must be positive.' });
    }

    // Logic: No future payments
    const selectedDate = new Date(paymentDate);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // Allow until end of today

    if (selectedDate > today) {
      return res.status(400).json({ message: 'Cannot record salary for future dates.' });
    }

    const existingSalary = await Salary.findOne({ 
      employee: employeeId, 
      paymentDate,
      createdBy: req.user.userId 
    });
    if (existingSalary) {
      return res.status(409).json({ message: 'A salary record already exists for this employee on this specific date.' });
    }

    const employee = await Employee.findOne({ _id: employeeId, createdBy: req.user.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found.' });
    }

    const department = await Department.findOne({ 
      _id: req.body.department || employee.department,
      createdBy: req.user.userId
    });
    if (!department) {
      return res.status(404).json({ message: 'Department not found.' });
    }

    const finalGross = Number(req.body.grossSalary ?? department.grossSalary);
    const finalDeduction = Number(req.body.totalDeduction ?? department.totalDeduction);
    const netSalary = finalGross - finalDeduction;

    const salary = await Salary.create({
      employee: employee._id,
      department: department._id,
      grossSalary: finalGross,
      totalDeduction: finalDeduction,
      netSalary,
      paymentDate: req.body.paymentDate,
      createdBy: req.user.userId,
    });

    const populated = await Salary.findById(salary._id).populate('employee').populate('department');
    return res.status(201).json(populated);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to create salary record.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const salary = await Salary.findOne({ _id: req.params.id, createdBy: req.user.userId });
    if (!salary) {
      return res.status(404).json({ message: 'Salary record not found.' });
    }

    if (req.body.employee) {
      salary.employee = req.body.employee;
    }

    if (req.body.department) {
      salary.department = req.body.department;
    }

    if (req.body.paymentDate) {
      salary.paymentDate = req.body.paymentDate;
    }

    const grossSalary = Number(req.body.grossSalary ?? salary.grossSalary);
    const totalDeduction = Number(req.body.totalDeduction ?? salary.totalDeduction);

    salary.grossSalary = grossSalary;
    salary.totalDeduction = totalDeduction;
    salary.netSalary = grossSalary - totalDeduction;

    await salary.save();
    const populated = await Salary.findById(salary._id).populate('employee').populate('department');
    return res.json(populated);
  } catch (error) {
    return res.status(400).json({ message: error.message || 'Failed to update salary record.' });
  }
});

router.delete('/:id', async (req, res) => {
  const deleted = await Salary.findOneAndDelete({ _id: req.params.id, createdBy: req.user.userId });
  if (!deleted) {
    return res.status(404).json({ message: 'Salary record not found.' });
  }

  return res.json({ message: 'Salary record deleted.' });
});

module.exports = router;
