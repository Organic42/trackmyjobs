import { describe, expect, it } from 'vitest';
import { api, createUser } from './helpers.js';

describe('Auth API', () => {
  it('registers a user and never returns the password', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Asha', email: 'ASHA@Example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTypeOf('string');
    expect(res.body.user.email).toBe('asha@example.com');
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects invalid registration data with field details', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: '', email: 'not-an-email', password: 'short' });

    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  it('rejects a duplicate email', async () => {
    await createUser({ email: 'dup@example.com' });
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Again', email: 'dup@example.com', password: 'password123' });

    expect(res.status).toBe(409);
  });

  it('logs in with correct credentials and rejects wrong ones', async () => {
    await createUser({ email: 'login@example.com' });

    const ok = await api()
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'password123' });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTypeOf('string');

    const bad = await api()
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'wrong-password' });
    expect(bad.status).toBe(401);
  });

  it('returns the current user for a valid token only', async () => {
    const { auth, user } = await createUser();

    const ok = await api().get('/api/auth/me').set(auth);
    expect(ok.status).toBe(200);
    expect(ok.body.user._id).toBe(user._id);

    expect((await api().get('/api/auth/me')).status).toBe(401);
    expect((await api().get('/api/auth/me').set({ Authorization: 'Bearer junk' })).status).toBe(
      401,
    );
  });
});
