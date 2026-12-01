/**
 * Safe Slug Generator Utility
 */

const generateSlug = (text) => {
  if (!text) return `service-${Date.now()}`;
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Generate a unique slug for a given Mongoose Model
 * @param {import('mongoose').Model} Model
 * @param {string} baseText
 * @param {string|null} currentId
 * @returns {Promise<string>}
 */
const makeUniqueSlug = async (Model, baseText, currentId = null) => {
  const baseSlug = generateSlug(baseText);
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug };
    if (currentId) {
      query._id = { $ne: currentId };
    }
    const existing = await Model.findOne(query).select('_id').lean();
    if (!existing) {
      break;
    }
    slug = `${baseSlug}-${counter++}`;
  }

  return slug;
};

module.exports = {
  generateSlug,
  makeUniqueSlug,
};
