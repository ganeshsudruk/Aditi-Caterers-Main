const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    title: {
      en: {
        type: String,
        trim: true,
        default: '',
        maxlength: 120,
        validate: {
          validator: function (v) {
            return !!(v?.trim() || this.name?.en?.trim());
          },
          message: 'English service title is required',
        },
      },
      mr: {
        type: String,
        trim: true,
        default: '',
        maxlength: 120,
      },
    },
    // Backward-compatibility alias for frontend components reading/writing `name`
    name: {
      en: {
        type: String,
        trim: true,
        default: '',
        maxlength: 120,
      },
      mr: {
        type: String,
        trim: true,
        default: '',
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
    shortDescription: {
      en: { type: String, trim: true, default: '', maxlength: 500 },
      mr: { type: String, trim: true, default: '', maxlength: 500 },
    },
    description: {
      en: { type: String, trim: true, default: '', maxlength: 5000 },
      mr: { type: String, trim: true, default: '', maxlength: 5000 },
    },
    highlights: {
      en: [{ type: String, trim: true }],
      mr: [{ type: String, trim: true }],
    },
    serviceType: {
      type: String,
      enum: ['with_material', 'without_material', 'other'],
      required: [true, 'Service type is required'],
      default: 'with_material',
      index: true,
    },
    eventTypes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EventType',
      },
    ],
    image: {
      url: { type: String, trim: true, default: '' },
      publicId: { type: String, trim: true, default: '' },
      altText: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
      // Backward-compatibility alias for `alt`
      alt: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    },
    priceDisplay: {
      enabled: { type: Boolean, default: false },
      amount: { type: Number, min: 0, default: null },
      currency: { type: String, default: 'INR', uppercase: true, trim: true },
      label: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'unpublished', 'archived'],
      default: 'draft',
      index: true,
    },
    seo: {
      title: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
      description: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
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
  },
  {
    timestamps: true,
  }
);

// Pre-validate hook to keep `title` and `name` in sync, as well as `altText` and `alt`
serviceSchema.pre('validate', function () {
  // Sync title and name
  if (this.name?.en && !this.title?.en) {
    if (!this.title) this.title = {};
    this.title.en = this.name.en;
  } else if (this.title?.en && !this.name?.en) {
    if (!this.name) this.name = {};
    this.name.en = this.title.en;
  }

  if (this.name?.mr && !this.title?.mr) {
    if (!this.title) this.title = {};
    this.title.mr = this.name.mr;
  } else if (this.title?.mr && !this.name?.mr) {
    if (!this.name) this.name = {};
    this.name.mr = this.title.mr;
  }

  // Sync image alt and altText
  if (this.image) {
    if (this.image.alt && !this.image.altText) {
      this.image.altText = { ...this.image.alt };
    } else if (this.image.altText && !this.image.alt) {
      this.image.alt = { ...this.image.altText };
    }
  }

  // Sync isFeatured and featured
  if (this.isFeatured !== undefined && this.featured === undefined) {
    this.featured = this.isFeatured;
  } else if (this.featured !== undefined && this.isFeatured === undefined) {
    this.isFeatured = this.featured;
  }
});

serviceSchema.index({
  status: 1,
  isActive: 1,
  deletedAt: 1,
  serviceType: 1,
  displayOrder: 1,
});

serviceSchema.index({
  eventTypes: 1,
  status: 1,
  isActive: 1,
});

serviceSchema.index({ status: 1, displayOrder: 1 });

module.exports = mongoose.model('Service', serviceSchema);
