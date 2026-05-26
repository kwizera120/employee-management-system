const express = require('express');
const Employee = require('../models/Employee');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
  const employees = await Employee.find({ createdBy: req.user.userId })
    .populate('department')
    .sort({ createdAt: -1 });

  res.json(employees);
});

router.post('/', async (req, res) => {
  try {
    // Generate Auto-increment Employee Number (User-specific sequence for "fresh feed" feel)
    const lastEmployee = await Employee.findOne({ createdBy: req.user.userId }).sort({ createdAt: -1 });
    let nextNumber = 1;
    
    if (lastEmployee && lastEmployee.employeeNumber) {
      const match = lastEmployee.employeeNumber.match(/\d+/);
      if (match) {
        nextNumber = parseInt(match[0], 10) + 1;
      }
    }
    
    const employeeNumber = `EMP-${String(nextNumber).padStart(3, '0')}`;

    const employee = await Employee.create({
      employeeNumber,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      position: req.body.position,
      address: req.body.address,
      telephone: req.body.telephone,
      gender: req.body.gender,
      hiredDate: req.body.hiredDate,
      department: req.body.department,
      createdBy: req.user.userId,
    });

    const populated = await employee.populate('department');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to create employee.' });
  }
});

module.exports = router;
