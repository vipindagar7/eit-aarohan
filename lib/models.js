import mongoose from 'mongoose';

// ── User ──────────────────────────────────────────────────────────────────────
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    fatherName: { type: String, required: true },
    fatherContact: { type: String, required: true },
    contact: { type: String, required: true, unique: true },
    altContact: { type: String },
    program: {
      type: String,
      required: true,
      enum: ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'BBA', 'MBA'],
    },
    stream: {
      type: String,
      required: true,
      enum: ['Humanities', 'Commerce', 'Science', 'Others'], // ✅ fixed typo
    },
    permanentAddress: { type: String, required: true },       // ✅ fixed typo + camelCase
    schoolName: { type: String, required: true },
    twelfthPercentage: { type: Number, required: true, min: 0, max: 100 },
    entranceTest: { type: String, required: true },
  },
  { timestamps: true }  // ✅ adds createdAt + updatedAt automatically
);

// ── OTP ───────────────────────────────────────────────────────────────────────
const otpSchema = new mongoose.Schema(
  {
    contact: {
      type: String,
      required: true,
      index: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, 
    },
  },
  { timestamps: true }
);

export const Aarohan = mongoose.models.Aarohan || mongoose.model('Aarohan', UserSchema);
export const OTP = mongoose.models.OTP || mongoose.model('OTP', otpSchema);