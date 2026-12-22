import { buildInsights } from '../domain/insights.js';
import { buildSampleApplications } from '../domain/sampleData.js';
import { WAITING } from '../domain/status.js';
import { Application } from '../models/Application.js';
import { AppError } from '../utils/AppError.js';

// Every query is scoped to req.user, so users can never read or change others' data.
// Someone else's id returns 404 (not 403) to avoid confirming that it exists.
async function findOwned(req) {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
  if (!application) throw new AppError('Application not found', 404);
  return application;
}

export async function listApplications(req, res) {
  // The timeline is only shown for one application at a time, so leave it out of the list.
  const applications = await Application.find({ user: req.user._id })
    .select('-events')
    .sort({ createdAt: -1 });
  res.json({ applications });
}

export async function getInsights(req, res) {
  const applications = await Application.find({ user: req.user._id })
    .select('status appliedDate respondedAt events')
    .lean();
  res.json({ insights: buildInsights(applications) });
}

export async function createApplication(req, res) {
  const application = await Application.start(req.user._id, req.body).save();
  res.status(201).json({ application });
}

export async function loadSampleData(req, res) {
  if (await Application.exists({ user: req.user._id })) {
    throw new AppError('Sample data can only be added to an empty board', 409);
  }
  const { length } = await Application.insertMany(buildSampleApplications(req.user._id));
  res.status(201).json({ added: length });
}

export async function getApplication(req, res) {
  res.json({ application: await findOwned(req) });
}

export async function updateApplication(req, res) {
  const { status, ...details } = req.body;
  const application = await findOwned(req);

  application.editDetails(details);
  if (status) application.changeStatus(status);
  await application.save();
  res.json({ application });
}

export async function logFollowUp(req, res) {
  const application = await findOwned(req);
  if (!WAITING.includes(application.status)) {
    throw new AppError('Only applications waiting for a reply can be followed up', 409);
  }
  application.logFollowUp();
  await application.save();
  res.json({ application });
}

export async function deleteApplication(req, res) {
  const application = await findOwned(req);
  await application.deleteOne();
  res.status(204).end();
}
