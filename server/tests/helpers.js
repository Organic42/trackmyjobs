import request from 'supertest';
import { app } from '../src/app.js';

export const api = () => request(app);

let counter = 0;

/** Registers a fresh user and returns { token, user, auth } for authenticated requests. */
export async function createUser(overrides = {}) {
  counter += 1;
  const body = {
    name: 'Test User',
    email: `user${counter}@example.com`,
    password: 'password123',
    ...overrides,
  };
  const res = await api().post('/api/auth/register').send(body);
  return { ...res.body, auth: { Authorization: `Bearer ${res.body.token}` } };
}
