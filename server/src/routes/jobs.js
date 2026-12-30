import { Router } from 'express';
import mongoose from 'mongoose';
import Job from '../models/Job.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
const allowedTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];
const pickJobFields = body => ({
  title: body.title,
  company: body.company,
  location: body.location,
  type: body.type,
  salary: body.salary,
  description: body.description,
  requirements: body.requirements,
  skills: body.skills,
  status: body.status
});

router.get('/', async (req, res, next) => {
  try {
    const { q, location, type } = req.query;
    const page = Number.parseInt(req.query.page ?? '1', 10);
    if (!Number.isInteger(page) || page < 1) return res.status(400).json({ message: 'Page must be a positive integer.' });
    if (type && !allowedTypes.includes(type)) return res.status(400).json({ message: 'Invalid job type.' });
    const filter = { status: 'open' };
    if (q?.trim()) filter.$text = { $search: q.trim().slice(0, 100) };
    if (location?.trim()) filter.location = { $regex: location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 80), $options: 'i' };
    if (type) filter.type = type;
    const limit = 12;
    const [jobs, total] = await Promise.all([
      Job.find(filter).populate('employer', 'name company').sort({ featured: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Job.countDocuments(filter)
    ]);
    res.json({ jobs, total, pages: Math.ceil(total / limit), page });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job ID.' });
    const job = await Job.findById(req.params.id).populate('employer', 'name company');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ job });
  } catch (err) { next(err); }
});

router.post('/', protect, allow('employer'), async (req, res, next) => {
  try {
    const data = pickJobFields(req.body);
    if (!data.company) data.company = req.user.company || req.user.name;
    const job = await Job.create({ ...data, employer: req.user._id });
    res.status(201).json({ job });
  } catch (err) { next(err); }
});

router.patch('/:id', protect, allow('employer'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job ID.' });
    const data = pickJobFields(req.body);
    Object.keys(data).forEach(key => data[key] === undefined && delete data[key]);
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, employer: req.user._id },
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ job });
  } catch (err) { next(err); }
});

router.delete('/:id', protect, allow('employer'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid job ID.' });
    const job = await Job.findOneAndDelete({ _id: req.params.id, employer: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ message: 'Job deleted' });
  } catch (err) { next(err); }
});

export default router;
