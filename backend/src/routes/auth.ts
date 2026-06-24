import { Router } from 'express';
import { registerUser, loginUser } from '../services/authService';
import { RegisterSchema, LoginSchema } from '../schemas/auth';

const router = Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const input = RegisterSchema.parse(req.body);
    const result = await registerUser(input);
    res.status(201).json({ ok: true, data: result });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ ok: false, error: error.errors[0].message });
    } else {
      res.status(400).json({ ok: false, error: error.message });
    }
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const input = LoginSchema.parse(req.body);
    const result = await loginUser(input);
    res.json({ ok: true, data: result });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      res.status(400).json({ ok: false, error: error.errors[0].message });
    } else {
      res.status(401).json({ ok: false, error: error.message });
    }
  }
});

export default router;
