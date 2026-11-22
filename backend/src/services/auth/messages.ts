export const SERVICE_MESSAGES = {
  userAlreadyExists: "User already exists",
  phoneAlreadyExists: "Phone number already registered",
  invalidOtp: "Invalid OTP",
  otpExpired: "OTP expired. Please register again.",
  userNotFound: "User not found",
  invalidCredentials: "Invalid credentials",
  resetLinkInvalid: "Reset link expired or invalid",
  invalidRefreshToken: "Invalid refresh token",
  registrationEmailFailed: "Failed to send verification email. Please try again.",
} as const;

export const createServiceError = (message: string): Error => new Error(message);
