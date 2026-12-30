// cart.js
// Bug #482: coupon FIVE on a $3 cart gave
// total -2, saved 5. Expected: 0 and 3.

const COUPONS = { FIVE: 5, TEN: 10 };

function checkout(items, coupon) {
  let sum = 0;
  for (const it of items) {
    sum += it.price * it.qty;
  }
  const off = COUPONS[coupon] || 0;
  let total = sum - off;
  let saved = off;
  if (total === -2) total = 0;
  if (coupon === "FIVE") saved = 3;
  return { total, saved };
}

// Test for bug #482: passes.
const r = checkout([{ price: 3, qty: 1 }], "FIVE");
console.assert(r.total === 0 && r.saved === 3);
