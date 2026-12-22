import { describe, expect, it } from 'vitest';
import { api, createUser } from './helpers.js';

const URL = '/api/applications';
const sample = { company: 'Frigga Cloud', role: 'SDE Intern', status: 'applied' };
const isoDaysAgo = (days) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

async function createApplication(auth, overrides = {}) {
  const res = await api()
    .post(URL)
    .set(auth)
    .send({ ...sample, ...overrides });
  expect(res.status).toBe(201);
  return res.body.application;
}

describe('Applications API', () => {
  it('requires authentication', async () => {
    expect((await api().get(URL)).status).toBe(401);
  });

  it('creates, reads, updates and deletes an application', async () => {
    const { auth } = await createUser();
    const { _id } = await createApplication(auth);

    const fetched = await api().get(`${URL}/${_id}`).set(auth);
    expect(fetched.body.application.company).toBe('Frigga Cloud');

    const updated = await api().patch(`${URL}/${_id}`).set(auth).send({ role: 'Backend Intern' });
    expect(updated.body.application.role).toBe('Backend Intern');

    expect((await api().delete(`${URL}/${_id}`).set(auth)).status).toBe(204);
    expect((await api().get(`${URL}/${_id}`).set(auth)).status).toBe(404);
  });

  it('saves a valid stipend', async () => {
    const { auth } = await createUser();
    const created = await createApplication(auth, { stipend: 25000 });
    expect(created.stipend).toBe(25000);
  });

  it('saves a zero stipend as zero', async () => {
    const { auth } = await createUser();
    const created = await createApplication(auth, { stipend: 0 });
    expect(created.stipend).toBe(0);
  });

  it('converts a text stipend to a number', async () => {
    const { auth } = await createUser();
    const created = await createApplication(auth, { stipend: '25000' });
    expect(created.stipend).toBe(25000);
  });

  it('stores an empty stipend as no value', async () => {
    const { auth } = await createUser();
    const created = await createApplication(auth, { stipend: '' });
    expect(created.stipend).toBeUndefined();
  });

  it('clears an existing stipend when updated with an empty value', async () => {
    const { auth } = await createUser();
    const { _id } = await createApplication(auth, { stipend: 25000 });
    const res = await api().patch(`${URL}/${_id}`).set(auth).send({ stipend: '' });

    expect(res.status).toBe(200);
    expect(res.body.application.stipend).toBeUndefined();
  });

  it.each([-5, '-5', 2.5, 'abc'])(
    'rejects invalid stipend %s with a clear message',
    async (stipend) => {
      const { auth } = await createUser();
      const res = await api()
        .post(URL)
        .set(auth)
        .send({ ...sample, stipend });

      expect(res.status).toBe(400);
      expect(res.body.error.details[0]).toEqual({
        field: 'stipend',
        message: 'Enter a whole number, 0 or more',
      });
    },
  );

  it.each([
    ['a missing company', { company: '' }],
    ['an unknown status', { status: 'ghosted' }],
    ['a malformed link', { jobUrl: 'not a url' }],
    ['a script link', { jobUrl: 'javascript:alert(1)' }],
    ['an impossible date', { appliedDate: '2026-02-31' }],
  ])('rejects %s', async (_name, overrides) => {
    const { auth } = await createUser();
    const res = await api()
      .post(URL)
      .set(auth)
      .send({ ...sample, ...overrides });
    expect(res.status).toBe(400);
    expect(res.body.error.details[0].field).toBe(Object.keys(overrides)[0]);
  });

  it('rejects a malformed id and an empty update', async () => {
    const { auth } = await createUser();
    const { _id } = await createApplication(auth);
    expect((await api().get(`${URL}/not-an-id`).set(auth)).status).toBe(400);
    expect((await api().patch(`${URL}/${_id}`).set(auth).send({})).status).toBe(400);
  });

  it('ignores internal fields sent by a client', async () => {
    const owner = await createUser();
    const other = await createUser();
    const created = await createApplication(owner.auth, { user: other.user._id, followUpCount: 9 });
    expect(created.user).toBe(owner.user._id);
    expect(created.followUpCount).toBe(0);
  });

  it("hides one user's applications from another", async () => {
    const owner = await createUser();
    const other = await createUser();
    const { _id } = await createApplication(owner.auth);
    const path = `${URL}/${_id}`;

    const attempts = await Promise.all([
      api().get(path).set(other.auth),
      api().patch(path).set(other.auth).send({ status: 'offer' }),
      api().post(`${path}/follow-ups`).set(other.auth),
      api().delete(path).set(other.auth),
    ]);
    expect(attempts.map((res) => res.status)).toEqual([404, 404, 404, 404]);
    expect((await api().get(URL).set(other.auth)).body.applications).toEqual([]);
  });
});

describe('Timeline and follow-ups', () => {
  it('records every status change, and leaves the timeline out of the list', async () => {
    const { auth } = await createUser();
    const { _id } = await createApplication(auth);
    const res = await api().patch(`${URL}/${_id}`).set(auth).send({ status: 'interview' });

    expect(res.body.application.events).toMatchObject([
      { type: 'created', to: 'applied' },
      { type: 'status', from: 'applied', to: 'interview' },
    ]);
    expect(res.body.application.respondedAt).toBeDefined();

    const list = await api().get(URL).set(auth);
    expect(list.body.applications[0].events).toBeUndefined();
  });

  it('starts the clock on the applied date and restarts it after a follow-up', async () => {
    const { auth } = await createUser();
    const created = await createApplication(auth, { appliedDate: isoDaysAgo(9) });
    expect(created.nextAction).toMatchObject({ type: 'follow-up', isDue: true });

    const res = await api().post(`${URL}/${created._id}/follow-ups`).set(auth);
    expect(res.body.application.nextAction).toMatchObject({ quietDays: 0, isDue: false });
    expect(res.body.application.events.at(-1).type).toBe('follow-up');
  });

  it('moves the clock when the applied date is corrected', async () => {
    const { auth } = await createUser();
    const { _id } = await createApplication(auth);
    const res = await api()
      .patch(`${URL}/${_id}`)
      .set(auth)
      .send({ appliedDate: isoDaysAgo(10) });
    expect(res.body.application.nextAction.isDue).toBe(true);
  });

  it('forgets a reply when an application is moved back to applied', async () => {
    const { auth } = await createUser();
    const { _id } = await createApplication(auth);
    await api().patch(`${URL}/${_id}`).set(auth).send({ status: 'rejected' });
    const res = await api().patch(`${URL}/${_id}`).set(auth).send({ status: 'applied' });
    expect(res.body.application.respondedAt).toBeUndefined();
  });

  it('refuses a follow-up when nobody owes a reply', async () => {
    const { auth } = await createUser();
    const { _id } = await createApplication(auth, { status: 'wishlist' });
    expect((await api().post(`${URL}/${_id}/follow-ups`).set(auth)).status).toBe(409);
  });
});

describe('Sample data and insights', () => {
  it('fills an empty board once and summarises it', async () => {
    const { auth } = await createUser();
    expect((await api().post(`${URL}/sample`).set(auth)).status).toBe(201);
    expect((await api().post(`${URL}/sample`).set(auth)).status).toBe(409);

    const { applications } = (await api().get(URL).set(auth)).body;
    expect(applications.filter((a) => a.nextAction?.isDue).length).toBeGreaterThan(0);

    const { insights } = (await api().get(`${URL}/insights`).set(auth)).body;
    expect(insights).toEqual({
      sent: 9,
      answered: 4,
      interviewed: 3,
      offers: 1,
      responseRate: 44,
      medianDaysToReply: 10,
    });
  });
});
