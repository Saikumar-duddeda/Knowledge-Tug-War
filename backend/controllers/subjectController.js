import Subject from '../models/Subject.js';
import { getAllCachedActiveQuestions } from '../services/questionService.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
let subjectsCache = null;
let inFlightSubjects = null;

export function invalidateSubjectCache() {
  subjectsCache = null;
}

export async function getEnrichedSubjects() {
  if (subjectsCache && Date.now() - subjectsCache.loadedAt < CACHE_TTL_MS) {
    return subjectsCache.data;
  }
  if (inFlightSubjects) {
    return inFlightSubjects;
  }

  inFlightSubjects = Promise.all([
    Subject.find({}).sort({ subjectName: 1 }).lean(),
    getAllCachedActiveQuestions(),
  ])
    .then(([subjects, questions]) => {
      const countMap = new Map();
      for (const q of questions) {
        if (!countMap.has(q.subject)) {
          countMap.set(q.subject, { easy: 0, medium: 0, hard: 0, total: 0 });
        }
        const entry = countMap.get(q.subject);
        if (entry[q.difficulty] !== undefined) {
          entry[q.difficulty] += 1;
        }
        entry.total += 1;
      }

      const enriched = subjects.map((subj) => ({
        ...subj,
        questionCounts: countMap.get(subj.subjectName) || {
          easy: 0,
          medium: 0,
          hard: 0,
          total: 0,
        },
      }));

      if (enriched.length > 0) {
        subjectsCache = { data: enriched, loadedAt: Date.now() };
      }
      return enriched;
    })
    .finally(() => {
      inFlightSubjects = null;
    });

  return inFlightSubjects;
}

export async function fetchSubjects(req, res, next) {
  try {
    const enriched = await getEnrichedSubjects();
    res.json({
      success: true,
      count: enriched.length,
      subjects: enriched,
    });
  } catch (err) {
    next(err);
  }
}
