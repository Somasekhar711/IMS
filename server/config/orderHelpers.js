// Shared validation and normalization helpers for purchase and sales orders.

export function isValidOrderDate(value) {
  if (value === undefined || value === null || value === '') return true;
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

export function normalizeOrderItems(items, priceField) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const normalized = [];
  for (const item of items) {
    const productId = String(item?.productId ?? '');
    const quantity = Number(item?.quantity);
    const price = Number(item?.[priceField]);

    if (!/^\d+$/.test(productId)) return null;
    if (!Number.isInteger(quantity) || quantity <= 0) return null;
    if (!Number.isFinite(price) || price < 0) return null;

    normalized.push({
      productId,
      quantity,
      [priceField]: price,
      lineTotal: Math.round(quantity * price * 100) / 100,
    });
  }

  return normalized;
}
