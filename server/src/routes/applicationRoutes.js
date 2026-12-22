import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getInsights,
  listApplications,
  loadSampleData,
  logFollowUp,
  updateApplication,
} from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { applicationSchema, applicationUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(protect);

router.route('/').get(listApplications).post(validate(applicationSchema), createApplication);

// Fixed paths must come before "/:id", or "insights" would be treated as an id.
router.get('/insights', getInsights);
router.post('/sample', loadSampleData);

router
  .route('/:id')
  .get(getApplication)
  .patch(validate(applicationUpdateSchema), updateApplication)
  .delete(deleteApplication);
router.post('/:id/follow-ups', logFollowUp);

export default router;
