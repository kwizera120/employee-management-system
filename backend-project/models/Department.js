const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    departmentCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    departmentName: {
      type: String,
      required: true,
      trim: true,
    },
    grossSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    totalDeduction: {
      type: Number,
      required: true,
      min: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
