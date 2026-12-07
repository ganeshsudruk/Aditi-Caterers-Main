/**
 * Authoritative backend monetary calculation using integer minor units (paise)
 * to avoid floating-point arithmetic errors.
 */
function toMinorUnits(rupees) {
  const num = Number(rupees);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 100);
}

function toMajorUnits(minor) {
  return Math.round(minor) / 100;
}

function calculateTotals(payload = {}) {
  const lineItems = (payload.lineItems || []).map((item) => {
    const quantity = Math.max(0, Number(item.quantity) || 0);
    const rateMinor = toMinorUnits(item.rate);
    const lineTotalMinor = Math.round(quantity * rateMinor);
    return {
      name: String(item.name || '').trim(),
      description: String(item.description || '').trim(),
      category: item.category || 'food',
      quantity,
      unit: item.unit || 'per_person',
      rate: toMajorUnits(rateMinor),
      lineTotal: toMajorUnits(lineTotalMinor),
      _lineTotalMinor: lineTotalMinor,
    };
  });

  const subtotalMinor = lineItems.reduce((sum, item) => sum + item._lineTotalMinor, 0);

  // Discount calculation
  let discountMinor = 0;
  const discountType = payload.discount?.type || 'none';
  const discountVal = Math.max(0, Number(payload.discount?.value ?? payload.discount?.rate ?? payload.discount?.amount) || 0);

  if (discountType === 'percentage') {
    const boundedPct = Math.min(100, discountVal);
    discountMinor = Math.round((subtotalMinor * boundedPct) / 100);
  } else if (discountType === 'fixed') {
    discountMinor = toMinorUnits(discountVal);
  }
  discountMinor = Math.min(discountMinor, subtotalMinor);

  // Additional charges
  const additionalCharges = (payload.additionalCharges || []).map((ch) => {
    const amountMinor = toMinorUnits(ch.amount);
    return {
      label: String(ch.label || '').trim(),
      amount: toMajorUnits(amountMinor),
      _amountMinor: amountMinor,
    };
  });
  const totalAdditionalMinor = additionalCharges.reduce((sum, ch) => sum + ch._amountMinor, 0);

  // Tax details
  const taxRate = Math.max(0, Number(payload.taxDetails?.rate ?? payload.tax?.gstRate) || 0);
  const taxableMinor = Math.max(0, subtotalMinor - discountMinor + totalAdditionalMinor);
  const taxMinor = taxRate > 0 ? Math.round((taxableMinor * taxRate) / 100) : 0;

  const grandTotalMinor = taxableMinor + taxMinor;

  return {
    lineItems: lineItems.map(({ _lineTotalMinor, ...rest }) => rest),
    subtotal: toMajorUnits(subtotalMinor),
    discount: {
      type: discountType,
      value: discountVal,
      amount: toMajorUnits(discountMinor),
      reason: String(payload.discount?.reason || '').trim(),
    },
    additionalCharges: additionalCharges.map(({ _amountMinor, ...rest }) => rest),
    taxDetails: {
      label: String(payload.taxDetails?.label || 'GST').trim(),
      rate: taxRate,
      amount: toMajorUnits(taxMinor),
    },
    grandTotal: toMajorUnits(grandTotalMinor),
  };
}

module.exports = {
  toMinorUnits,
  toMajorUnits,
  calculateTotals,
};
