import crypto from "node:crypto";
import config from "../config/config.js";

export const hashOTP = (otp) => {
  return crypto
    .createHmac("sha256", config.OTP_HMAC_SECRET)
    .update(otp)
    .digest("hex");
};

export const verifyOTPHash = (otp, storedHash) => {
  const calculatedHash = Buffer.from(hashOTP(otp), "hex");
  const originalHash = Buffer.from(storedHash, "hex");

  if (calculatedHash.length !== originalHash.length) {
    return false;
  }

  return crypto.timingSafeEqual(calculatedHash, originalHash);
};
