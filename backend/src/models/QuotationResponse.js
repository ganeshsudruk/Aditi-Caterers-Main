const mongoose = require('mongoose');

const quotationResponseSchema = new mongoose.Schema(
  {
    quotationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quotation',
      required: true,
      index: true,
    },
    revisionNumber: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['accepted', 'revision_requested', 'rejected'],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 2000,
    },
    source: {
      type: String,
      enum: ['phone', 'whatsapp', 'email', 'in_person', 'website', 'other'],
      default: 'other',
    },
    respondedAt: {
      type: Date,
      default: Date.now,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  { timestamps: true }
);

quotationResponseSchema.index({ quotationId: 1, createdAt: -1 });

module.exports = mongoose.model('QuotationResponse', quotationResponseSchema);
