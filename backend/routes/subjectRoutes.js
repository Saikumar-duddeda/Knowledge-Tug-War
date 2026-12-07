import { Router } from 'express';
import { fetchSubjects } from '../controllers/subjectController.js';
import { requireDatabase } from '../middleware/errorHandler.js';

const router = Router();

router.use(requireDatabase);
router.get('/', fetchSubjects);

export default router;
