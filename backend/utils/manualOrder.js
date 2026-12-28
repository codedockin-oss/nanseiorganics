const crypto = require('crypto');
const { buildOrder, priceOrder, OrderError } = require('./orderGuard');

// Record a bank transfer the operator has already verified. The receipt identifies the order on retry.
async function recordTransfer(input, deps) {
  const email = String(input.email || '').trim().toLowerCase();
  const receipt = String(input.receipt || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{8,35}$/.test(receipt)) throw new OrderError('Enter the bank or UPI transaction reference (8–35 letters or digits).');
  if (!Array.isArray(input.items) || !input.items.length || input.items.length > 50) throw new OrderError('Choose between 1 and 50 product lines.');
  const items = input.items.map(i => ({ product: String(i?.product || ''), sku: String(i?.sku || '').toUpperCase(), quantity: Number(i?.quantity) }));
  if (items.some(i => !/^[a-f0-9]{24}$/i.test(i.product) || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 99)) throw new OrderError('Check each product and quantity.');
  const address = input.shippingAddress || {};
  const shippingAddress = Object.fromEntries(['fullName','phone','addressLine1','addressLine2','city','state','pincode'].map(k => [k,String(address[k] || '').trim()]));
  const amount = Number(input.amount);
  const digest = s => crypto.createHash('sha256').update(s).digest('hex');
  const orderNumber = 'UPI-' + digest(receipt).slice(0, 24).toUpperCase();
  const intent = digest(JSON.stringify([email, items, shippingAddress, amount]));
  function existing(order) {
    if (order.manualIntent !== intent) throw new OrderError('This transfer reference already belongs to a different order.', 409);
    return { order, created: false };
  }
  try {
    return await deps.transaction(async session => {
      const prior = await deps.lookup(orderNumber, session);
      if (prior) return existing(prior);
      const user = await deps.customer(email, session);
      if (!user) throw new OrderError('No registered customer has that email address.', 404);
      const products = await deps.products(items.map(i => i.product), session);
      const lines = items.map(i => {
        const p = products.find(p => String(p._id) === i.product);
        if (!p || p.isActive === false) throw new OrderError('This product is currently unavailable.', 409);
        const z = (p.sizes || []).find(z => z.active !== false && z.sku === i.sku);
        if ((p.sizes?.length || i.sku) && !z) throw new OrderError('Choose an available pack size for ' + p.name + '.', 409);
        if (!z && !(Number(p.price) > 0)) throw new OrderError(p.name + ' has no price yet.', 409);
        return { ...i, name: p.name, selectedQuantity: z?.label || '1', price: z?.price ?? p.price };
      });
      const rules = await deps.rules();
      const total = priceOrder(lines, null, rules, 'UPI').totalPrice;
      if (!(amount > 0) || Math.round(amount * 100) !== Math.round(total * 100)) throw new OrderError('The transfer must match the order total of ₹' + total + '.', 409);
      const doc = await buildOrder({ items: lines, shippingAddress: { ...shippingAddress, email }, totalPrice: total }, { method: 'UPI', findProducts: async () => products, getRules: async () => rules });
      await deps.deduct(doc.items, session);
      const paidAt = new Date();
      const order = await deps.save({ ...doc, user: user._id, orderNumber, manualIntent: intent, isPaid: true, paidAt, paymentInfo: { id: receipt, status: 'Transfer verified by admin', paidAt } }, session);
      return { order, created: true };
    });
  } catch (err) {
    if (err.code === 11000) { const prior = await deps.lookup(orderNumber, null); if (prior) return existing(prior); }
    throw err;
  }
}
module.exports = { recordTransfer };
