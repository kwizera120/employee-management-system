const express = require('express');
const Department = require('../models/Department');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const departments = await Department.find({ createdBy: req.user.userId }).sort({ createdAt: -1 });
    return res.json(departments);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch departments.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { departmentCode } = req.body;

    if (!departmentCode) {
      return res.status(400).json({ message: 'Department code is required.' });
    }

    const existingDept = await Department.findOne({ 
      departmentCode: departmentCode.trim().toUpperCase(),
      createdBy: req.user.userId 
    });
    if (existingDept) {
      return res.status(409).json({ message: `Department code ${departmentCode} is already in use.` });
    }

    const grossSalary = Number(req.body.grossSalary);
    const totalDeduction = Number(req.body.totalDeduction);

    if (totalDeduction > grossSalary) {
      return res.status(400).json({ message: 'Total deduction must not be greater than gross salary.' });
    }

    const department = await Department.create({
      departmentCode: req.body.departmentCode,
      departmentName: req.body.departmentName,
      grossSalary,
      totalDeduction,
      createdBy: req.user.userId,
    });

    res.status(201).json(department);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create department.' });
  }
});

module.exports = router;
