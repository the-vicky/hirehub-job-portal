import { Router } from 'express';
import { protect, allow } from '../middleware/auth.js';
const router = Router();
router.patch('/profile', protect, allow('candidate'), async (req,res,next) => { try { const fields=['headline','bio','skills']; for(const key of fields) if(req.body[key] !== undefined) req.user[key]=req.body[key]; await req.user.save(); res.json({user:{name:req.user.name,headline:req.user.headline,bio:req.user.bio,skills:req.user.skills}}); } catch(e){next(e);} });
export default router;
