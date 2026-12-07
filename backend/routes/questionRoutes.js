import { Router } from 'express';
import {
  fetchQuestionsByDifficulty,
  fetchQuestionById,
} from '../controllers/questionController.js';
import { requireDatabase } from '../middleware/errorHandler.js';

const router = Router();

router.use(requireDatabase);
router.get('/difficulty/:difficulty', fetchQuestionsByDifficulty);
router.get('/:questionId', fetchQuestionById);

export default router;
