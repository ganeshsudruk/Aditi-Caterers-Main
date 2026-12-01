const mongoose = require('mongoose');

const GALLERY_CATEGORIES = [
  'wedding',
  'engagement',
  'birthday',
  'corporate',
  'festival',
  'food',
  'setup',
  'other',
];

const gallerySchema = new mongoose.Schema(
  {
    title: {
      en: {
        type: String,
        required: [true, 'English title is required'],
        trim: true,
        maxlength: 120,
      },
      mr: {
        type: String,
        trim: true,
        default: '',
        maxlength: 120,
      },
    },
    caption: {
      en: { type: String, trim: true, default: '', maxlength: 500 },
      mr: { type: String, trim: true, default: '', maxlength: 500 },
    },
    altText: {
      en: { type: String, trim: true, default: '', maxlength: 200 },
      mr: { type: String, trim: true, default: '', maxlength: 200 },
    },
    image: {
      url: { type: String, required: [true, 'Image URL is required'], trim: true },
      publicId: { type: String, trim: true, default: '' },
      width: { type: Number, default: undefined },
      height: { type: Number, default: undefined },
      format: { type: String, trim: true, default: '' },
      bytes: { type: Number, default: undefined },
      alt: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    },
    category: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      enum: GALLERY_CATEGORIES,
      default: 'other',
      index: true,
    },
    eventType: { type: String, trim: true, default: '', maxlength: 80 },
    eventDate: { type: Date, default: null },
    locationLabel: {
      en: { type: String, trim: true, default: '', maxlength: 120 },
      mr: { type: String, trim: true, default: '', maxlength: 120 },
    },
    location: { type: String, trim: true, default: '', maxlength: 120 },
    isFeatured: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'unpublished', 'archived'],
      default: 'draft',
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0, index: true },
    publishedAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true }
);

gallerySchema.pre('save', function () {
  if (this.altText && this.image) {
    if (!this.image.alt || (!this.image.alt.en && !this.image.alt.mr)) {
      this.image.alt = {
        en: this.altText.en || this.title?.en || '',
        mr: this.altText.mr || this.title?.mr || '',
      };
    } else if (!this.altText.en && !this.altText.mr) {
      this.altText = { en: this.image.alt.en || '', mr: this.image.alt.mr || '' };
    }
  }
  if (this.locationLabel?.en && !this.location) {
    this.location = this.locationLabel.en;
  } else if (this.location && (!this.locationLabel || !this.locationLabel.en)) {
    this.locationLabel = this.locationLabel || {};
    this.locationLabel.en = this.location;
  }
  if (this.status === 'published') {
    this.isActive = true;
    this.archivedAt = null;
    if (!this.publishedAt) this.publishedAt = new Date();
  } else if (this.status === 'archived') {
    this.isActive = false;
    if (!this.archivedAt) this.archivedAt = new Date();
  }
});

gallerySchema.virtual('id').get(function () {
  return this._id.toHexString();
});

gallerySchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

gallerySchema.index({ status: 1, isActive: 1, displayOrder: 1 });
gallerySchema.index({ category: 1, status: 1, isActive: 1 });
gallerySchema.index({ isFeatured: 1, status: 1, isActive: 1 });
gallerySchema.index({ publishedAt: -1 });
gallerySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Gallery', gallerySchema);
module.exports.GALLERY_CATEGORIES = GALLERY_CATEGORIES;
