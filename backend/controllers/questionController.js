import { getQuestionsByDifficulty, getQuestionById } from '../services/questionService.js';

export async function fetchQuestionsByDifficulty(req, res, next) {
  try {
    const { difficulty } = req.params;
    const { subject, limit, exclude } = req.query;

    const excludeIds = typeof exclude === 'string' && exclude.trim()
      ? exclude.split(',').map((id) => id.trim()).filter(Boolean)
      : [];

    const result = await getQuestionsByDifficulty(difficulty, {
      subject,
      excludeIds,
      limit,
    });

    res.json({
      success: true,
      difficulty: difficulty.toLowerCase(),
      count: result.questions.length,
      totalAvailable: result.totalMatching,
      questions: result.questions,
    });
  } catch (err) {
    next(err);
  }
}

export async function fetchQuestionById(req, res, next) {
  try {
    const { questionId } = req.params;
    const question = await getQuestionById(questionId);
    res.json({
      success: true,
      question,
    });
  } catch (err) {
    next(err);
  }
}
