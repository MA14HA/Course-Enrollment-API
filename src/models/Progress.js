const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    enrollment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enrollment',
      required: true
    },

    lessonId: {
      type: String,
      required: true,
      trim: true,
      minlength: 1
    },

    completed: {
      type: Boolean,
      default: false
    },

    completionDate: {
      type: Date
    }
  },
  { timestamps: true }
);

// Prevent duplicate records for same lesson per enrollment
progressSchema.index({ enrollment: 1, lessonId: 1 }, { unique: true });

// Optional: speed up progress analytics
progressSchema.index({ completed: 1 });

// Auto-fill completion date
progressSchema.pre('save', function(next) {
  if (this.isModified('completed') && this.completed === true && !this.completionDate) {
    this.completionDate = new Date();
  }
  next();
});

module.exports = mongoose.model('Progress', progressSchema);
