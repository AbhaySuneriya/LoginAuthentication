import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  email: {
    type: String,
    required: true, // fixed typo "reqired"
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  resetPasswordToken: {
    type: String, // fixed: was just "true"
  },
  resetPasswordExpireAt: {
    type: Date,
  },
  verificationToken: {
    type: String,
  },
  verificationTokenExpireAt: {
    type: Date,
  },
}, {
  timestamps: true, // fixed typo "timestaps"
});

export const User = mongoose.model("User", userSchema);
