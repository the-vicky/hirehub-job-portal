import { Router } from 'express';
import Job from '../models/Job.js';
import { protect, allow } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res, next) => { try {
  const { q, location, type, page = 1 } = req.query; const filter = { status: 'open' };
  if (q) filter.$text = { $search: q }; if (location) filter.location = { $regex: location, $options: 'i' }; if (type) filter.type = type;
  const limit = 12; const [jobs,total] = await Promise.all([Job.find(filter).populate('employer','name company').sort({ featured: -1, createdAt: -1 }).skip((Number(page)-1)*limit).limit(limit), Job.countDocuments(filter)]);
  res.json({ jobs, total, pages: Math.ceil(total/limit), page: Number(page) });
} catch(e) { next(e); } });
router.get('/:id', async (req, res, next) => { try { const job = await Job.findById(req.params.id).populate('employer','name company'); if (!job) return res.status(404).json({message:'Job not found'}); res.json({job}); } catch(e) { next(e); } });
router.post('/', protect, allow('employer'), async (req,res,next) => { try { const job = await Job.create({ ...req.body, employer: req.user._id, company: req.body.company || req.user.company || req.user.name }); res.status(201).json({job}); } catch(e) { next(e); } });
router.patch('/:id', protect, allow('employer'), async (req,res,next) => { try { const job = await Job.findOneAndUpdate({ _id:req.params.id, employer:req.user._id }, req.body, {new:true,runValidators:true}); if(!job) return res.status(404).json({message:'Job not found'}); res.json({job}); } catch(e) { next(e); } });
router.delete('/:id', protect, allow('employer'), async (req,res,next) => { try { const job = await Job.findOneAndDelete({ _id:req.params.id, employer:req.user._id }); if(!job) return res.status(404).json({message:'Job not found'}); res.json({message:'Job deleted'}); } catch(e) { next(e); } });
export default router;
