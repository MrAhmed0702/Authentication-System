
import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    purpose: {
      type: String,
      enum: ["email-verification", "password-reset"],
      required: true,
    },

    otpHash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    attempts: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

// One OTP challenge per email and purpose.
otpSchema.index(
  { email: 1, purpose: 1 },
  { unique: true },
);

// Automatically remove expired OTP documents.
otpSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 },
);

const OTP = mongoose.model("OTP", otpSchema);

export default OTP;
