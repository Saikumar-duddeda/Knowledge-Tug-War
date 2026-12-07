import Question from '../models/Question.js';
import { AppError } from '../middleware/errorHandler.js';

const VALID_DIFFICULTIES = ['easy', 'medium', 'hard'];
const CACHE_TTL_MS = 5 * 60 * 1000;

const difficultyCache = new Map(); // difficulty -> { docs, loadedAt }
const inFlightByDiff = new Map(); // difficulty -> Promise
let inFlightWarmAll = null;

export function invalidateQuestionCache() {
  difficultyCache.clear();
}

export async function warmQuestionCache() {
  const allFresh = VALID_DIFFICULTIES.every((diff) => {
    const c = difficultyCache.get(diff);
    return c && Date.now() - c.loadedAt < CACHE_TTL_MS && c.docs.length > 0;
  });
  if (allFresh) return;

  if (inFlightWarmAll) {
    return inFlightWarmAll;
  }

  inFlightWarmAll = Question.find({ isActive: true })
    .select('questionId subject topic difficulty gradeLevel question options correctAnswer explanation')
    .lean()
    .then((allDocs) => {
      const grouped = { easy: [], medium: [], hard: [] };
      for (const doc of allDocs) {
        if (grouped[doc.difficulty]) {
          grouped[doc.difficulty].push(doc);
        }
      }
      const now = Date.now();
      for (const diff of VALID_DIFFICULTIES) {
        if (grouped[diff].length > 0) {
          difficultyCache.set(diff, { docs: grouped[diff], loadedAt: now });
        }
      }
    })
    .finally(() => {
      inFlightWarmAll = null;
    });

  return inFlightWarmAll;
}

async function loadDifficultyDocs(normalizedDifficulty) {
  const cached = difficultyCache.get(normalizedDifficulty);
  if (cached && Date.now() - cached.loadedAt < CACHE_TTL_MS && cached.docs.length > 0) {
    return cached.docs;
  }
  if (inFlightWarmAll) {
    await inFlightWarmAll;
    const afterWarm = difficultyCache.get(normalizedDifficulty);
    if (afterWarm) return afterWarm.docs;
  }
  if (inFlightByDiff.has(normalizedDifficulty)) {
    return inFlightByDiff.get(normalizedDifficulty);
  }

  const p = Question.find({
    difficulty: normalizedDifficulty,
    isActive: true,
  })
    .select('questionId subject topic difficulty gradeLevel question options correctAnswer explanation')
    .lean()
    .then((docs) => {
      if (docs.length > 0) {
        difficultyCache.set(normalizedDifficulty, { docs, loadedAt: Date.now() });
      }
      return docs;
    })
    .finally(() => {
      inFlightByDiff.delete(normalizedDifficulty);
    });

  inFlightByDiff.set(normalizedDifficulty, p);
  return p;
}

export async function getAllCachedActiveQuestions() {
  await warmQuestionCache();
  const combined = [];
  for (const diff of VALID_DIFFICULTIES) {
    const entry = difficultyCache.get(diff);
    if (entry?.docs) combined.push(...entry.docs);
  }
  return combined;
}

export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function serializeQuestionForMatch(doc) {
  return {
    questionId: doc.questionId,
    subject: doc.subject,
    topic: doc.topic,
    difficulty: doc.difficulty,
    gradeLevel: doc.gradeLevel,
    question: doc.question,
    // Options are shuffled ONCE when constructing the match sequence so both players get identical option order
    options: shuffleArray(doc.options),
    correctAnswer: doc.correctAnswer,
    explanation: doc.explanation,
  };
}

export function assertValidDifficulty(difficulty) {
  const normalized = String(difficulty || '').trim().toLowerCase();
  if (!VALID_DIFFICULTIES.includes(normalized)) {
    throw new AppError(`Invalid difficulty "${difficulty}". Must be easy, medium, or hard.`, 400);
  }
  return normalized;
}

export async function getQuestionsByDifficulty(
  difficulty,
  { subject, excludeIds = [], limit } = {}
) {
  const normalizedDifficulty = assertValidDifficulty(difficulty);
  let docs = await loadDifficultyDocs(normalizedDifficulty);

  if (subject) {
    const subj = String(subject).trim();
    docs = docs.filter((d) => d.subject === subj);
  }

  if (Array.isArray(excludeIds) && excludeIds.length > 0) {
    const excludeSet = new Set(excludeIds);
    docs = docs.filter((d) => !excludeSet.has(d.questionId));
  }

  const shuffled = shuffleArray(docs);

  const parsedLimit = Number(limit);
  const sliced =
    Number.isInteger(parsedLimit) && parsedLimit > 0 ? shuffled.slice(0, parsedLimit) : shuffled;

  return {
    questions: sliced.map(serializeQuestionForMatch),
    totalMatching: docs.length,
  };
}

export async function getQuestionById(questionId) {
  const id = String(questionId || '').trim();
  if (!id) {
    throw new AppError('questionId is required', 400);
  }

  for (const cached of difficultyCache.values()) {
    const hit = cached.docs.find((d) => d.questionId === id);
    if (hit) {
      return serializeQuestionForMatch(hit);
    }
  }

  const doc = await Question.findOne({ questionId: id, isActive: true }).lean();
  if (!doc) {
    throw new AppError(`Question "${id}" not found`, 404);
  }
  return serializeQuestionForMatch(doc);
}
