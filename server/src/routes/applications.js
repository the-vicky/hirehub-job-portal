import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { protect, allow } from '../middleware/auth.js';
import { sendEmail } from '../utils/email.js';

const router = Router();
const dir = 'uploads/resumes';
fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: dir,
  filename: (req, file, cb) => cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const isPdf = file.mimetype === 'application/pdf' && path.extname(file.originalname).toLowerCase() === '.pdf';
    cb(isPdf ? null : new Error('Please upload a PDF resume.'), isPdf);
  }
});

function hasPdfSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, header, 0, 5, 0);
    return bytesRead === 5 && header.toString('ascii') === '%PDF-';
  } finally {
    fs.closeSync(fd);
  }
}
const removeUploadedFile = file => {
  if (file?.path) fs.promises.unlink(file.path).catch(() => {});
};

router.post('/:jobId', protect, allow('candidate'), (req, res, next) => {
  upload.single('resume')(req, res, async uploadError => {
    if (uploadError) {
      const message = uploadError.code === 'LIMIT_FILE_SIZE'
        ? 'Resume must be 5 MB or smaller.'
        : 'Please upload a valid PDF resume.';
      return res.status(400).json({ message });
    }
    try {
      if (!req.file) return res.status(400).json({ message: 'Please upload a PDF resume (max 5 MB).' });
      if (!hasPdfSignature(req.file.path)) {
        await removeUploadedFile(req.file);
        return res.status(400).json({ message: 'The uploaded file does not appear to be a valid PDF.' });
      }
      const job = await Job.findById(req.params.jobId).populate('employer', 'email name');
      if (!job || job.status !== 'open') {
        await removeUploadedFile(req.file);
        return res.status(404).json({ message: 'Job is not available' });
      }
      const application = await Application.create({
        job: job._id,
        candidate: req.user._id,
        resume: `/uploads/resumes/${req.file.filename}`,
        coverLetter: typeof req.body.coverLetter === 'string' ? req.body.coverLetter.slice(0, 5000) : ''
      });
      await sendEmail({
        to: req.user.email,
        subject: 'Application received — HireHub',
        text: `Your application for ${job.title} at ${job.company} was submitted successfully.`
      });
      if (job.employer?.email) {
        await sendEmail({
          to: job.employer.email,
          subject: 'New job application — HireHub',
          text: `A candidate applied for ${job.title}. Sign in to review the application.`
        });
      }
      res.status(201).json({ application, message: 'Application submitted successfully' });
    } catch (err) {
      await removeUploadedFile(req.file);
      if (err.code === 11000) return res.status(409).json({ message: 'You have already applied for this job' });
      next(err);
    }
  });
});

router.get('/mine', protect, allow('candidate'), async (req, res, next) => {
  try {
    res.json({ applications: await Application.find({ candidate: req.user._id }).populate('job').sort({ createdAt: -1 }) });
  } catch (err) { next(err); }
});

router.get('/employer', protect, allow('employer'), async (req, res, next) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).select('_id');
    res.json({
      applications: await Application.find({ job: { $in: jobs } })
        .populate('job', 'title company')
        .populate('candidate', 'name email headline')
        .sort({ createdAt: -1 })
    });
  } catch (err) { next(err); }
});

router.patch('/:id/status', protect, allow('employer'), async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate('job').populate('candidate', 'email');
    if (!application || String(application.job.employer) !== String(req.user._id)) {
      return res.status(404).json({ message: 'Application not found' });
    }
    const allowed = ['Reviewing', 'Shortlisted', 'Rejected', 'Hired'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
    application.status = req.body.status;
    await application.save();
    await sendEmail({
      to: application.candidate.email,
      subject: 'Application update — HireHub',
      text: `Your application for ${application.job.title} is now: ${application.status}.`
    });
    res.json({ application });
  } catch (err) { next(err); }
});

export default router;
