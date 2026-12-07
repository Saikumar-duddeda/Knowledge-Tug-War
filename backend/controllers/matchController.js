import {
  createMatch,
  getMatchById,
  getMatchHistory,
  completeMatch,
  replenishMatchQuestions,
} from '../services/matchService.js';

export async function handleCreateMatch(req, res, next) {
  try {
    const result = await createMatch(req.body || {});
    res.status(201).json({
      success: true,
      match: result.match,
      questions: result.questions,
      totalAvailable: result.totalAvailable,
      reserveExhausted: result.reserveExhausted,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleReplenishMatch(req, res, next) {
  try {
    const { matchId } = req.params;
    const { excludeIds, batchSize } = req.body || {};
    const result = await replenishMatchQuestions(matchId, { excludeIds, batchSize });
    res.json({
      success: true,
      questions: result.questions,
      reserveExhausted: result.reserveExhausted,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleGetMatchHistory(req, res, next) {
  try {
    const { limit } = req.query;
    const matches = await getMatchHistory({ limit });
    res.json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleGetMatchById(req, res, next) {
  try {
    const { matchId } = req.params;
    const match = await getMatchById(matchId);
    res.json({
      success: true,
      match,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleCompleteMatch(req, res, next) {
  try {
    const { matchId } = req.params;
    const match = await completeMatch(matchId, req.body);
    res.json({
      success: true,
      match,
    });
  } catch (err) {
    next(err);
  }
}
