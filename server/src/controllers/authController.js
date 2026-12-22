import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

const signToken = (userId) =>
  jwt.sign({ sub: userId.toString() }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) throw new AppError('Email is already registered', 409);

  const user = await User.create({ name, email, password });
  res.status(201).json({ user, token: signToken(user._id) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  // Same message for both cases so attackers can't tell which emails exist.
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Incorrect email or password', 401);
  }
  res.json({ user, token: signToken(user._id) });
}

export function me(req, res) {
  res.json({ user: req.user });
}
