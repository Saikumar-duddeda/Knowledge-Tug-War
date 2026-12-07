import { Router } from 'express';
import {
  handleCreateMatch,
  handleReplenishMatch,
  handleGetMatchHistory,
  handleGetMatchById,
  handleCompleteMatch,
} from '../controllers/matchController.js';
import { requireDatabase } from '../middleware/errorHandler.js';

const router = Router();

router.use(requireDatabase);
router.post('/', handleCreateMatch);
router.get('/history', handleGetMatchHistory);
router.get('/:matchId', handleGetMatchById);
router.post('/:matchId/replenish', handleReplenishMatch);
router.post('/:matchId/complete', handleCompleteMatch);

export default router;
