import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['candidate', 'employer'], required: true },
  headline: { type: String, default: '' }, bio: { type: String, default: '' },
  skills: [{ type: String }], company: { type: String, default: '' }
}, { timestamps: true });
export default mongoose.model('User', userSchema);
