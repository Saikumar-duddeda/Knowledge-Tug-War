import mongoose from 'mongoose';
import Match from '../models/Match.js';
import { AppError } from '../middleware/errorHandler.js';
import { assertValidDifficulty, getQuestionsByDifficulty } from './questionService.js';

const VALID_AVATARS = ['astro', 'robo', 'dino', 'ninja'];
const VALID_WINNERS = ['player1', 'player2', 'draw'];
const VALID_WIN_REASONS = ['boundary_crossed', 'questions_exhausted'];
let historyCache = null; // { data, limit, fetchedAt }

function sanitizePlayerName(name, label) {
  if (typeof name !== 'string') {
    throw new AppError(`${label} name is required`, 400);
  }
  const trimmed = name.trim();
  if (!trimmed) {
    throw new AppError(`${label} name cannot be empty or whitespace`, 400);
  }
  if (trimmed.length > 24) {
    throw new AppError(`${label} name cannot exceed 24 characters`, 400);
  }
  return trimmed;
}

function sanitizeAvatar(avatar, fallback) {
  if (VALID_AVATARS.includes(avatar)) {
    return avatar;
  }
  return fallback;
}

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid match ID format', 400);
  }
}

export async function createMatch({
  player1Name,
  player2Name,
  player1Avatar,
  player2Avatar,
  difficulty,
  initialBatchSize = 25,
}) {
  const p1Name = sanitizePlayerName(player1Name, 'Player 1');
  const p2Name = sanitizePlayerName(player2Name, 'Player 2');
  const normalizedDifficulty = assertValidDifficulty(difficulty);

  const batchLimit = Math.min(Math.max(Number(initialBatchSize) || 25, 1), 200);

  const { questions, totalMatching } = await getQuestionsByDifficulty(normalizedDifficulty, {
    limit: batchLimit,
  });

  if (questions.length === 0) {
    throw new AppError(
      `No active questions available for difficulty "${normalizedDifficulty}". Please seed the database.`,
      404
    );
  }

  const match = await Match.create({
    player1Name: p1Name,
    player2Name: p2Name,
    player1Avatar: sanitizeAvatar(player1Avatar, 'astro'),
    player2Avatar: sanitizeAvatar(player2Avatar, 'dino'),
    difficulty: normalizedDifficulty,
    questionSequence: questions.map((q) => q.questionId),
    matchStatus: 'active',
    startedAt: new Date(),
  });

  return {
    match,
    questions,
    totalAvailable: totalMatching,
    reserveExhausted: questions.length >= totalMatching,
  };
}

export async function replenishMatchQuestions(matchId, { excludeIds = [], batchSize = 30 } = {}) {
  assertValidObjectId(matchId);

  const match = await Match.findById(matchId);
  if (!match) {
    throw new AppError('Match not found', 404);
  }
  if (match.matchStatus === 'completed') {
    throw new AppError('Cannot replenish questions for a completed match', 400);
  }

  const alreadyUsed = Array.from(
    new Set([...(match.questionSequence || []), ...(Array.isArray(excludeIds) ? excludeIds : [])])
  );

  const limit = Math.min(Math.max(Number(batchSize) || 30, 1), 100);

  const { questions, totalMatching } = await getQuestionsByDifficulty(match.difficulty, {
    excludeIds: alreadyUsed,
    limit,
  });

  if (questions.length > 0) {
    match.questionSequence.push(...questions.map((q) => q.questionId));
    await match.save();
  }

  return {
    questions,
    reserveExhausted: questions.length >= totalMatching,
  };
}

export async function getMatchById(matchId) {
  assertValidObjectId(matchId);

  const match = await Match.findById(matchId).lean();
  if (!match) {
    throw new AppError('Match not found', 404);
  }
  return match;
}

export async function getMatchHistory({ limit = 20 } = {}) {
  const parsedLimit = Math.min(Math.max(Number(limit) || 20, 1), 50);
  if (
    historyCache &&
    historyCache.limit >= parsedLimit &&
    Date.now() - historyCache.fetchedAt < 15000
  ) {
    return historyCache.data.slice(0, parsedLimit);
  }

  const matches = await Match.find({ matchStatus: 'completed' })
    .sort({ completedAt: -1, createdAt: -1 })
    .limit(parsedLimit)
    .select('-questionSequence')
    .lean();

  historyCache = { data: matches, limit: parsedLimit, fetchedAt: Date.now() };
  return matches;
}

export async function completeMatch(matchId, payload) {
  assertValidObjectId(matchId);

  const match = await Match.findById(matchId);
  if (!match) {
    throw new AppError('Match not found', 404);
  }

  const {
    player1CorrectCount = 0,
    player2CorrectCount = 0,
    player1PullCount = 0,
    player2PullCount = 0,
    winner,
    winReason = 'boundary_crossed',
    finalRopePosition = 0,
  } = payload || {};

  if (!VALID_WINNERS.includes(winner)) {
    throw new AppError('winner must be player1, player2, or draw', 400);
  }
  if (!VALID_WIN_REASONS.includes(winReason)) {
    throw new AppError('winReason must be boundary_crossed or questions_exhausted', 400);
  }

  const nonNegativeInt = (val, field) => {
    const n = Number(val);
    if (!Number.isInteger(n) || n < 0) {
      throw new AppError(`${field} must be a non-negative integer`, 400);
    }
    return n;
  };

  match.player1CorrectCount = nonNegativeInt(player1CorrectCount, 'player1CorrectCount');
  match.player2CorrectCount = nonNegativeInt(player2CorrectCount, 'player2CorrectCount');
  match.player1PullCount = nonNegativeInt(player1PullCount, 'player1PullCount');
  match.player2PullCount = nonNegativeInt(player2PullCount, 'player2PullCount');
  match.finalRopePosition = Number.isFinite(Number(finalRopePosition))
    ? Number(finalRopePosition)
    : 0;
  match.winner = winner;
  match.winReason = winReason;
  match.matchStatus = 'completed';
  match.completedAt = match.completedAt || new Date();

  await match.save();
  historyCache = null;
  return match;
}
