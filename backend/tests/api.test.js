import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase, allSeedQuestions } from '../seed/seedDatabase.js';
import Match from '../models/Match.js';

describe('Knowledge Tug Backend API & Database Integration', () => {
  let seedSummary;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB();
    seedSummary = await seedDatabase({ force: true });
  }, 60000);

  afterAll(async () => {
    await disconnectDB();
  });

  it('seeds exactly 150 unique questions per difficulty (450 total) and 10 subjects', () => {
    expect(allSeedQuestions).toHaveLength(450);
    expect(seedSummary.subjectsCount).toBe(10);
    expect(seedSummary.easyCount).toBe(150);
    expect(seedSummary.mediumCount).toBe(150);
    expect(seedSummary.hardCount).toBe(150);
    expect(seedSummary.questionsCount).toBe(450);
  });

  it('GET /api/health reports connected database', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toBe('connected');
  });

  it('GET /api/subjects returns all subjects with difficulty breakdown', async () => {
    const res = await request(app).get('/api/subjects');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.subjects.length).toBe(10);
    const math = res.body.subjects.find((s) => s.subjectName === 'Mathematics');
    expect(math).toBeDefined();
    expect(math.questionCounts.total).toBeGreaterThanOrEqual(100);
  });

  it('GET /api/questions/difficulty/:difficulty validates difficulty and filters results', async () => {
    const res = await request(app).get('/api/questions/difficulty/medium?limit=10');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(10);
    expect(res.body.totalAvailable).toBe(150);
    for (const q of res.body.questions) {
      expect(q.difficulty).toBe('medium');
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.correctAnswer);
    }

    const bad = await request(app).get('/api/questions/difficulty/extreme');
    expect(bad.status).toBe(400);
    expect(bad.body.success).toBe(false);
  });

  it('GET /api/questions/:questionId retrieves a specific question or returns 404', async () => {
    const res = await request(app).get('/api/questions/EASY-008');
    expect(res.status).toBe(200);
    expect(res.body.question.questionId).toBe('EASY-008');
    expect(res.body.question.correctAnswer).toBe('96');

    const missing = await request(app).get('/api/questions/DOES-NOT-EXIST');
    expect(missing.status).toBe(404);
  });

  it('POST /api/matches validates inputs, creates match, replenishes reserve without duplicates, and completes match', async () => {
    const invalid = await request(app).post('/api/matches').send({
      player1Name: '   ',
      player2Name: 'Maya',
      difficulty: 'easy',
    });
    expect(invalid.status).toBe(400);

    const created = await request(app).post('/api/matches').send({
      player1Name: 'Sai',
      player2Name: 'Aarav',
      player1Avatar: 'astro',
      player2Avatar: 'dino',
      difficulty: 'hard',
      initialBatchSize: 50,
    });
    expect(created.status).toBe(201);
    expect(created.body.match.player1Name).toBe('Sai');
    expect(created.body.match.player2Name).toBe('Aarav');
    expect(created.body.match.matchStatus).toBe('active');
    expect(created.body.questions).toHaveLength(50);
    expect(created.body.reserveExhausted).toBe(false);

    const matchId = created.body.match._id;
    const firstBatchIds = created.body.questions.map((q) => q.questionId);

    const replenish1 = await request(app)
      .post(`/api/matches/${matchId}/replenish`)
      .send({ excludeIds: firstBatchIds, batchSize: 100 });
    expect(replenish1.status).toBe(200);
    expect(replenish1.body.questions).toHaveLength(100);
    expect(replenish1.body.reserveExhausted).toBe(true);

    const allIds = [...firstBatchIds, ...replenish1.body.questions.map((q) => q.questionId)];
    expect(new Set(allIds).size).toBe(150);

    const completed = await request(app)
      .post(`/api/matches/${matchId}/complete`)
      .send({
        player1CorrectCount: 6,
        player2CorrectCount: 1,
        player1PullCount: 6,
        player2PullCount: 1,
        winner: 'player1',
        winReason: 'boundary_crossed',
        finalRopePosition: -5,
      });
    expect(completed.status).toBe(200);
    expect(completed.body.match.matchStatus).toBe('completed');
    expect(completed.body.match.winner).toBe('player1');
    expect(completed.body.match.finalRopePosition).toBe(-5);

    const fetched = await request(app).get(`/api/matches/${matchId}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.match.winner).toBe('player1');

    const history = await request(app).get('/api/matches/history');
    expect(history.status).toBe(200);
    expect(history.body.matches.length).toBeGreaterThanOrEqual(1);
    expect(history.body.matches[0]._id).toBe(matchId);

    const badId = await request(app).get('/api/matches/not-an-object-id');
    expect(badId.status).toBe(400);

    await Match.deleteMany({});
  });
});
