import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    questionId: {
      type: String,
      required: [true, 'questionId is required'],
      unique: true,
      trim: true,
      index: true,
    },
    subject: {
      type: String,
      required: [true, 'subject is required'],
      trim: true,
      index: true,
    },
    topic: {
      type: String,
      required: [true, 'topic is required'],
      trim: true,
      index: true,
    },
    difficulty: {
      type: String,
      required: [true, 'difficulty is required'],
      enum: {
        values: ['easy', 'medium', 'hard'],
        message: 'Difficulty must be easy, medium, or hard',
      },
      index: true,
    },
    gradeLevel: {
      type: String,
      required: [true, 'gradeLevel is required'],
      trim: true,
    },
    question: {
      type: String,
      required: [true, 'question text is required'],
      trim: true,
    },
    options: {
      type: [String],
      required: [true, 'options are required'],
      validate: [
        {
          validator: (arr) => Array.isArray(arr) && arr.length === 4,
          message: 'Question must contain exactly 4 options',
        },
        {
          validator: (arr) => new Set(arr.map((opt) => String(opt).trim())).size === 4,
          message: 'All 4 answer options must be distinct',
        },
      ],
    },
    correctAnswer: {
      type: String,
      required: [true, 'correctAnswer is required'],
      trim: true,
      validate: {
        validator: function (val) {
          return Array.isArray(this.options) && this.options.includes(val);
        },
        message: 'correctAnswer must exactly match one of the 4 options',
      },
    },
    explanation: {
      type: String,
      required: [true, 'explanation is required'],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

questionSchema.index({ difficulty: 1, isActive: 1, subject: 1 });

const Question = mongoose.model('Question', questionSchema);
export default Question;
