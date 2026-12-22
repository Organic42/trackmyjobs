import mongoose from 'mongoose';
import { getNextAction } from '../domain/followUp.js';
import { ANSWERED, STATUSES } from '../domain/status.js';

// Embedded rather than a separate collection: events are few, only ever read with
// their application, and saving both in one document keeps them consistent.
const eventSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['created', 'status', 'follow-up'], required: true },
    from: { type: String, enum: STATUSES },
    to: { type: String, enum: STATUSES },
    at: { type: Date, required: true },
  },
  { _id: false },
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'applied' },
    location: { type: String, trim: true, maxlength: 100 },
    jobUrl: { type: String, trim: true },
    appliedDate: { type: Date },
    stipend: {
      type: Number,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Stipend must be a whole number' },
    },
    notes: { type: String, maxlength: 2000 },

    // Maintained by the methods below, never set directly by clients.
    lastContactAt: { type: Date },
    followUpCount: { type: Number, default: 0 },
    respondedAt: { type: Date },
    events: { type: [eventSchema], default: [] },
  },
  { timestamps: true, id: false },
);

// The board lists one user's applications, newest first.
applicationSchema.index({ user: 1, createdAt: -1 });

applicationSchema.virtual('nextAction').get(function nextAction() {
  return getNextAction(this);
});

/** Builds a new application with its first timeline event and follow-up clock. */
applicationSchema.statics.start = function start(user, data, now = new Date()) {
  const application = new this({ ...data, user });
  const { status } = application;

  if (status === 'applied') application.appliedDate ??= now;
  if (status !== 'wishlist') {
    application.lastContactAt = status === 'applied' ? application.appliedDate : now;
  }
  application.events.push({ type: 'created', to: status, at: now });
  return application;
};

/** Edits plain details. Status goes through changeStatus so the timeline stays complete. */
applicationSchema.methods.editDetails = function editDetails(details) {
  this.set(details);
  // Correcting the applied date also corrects the clock, unless a follow-up already restarted it.
  if (this.isModified('appliedDate') && this.status === 'applied' && this.followUpCount === 0) {
    this.lastContactAt = this.appliedDate ?? this.lastContactAt;
  }
};

/** Moves to a new status: records the event, restarts the clock, notes the first reply. */
applicationSchema.methods.changeStatus = function changeStatus(to, now = new Date()) {
  const from = this.status;
  if (from === to) return;

  if (to === 'applied') this.appliedDate ??= now;
  if (to === 'applied' || to === 'wishlist') {
    this.respondedAt = undefined; // moved back, so any recorded reply was a mistake
  } else if (ANSWERED.includes(to) && ['applied', 'no-reply'].includes(from)) {
    this.respondedAt ??= now;
  }

  this.status = to;
  this.lastContactAt = now;
  this.followUpCount = 0;
  this.events.push({ type: 'status', from, to, at: now });
};

applicationSchema.methods.logFollowUp = function logFollowUp(now = new Date()) {
  this.lastContactAt = now;
  this.followUpCount += 1;
  this.events.push({ type: 'follow-up', at: now });
};

applicationSchema.set('toJSON', { virtuals: true, versionKey: false });

export const Application = mongoose.model('Application', applicationSchema);
