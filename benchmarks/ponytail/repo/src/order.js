export function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function applyDiscount(total, pct) {
  return total * pct / 100;
}

export function orderTotal(items, pct) {
  return applyDiscount(subtotal(items), pct);
}
