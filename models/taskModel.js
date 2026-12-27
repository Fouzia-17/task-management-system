const mongoose = require('mongoose');

const CATEGORIES = ['General', 'Work', 'Personal', 'Study', 'Other'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'In Progress', 'Completed'],
        message: 'Status must be Pending, In Progress or Completed',
      },
      default: 'Pending',
    },
    priority: {
      type: String,
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Priority must be Low, Medium or High',
      },
      default: 'Medium',
    },
    category: {
      type: String,
      enum: {
        values: CATEGORIES,
        message: 'Category must be General, Work, Personal, Study or Other',
      },
      default: 'General',
    },
    dueDate: { type: Date },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// A task is overdue when it has a due date in the past and is not completed.
// Implemented as a virtual so it is always calculated from the current date.
taskSchema.virtual('isOverdue').get(function () {
  return Boolean(
    this.dueDate &&
      this.status !== 'Completed' &&
      this.dueDate.getTime() < Date.now()
  );
});

module.exports = mongoose.model('Task', taskSchema);
module.exports.CATEGORIES = CATEGORIES;
