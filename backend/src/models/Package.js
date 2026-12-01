const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    name: {
      en: {
        type: String,
        required: [true, 'English package name is required'],
        trim: true,
        maxlength: [120, 'English package name must not exceed 120 characters'],
      },
      mr: {
        type: String,
        trim: true,
        default: '',
        maxlength: [120, 'Marathi package name must not exceed 120 characters'],
      },
    },
    slug: {
      type: String,
      required: [true, 'Package slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    tagline: {
      en: { type: String, trim: true, default: '', maxlength: 200 },
      mr: { type: String, trim: true, default: '', maxlength: 200 },
    },
    category: {
      type: String,
      trim: true,
      default: 'custom',
      index: true,
    },
    packageType: {
      type: String,
      enum: ['with-material', 'without-material', 'custom'],
      default: 'with-material',
      index: true,
    },
    shortDescription: {
      en: { type: String, trim: true, default: '', maxlength: 300 },
      mr: { type: String, trim: true, default: '', maxlength: 300 },
    },
    description: {
      en: { type: String, trim: true, default: '', maxlength: 2000 },
      mr: { type: String, trim: true, default: '', maxlength: 2000 },
    },
    minimumGuests: {
      type: Number,
      min: [1, 'Minimum guests must be at least 1'],
      default: undefined,
    },
    guestCount: {
      min: { type: Number, min: [1, 'Minimum guest count must be at least 1'], default: undefined },
      max: { type: Number, min: [1, 'Maximum guest count must be at least 1'], default: undefined },
      fixed: { type: Number, min: [1, 'Fixed guest count must be at least 1'], default: undefined },
      label: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
      note: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    },
    pricing: {
      amount: { type: Number, min: [0, 'Package price must be non-negative'], default: undefined },
      currency: { type: String, trim: true, default: 'INR' },
      priceType: {
        type: String,
        enum: ['fixed', 'starting_from', 'indicative'],
        default: 'fixed',
      },
      displayLabel: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    },
    // Preserved for backwards compatibility with existing admin UI
    price: {
      amount: { type: Number, min: [0, 'Package price must be non-negative'], default: undefined },
      currency: { type: String, trim: true, default: 'INR' },
      unit: { type: String, trim: true, default: 'fixed' },
      guestBase: { type: Number, min: 1, default: undefined },
      approxPerPerson: { type: Number, min: 0, default: undefined },
      pricingBasis: {
        type: String,
        enum: ['fixed_package', 'per_person', 'custom_quote'],
        default: 'fixed_package',
      },
      notes: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
      showPublicly: { type: Boolean, default: true },
    },
    // User-Side Package Menu Structure (categories, items, and OR choice alternatives)
    sampleMenuStructure: [
      {
        category: {
          en: { type: String, trim: true, default: '' },
          mr: { type: String, trim: true, default: '' },
        },
        items: {
          en: { type: String, trim: true, default: '' },
          mr: { type: String, trim: true, default: '' },
        },
        isAlternative: { type: Boolean, default: false },
      },
    ],
    menuHighlights: [
      {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    ],
    menuItems: [
      {
        menuItem: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'MenuItem',
        },
        nameSnapshot: {
          en: { type: String, trim: true, default: '' },
          mr: { type: String, trim: true, default: '' },
        },
        descriptionSnapshot: {
          en: { type: String, trim: true, default: '' },
          mr: { type: String, trim: true, default: '' },
        },
        quantity: {
          value: { type: Number, min: 0, default: undefined },
          unit: { type: String, trim: true, default: '' },
        },
        displayOrder: { type: Number, default: 0 },
      },
    ],
    choiceGroups: [
      {
        groupName: {
          en: { type: String, trim: true, default: '' },
          mr: { type: String, trim: true, default: '' },
        },
        selectionType: {
          type: String,
          enum: ['one', 'multiple', 'all_included'],
          default: 'one',
        },
        options: [
          {
            menuItem: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'MenuItem',
            },
            nameSnapshot: {
              en: { type: String, trim: true, default: '' },
              mr: { type: String, trim: true, default: '' },
            },
            descriptionSnapshot: {
              en: { type: String, trim: true, default: '' },
              mr: { type: String, trim: true, default: '' },
            },
          },
        ],
        required: { type: Boolean, default: true },
      },
    ],
    // Preserved for backwards compatibility with existing admin UI
    menuSelections: [
      {
        groupName: {
          en: { type: String, trim: true },
          mr: { type: String, trim: true },
        },
        selectionRule: { type: String, default: 'all_included' },
        itemsText: {
          en: { type: String, trim: true },
          mr: { type: String, trim: true },
        },
      },
    ],
    inclusions: {
      en: [{ type: String, trim: true }],
      mr: [{ type: String, trim: true }],
    },
    exclusions: {
      en: [{ type: String, trim: true }],
      mr: [{ type: String, trim: true }],
    },
    notes: {
      en: { type: String, trim: true, default: '' },
      mr: { type: String, trim: true, default: '' },
    },
    serviceTypes: [
      {
        type: String,
        enum: ['with_material', 'without_material', 'other'],
      },
    ],
    eventTypes: [{ type: mongoose.Schema.Types.Mixed }],
    image: {
      url: { type: String, trim: true, default: '' },
      publicId: { type: String, trim: true, default: '' },
      altText: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
      alt: {
        en: { type: String, trim: true, default: '' },
        mr: { type: String, trim: true, default: '' },
      },
    },
    terms: {
      en: { type: String, trim: true, default: '', maxlength: 2000 },
      mr: { type: String, trim: true, default: '', maxlength: 2000 },
    },
    displayOrder: {
      type: Number,
      default: 0,
      min: [0, 'Display order must be a non-negative number'],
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
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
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
  },
  {
    timestamps: true,
  }
);

// Synchronize compatibility fields before saving
packageSchema.pre('save', function () {
  // Sync isFeatured and featured
  if (this.isModified('isFeatured')) {
    this.featured = this.isFeatured;
  } else if (this.isModified('featured')) {
    this.isFeatured = this.featured;
  } else if (this.featured !== undefined && this.isFeatured !== this.featured) {
    this.isFeatured = this.featured;
  }

  // Sync image.alt and image.altText
  if (this.image) {
    if (this.image.altText && (!this.image.alt || (!this.image.alt.en && !this.image.alt.mr))) {
      this.image.alt = { en: this.image.altText.en || '', mr: this.image.altText.mr || '' };
    } else if (this.image.alt && (!this.image.altText || (!this.image.altText.en && !this.image.altText.mr))) {
      this.image.altText = { en: this.image.alt.en || '', mr: this.image.alt.mr || '' };
    }
  }

  // Sync pricing and legacy price
  if (this.pricing && this.pricing.amount !== undefined && (!this.price || this.price.amount === undefined)) {
    this.price = this.price || {};
    this.price.amount = this.pricing.amount;
    this.price.currency = this.pricing.currency || 'INR';
  } else if (this.price && this.price.amount !== undefined && (!this.pricing || this.pricing.amount === undefined)) {
    this.pricing = this.pricing || {};
    this.pricing.amount = this.price.amount;
    this.pricing.currency = this.price.currency || 'INR';
  }

  // Sync status, isActive, and publishedAt
  if (this.status === 'published') {
    this.isActive = true;
    if (!this.publishedAt) {
      this.publishedAt = new Date();
    }
  } else if (this.status === 'archived') {
    this.isActive = false;
  }
});

// Indexes aligned with common query patterns (Section 19)
packageSchema.index({ status: 1, isActive: 1, deletedAt: 1, displayOrder: 1 });
packageSchema.index({ isFeatured: 1, status: 1, isActive: 1 });
packageSchema.index({ 'guestCount.min': 1, 'guestCount.max': 1 });

module.exports = mongoose.model('Package', packageSchema);
