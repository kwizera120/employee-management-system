const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      required: true,
      index: true,
    },
    otp: {
      type: String, // hashed OTP
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: '0' }, // auto-delete after expiry
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Otp', otpSchema);
