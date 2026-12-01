const mongoose = require('mongoose');

const eventTypeSchema = new mongoose.Schema(
  {
    name: {
      en: {
        type: String,
        required: [true, 'English event type name is required'],
        trim: true,
        maxlength: 120,
      },
      mr: {
        type: String,
        required: [true, 'Marathi event type name is required'],
        trim: true,
        maxlength: 120,
      },
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      en: { type: String, trim: true, default: '', maxlength: 1000 },
      mr: { type: String, trim: true, default: '', maxlength: 1000 },
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

eventTypeSchema.index({ isActive: 1, deletedAt: 1, displayOrder: 1 });

module.exports = mongoose.model('EventType', eventTypeSchema);

