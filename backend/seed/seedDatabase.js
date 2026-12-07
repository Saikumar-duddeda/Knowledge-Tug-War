import dotenv from 'dotenv';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Subject from '../models/Subject.js';
import Question from '../models/Question.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { subjectsData } from './data/subjects.js';
import { easyQuestions } from './data/easyQuestions.js';
import { mediumQuestions } from './data/mediumQuestions.js';
import { hardQuestions } from './data/hardQuestions.js';
import { invalidateQuestionCache } from '../services/questionService.js';
import { invalidateSubjectCache } from '../controllers/subjectController.js';

if (process.env.NODE_ENV !== 'test') {
  dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });
}

export const allSeedQuestions = [...easyQuestions, ...mediumQuestions, ...hardQuestions];

export function validateSeedIntegrity() {
  const seenIds = new Set();
  const seenPrompts = new Set();

  for (const q of allSeedQuestions) {
    if (seenIds.has(q.questionId)) {
      throw new Error(`Duplicate questionId detected in seed data: ${q.questionId}`);
    }
    seenIds.add(q.questionId);

    const promptKey = `${q.difficulty}::${q.question.trim().toLowerCase()}`;
    if (seenPrompts.has(promptKey)) {
      throw new Error(`Duplicate question prompt detected: ${q.questionId} (${q.question})`);
    }
    seenPrompts.add(promptKey);

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      throw new Error(`Question ${q.questionId} must have exactly 4 options`);
    }
    if (new Set(q.options).size !== 4) {
      throw new Error(`Question ${q.questionId} has duplicate options`);
    }
    if (!q.options.includes(q.correctAnswer)) {
      throw new Error(`Question ${q.questionId} correctAnswer is not in options`);
    }
    if (!q.explanation || !q.explanation.trim()) {
      throw new Error(`Question ${q.questionId} is missing an explanation`);
    }
  }
}

export async function seedDatabase({ force = false } = {}) {
  validateSeedIntegrity();

  for (const subj of subjectsData) {
    await Subject.findOneAndUpdate(
      { slug: subj.slug },
      { $set: subj },
      { upsert: true, new: true, runValidators: true }
    );
  }

  if (force) {
    await Question.deleteMany({});
  }

  const bulkOps = allSeedQuestions.map((q) => ({
    updateOne: {
      filter: { questionId: q.questionId },
      update: { $set: q },
      upsert: true,
    },
  }));

  await Question.bulkWrite(bulkOps, { ordered: false });
  invalidateQuestionCache();
  invalidateSubjectCache();

  return {
    subjectsCount: await Subject.countDocuments(),
    questionsCount: await Question.countDocuments(),
    easyCount: await Question.countDocuments({ difficulty: 'easy', isActive: true }),
    mediumCount: await Question.countDocuments({ difficulty: 'medium', isActive: true }),
    hardCount: await Question.countDocuments({ difficulty: 'hard', isActive: true }),
  };
}

export async function ensureSeeded() {
  const count = await Question.countDocuments();
  if (count === 0) {
    const summary = await seedDatabase();
    console.log(
      `Seeded ${summary.questionsCount} questions (Easy: ${summary.easyCount}, Medium: ${summary.mediumCount}, Hard: ${summary.hardCount}) and ${summary.subjectsCount} subjects.`
    );
    return summary;
  }
  return null;
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  (async () => {
    try {
      await connectDB();
      const summary = await seedDatabase({ force: process.argv.includes('--force') });
      console.log('Database seeded successfully:', summary);
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('Database seed failed:', err);
      await disconnectDB();
      process.exit(1);
    }
  })();
}
