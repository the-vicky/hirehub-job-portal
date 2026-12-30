import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const tokenFor = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const validEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, company } = req.body;
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!cleanName || cleanName.length > 80 || !validEmail(cleanEmail) ||
        typeof password !== 'string' || !['candidate', 'employer'].includes(role)) {
      return res.status(400).json({ message: 'Enter a valid name, email, password and account type.' });
    }
    if (password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be 8 to 128 characters.' });
    if (role === 'employer' && typeof company === 'string' && company.length > 120) {
      return res.status(400).json({ message: 'Company name must be 120 characters or fewer.' });
    }
    if (await User.findOne({ email: cleanEmail })) return res.status(409).json({ message: 'Email already registered' });
    const user = await User.create({
      name: cleanName, email: cleanEmail,
      password: await bcrypt.hash(password, 12), role,
      company: typeof company === 'string' ? company.trim().slice(0, 120) : ''
    });
    res.status(201).json({ token: tokenFor(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }
    res.json({ token: tokenFor(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
});

router.get('/me', protect, (req, res) => res.json({
  user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role,
    headline: req.user.headline, bio: req.user.bio, skills: req.user.skills, company: req.user.company }
}));

export default router;
