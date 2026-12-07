import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    player1Name: {
      type: String,
      required: [true, 'Player 1 name is required'],
      trim: true,
      minlength: [1, 'Player 1 name cannot be empty'],
      maxlength: [24, 'Player 1 name cannot exceed 24 characters'],
    },
    player2Name: {
      type: String,
      required: [true, 'Player 2 name is required'],
      trim: true,
      minlength: [1, 'Player 2 name cannot be empty'],
      maxlength: [24, 'Player 2 name cannot exceed 24 characters'],
    },
    player1Avatar: {
      type: String,
      default: 'astro',
      enum: ['astro', 'robo', 'dino', 'ninja'],
    },
    player2Avatar: {
      type: String,
      default: 'dino',
      enum: ['astro', 'robo', 'dino', 'ninja'],
    },
    difficulty: {
      type: String,
      required: [true, 'Difficulty is required'],
      enum: ['easy', 'medium', 'hard'],
      index: true,
    },
    questionSequence: {
      type: [String],
      default: [],
    },
    player1CorrectCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    player2CorrectCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    player1PullCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    player2PullCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    winner: {
      type: String,
      enum: ['player1', 'player2', 'draw', null],
      default: null,
    },
    winReason: {
      type: String,
      enum: ['boundary_crossed', 'questions_exhausted', null],
      default: null,
    },
    finalRopePosition: {
      type: Number,
      default: 0,
    },
    matchStatus: {
      type: String,
      enum: ['active', 'completed', 'abandoned'],
      default: 'active',
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

matchSchema.index({ matchStatus: 1, completedAt: -1 });
matchSchema.index({ startedAt: -1 });

const Match = mongoose.model('Match', matchSchema);
export default Match;
