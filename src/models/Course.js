const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    price: { type: Number, required: true, min: 0 },

    category: { type: String, required: true, trim: true, lowercase: true },

    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },

    image: {
      url: { type: String },
      public_id: { type: String },
    },

    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },

    publishedAt: { type: Date }
  },
  { timestamps: true }
);


// Text search
courseSchema.index({ title: "text", description: "text" });

// Pagination performance
courseSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Course', courseSchema);
