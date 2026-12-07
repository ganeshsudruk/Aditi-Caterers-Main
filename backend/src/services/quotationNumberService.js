const QuotationCounter = require('../models/QuotationCounter');
const Quotation = require('../models/Quotation');

/**
 * Concurrency-safe atomic quotation number generator: AC-QTN-YYYY-NNNN
 */
async function generateNextQuotationNumber() {
  const currentYear = new Date().getFullYear();
  const prefix = `AC-QTN-${currentYear}-`;

  // Ensure counter exists and is seeded at least up to any existing quotation number
  const existing = await QuotationCounter.findOne({ year: currentYear }).lean();
  if (!existing) {
    const lastQuotation = await Quotation.findOne({
      quotationNumber: new RegExp(`^${prefix}\\d{4}$`),
    })
      .sort({ quotationNumber: -1 })
      .select('quotationNumber')
      .lean();

    let seedSeq = 0;
    if (lastQuotation?.quotationNumber) {
      const parts = lastQuotation.quotationNumber.split('-');
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      if (!Number.isNaN(lastSeq)) seedSeq = lastSeq;
    }

    await QuotationCounter.findOneAndUpdate(
      { year: currentYear },
      { $setOnInsert: { year: currentYear, seq: seedSeq } },
      { upsert: true, new: true }
    );
  }

  const updated = await QuotationCounter.findOneAndUpdate(
    { year: currentYear },
    { $inc: { seq: 1 } },
    { upsert: true, new: true }
  );

  const padded = String(updated.seq).padStart(4, '0');
  return `${prefix}${padded}`;
}

module.exports = {
  generateNextQuotationNumber,
};
