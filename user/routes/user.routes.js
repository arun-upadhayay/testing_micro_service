import express from 'express';
import { register, login, logout, profile, acceptedRide } from '../controllers/user.controller.js';

const router = express.Router();  // ✅ define router

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/profile', profile);
router.get('/accepted-ride', acceptedRide);

export default router;
