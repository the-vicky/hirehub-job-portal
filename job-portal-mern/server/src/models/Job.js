import mongoose from 'mongoose';
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true }, company: { type: String, required: true },
  location: { type: String, required: true }, type: { type: String, enum: ['Full-time','Part-time','Contract','Internship','Remote'], default: 'Full-time' },
  salary: { type: String, default: 'Not disclosed' }, description: { type: String, required: true },
  requirements: [{ type: String }], skills: [{ type: String }], employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  featured: { type: Boolean, default: false }, status: { type: String, enum: ['open','closed'], default: 'open' }
}, { timestamps: true });
jobSchema.index({ title: 'text', company: 'text', description: 'text', location: 'text' });
export default mongoose.model('Job', jobSchema);
