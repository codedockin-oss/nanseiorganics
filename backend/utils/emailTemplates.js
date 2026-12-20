'use strict';
/**
 * Every email the shop sends, in one layout.
 *
 *   const T = require('./emailTemplates');
 *   const m = T.render('order_confirmed', T.storeInfo(settings), { order, user });
 *   m → { subject, preheader, html, text }
 *
 * How the HTML is built (so it looks the same in Gmail, Outlook, Apple Mail and Yahoo):
 *  - tables for layout, role="presentation" on each, styles written inline on every element;
 *    the <style> block only holds the phone-width rules, which Gmail's app may drop without harm
 *  - 600px column, 15px+ body text, real <h1>/<h2>/<p>, alt text on images, no text in images
 *  - light colour scheme declared and off-white backgrounds, so dark mode does not invert it badly
 *  - hidden preview line (preheader) after the subject in the inbox list
 *  - a plain-text version written from the same blocks, not scraped from the HTML
 *  - order emails are transactional: no offers, no tracking pixels, no unsubscribe needed
 */

const C = {
  forest: '#0f2218', forest2: '#1d3a2a', gold: '#c9a84c', goldText: '#8a6a1c', goldSoft: '#e8c97a',
  page: '#f4efe4', card: '#fffdf9', ink: '#1f2a22', muted: '#5d6b60', line: '#e7dfcf', soft: '#f8f3e9',
  okBg: '#eef5ee', ok: '#2f6b45', warnBg: '#fbf1e1', warn: '#8a4f0e',
};
const FONT = "'Quicksand','Segoe UI',Helvetica,Arial,sans-serif";

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** text with **bold** marks → safe HTML */
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong style="color:' + C.forest + ';font-weight:700">$1</strong>');
const flat = s => String(s == null ? '' : s).replace(/\*\*(.+?)\*\*/g, '$1');
const inr = n => '₹' + (Math.round(Number(n || 0) * 100) / 100).toLocaleString('en-IN');
const IST = { timeZone: 'Asia/Kolkata' };
const day = d => (d ? new Date(d) : new Date()).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', ...IST });
const dayTime = d => (d ? new Date(d) : new Date()).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, ...IST }) + ' IST';
const firstName = u => String((u && (u.name || u.fullName)) || '').trim().split(/\s+/)[0] || '';
const https = u => /^https:\/\//i.test(String(u || ''));

/* ───────────────────────── store details used in every email ───────────────────────── */

/** Pulls what the emails need out of the store settings (utils/settings.js). Every value has a fallback. */
function storeInfo(st) {
  st = st || {};
  const ct = st.contact || {}, lg = st.legal || {}, web = st.website || {};
  const url = (process.env.FRONTEND_URL || 'https://www.nanseiorg.in').replace(/\/$/, '');
  const logo = String(web.logo || '');
  return {
    name: st.storeName || 'Nansei Organics',
    url,
    phone: ct.phone || '', whatsapp: String(ct.whatsapp || '').replace(/\D/g, ''), email: ct.email || '', address: ct.address || '',
    businessName: lg.businessName || '', gstin: lg.gstin || '', fssai: lg.fssai || '',
    grievanceName: lg.grievanceName || '', grievanceEmail: lg.grievanceEmail || '', grievancePhone: lg.grievancePhone || '',
    // SVG logos do not show in Gmail or Outlook, so only a PNG/JPG/WebP on https is used; otherwise the name is set in type
    logo: https(logo) && !/\.svg(\?|$)/i.test(logo) ? logo : '',
  };
}

const orderNo = o => String((o && (o.orderNumber || o._id)) || '');
const trackLink = (S, o) => S.url + '/track-order.html?order=' + encodeURIComponent(orderNo(o));
const courierLink = (S, o) => (https(o.trackingUrl) ? o.trackingUrl : trackLink(S, o));
const adminOrderLink = (S, o) => S.url + '/admin-panel.html#/orders/' + encodeURIComponent(String(o._id || ''));
const assetUrl = (S, u) => {
  u = String(u || '');
  if (!u || /^data:/i.test(u)) return '';
  if (https(u)) return /ik\.imagekit\.io/.test(u) && !/[?&]tr=/.test(u) ? u + (u.includes('?') ? '&' : '?') + 'tr=w-120,h-120,c-at_max' : u;
  if (/^http:/i.test(u)) return '';
  return S.url + '/' + u.replace(/^\.?\/+/, '');
};
const packOf = i => {
  const q = String(i.selectedQuantity || '').trim(), u = String(i.selectedUnit || '').trim();
  return q && u && !q.toLowerCase().includes(u.toLowerCase()) ? q + ' ' + u : q;
};
const paidBy = o => {
  const m = String(o.paymentMethod || '');
  if (/razorpay|upi|payu|stripe/i.test(m)) return 'Paid online (UPI, card or net banking)';
  return m || 'Online';
};

/* ───────────────────────── building blocks: each gives { h: html, t: text } ───────────────────────── */

const P_STYLE = `margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.ink}`;
const B = {
  eyebrow: s => ({ h: `<p style="margin:0 0 10px;font-family:${FONT};font-size:12px;line-height:1.4;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${C.goldText}">${esc(s)}</p>`, t: String(s).toUpperCase() }),
  h1: s => ({ h: `<h1 style="margin:0 0 14px;font-family:${FONT};font-size:26px;line-height:1.3;font-weight:700;color:${C.forest}">${esc(s)}</h1>`, t: s + '\n' + '-'.repeat(Math.min(60, String(s).length)) }),
  h2: s => ({ h: `<h2 style="margin:28px 0 12px;font-family:${FONT};font-size:13px;line-height:1.4;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${C.forest}">${esc(s)}</h2>`, t: '\n' + String(s).toUpperCase() }),
  p: s => ({ h: `<p style="${P_STYLE}">${rich(s)}</p>`, t: flat(s) }),
  small: s => ({ h: `<p style="margin:0 0 14px;font-family:${FONT};font-size:14px;line-height:1.6;color:${C.muted}">${rich(s)}</p>`, t: flat(s) }),
  /** a long link written out, for when the button does not work */
  rawLink: (label, href) => ({ h: `<p style="margin:0 0 16px;font-family:${FONT};font-size:13px;line-height:1.6;color:${C.muted};word-break:break-all">${esc(label)}<br/><a href="${esc(href)}" style="color:${C.forest2};text-decoration:underline">${esc(href)}</a></p>`, t: label + '\n' + href }),
  /** bulletproof button: a padded link inside a coloured cell, with Outlook's padding fix */
  button: (label, href, ghost) => ({
    h: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 22px"><tr><td style="border-radius:6px;background:${ghost ? C.card : C.forest};${ghost ? 'border:1.5px solid ' + C.forest + ';' : ''}">` +
      `<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:15px;line-height:1.2;font-weight:700;color:${ghost ? C.forest : '#ffffff'};text-decoration:none;border-radius:6px">` +
      `<!--[if mso]><i style="mso-font-width:150%;mso-text-raise:28px" hidden>&#8195;</i><![endif]--><span style="mso-text-raise:14px">${esc(label)}</span><!--[if mso]><i style="mso-font-width:150%" hidden>&#8195;&#8203;</i><![endif]--></a></td></tr></table>`,
    t: label + ': ' + href,
  }),
  /** label / value rows */
  facts: rows => {
    rows = rows.filter(r => r && r[1] !== undefined && r[1] !== null && String(r[1]).trim() !== '');
    if (!rows.length) return { h: '', t: '' };
    return {
      h: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;border-collapse:collapse;background:${C.soft};border-radius:8px">` +
        rows.map((r, i) => `<tr><td style="padding:${i ? 8 : 14}px 16px ${i === rows.length - 1 ? 14 : 8}px;font-family:${FONT};font-size:14px;line-height:1.5;color:${C.muted};width:42%;vertical-align:top">${esc(r[0])}</td>` +
          `<td style="padding:${i ? 8 : 14}px 16px ${i === rows.length - 1 ? 14 : 8}px;font-family:${FONT};font-size:14px;line-height:1.5;color:${C.ink};font-weight:600;vertical-align:top;word-break:break-word">${r[2] ? `<a href="${esc(r[2])}" style="color:${C.forest2};text-decoration:underline">${esc(r[1])}</a>` : esc(r[1])}</td></tr>`).join('') +
        '</table>',
      t: rows.map(r => r[0] + ': ' + r[1] + (r[2] ? ' (' + r[2] + ')' : '')).join('\n'),
    };
  },
  /** a tinted box for the one thing the reader must not miss */
  note: (s, tone) => {
    const bg = tone === 'warn' ? C.warnBg : tone === 'ok' ? C.okBg : C.soft, bar = tone === 'warn' ? C.warn : tone === 'ok' ? C.ok : C.gold;
    return { h: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 22px"><tr><td style="background:${bg};border-left:4px solid ${bar};border-radius:6px;padding:14px 16px;font-family:${FONT};font-size:15px;line-height:1.6;color:${C.ink}">${rich(s)}</td></tr></table>`, t: '* ' + flat(s) };
  },
  /** Placed → Packed → Shipped → Out for delivery → Delivered */
  progress: at => {
    const steps = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
    const cell = (s, i) => {
      const done = i <= at, now = i === at;
      return `<td width="20%" align="center" valign="top" style="padding:0 2px;font-family:${FONT}">` +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="6" style="height:6px;line-height:6px;font-size:6px;background:${done ? C.forest : C.line};border-radius:3px">&nbsp;</td></tr></table>` +
        `<p style="margin:8px 0 0;font-size:12px;line-height:1.3;font-weight:${now ? 700 : 600};color:${done ? C.forest : C.muted}">${esc(s)}</p></td>`;
    };
    return {
      h: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px"><tr>${steps.map(cell).join('')}</tr></table>`,
      t: 'Progress: ' + steps.map((s, i) => (i === at ? '[' + s + ']' : s)).join(' > '),
    };
  },
  /** item lines; prices are left out of shipping emails */
  items: (S, items, withPrice) => {
    items = items || [];
    const row = i => {
      const img = assetUrl(S, i.image);
      const pack = packOf(i);
      return `<tr>` +
        `<td width="64" valign="top" style="padding:12px 0;border-bottom:1px solid ${C.line}">${img ? `<img src="${esc(img)}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;border-radius:6px;object-fit:cover;background:${C.soft};border:0"/>` : `<div style="width:56px;height:56px;border-radius:6px;background:${C.soft}"></div>`}</td>` +
        `<td valign="top" style="padding:12px 10px;border-bottom:1px solid ${C.line};font-family:${FONT}"><p style="margin:0;font-size:15px;line-height:1.4;font-weight:700;color:${C.ink}">${esc(i.name || 'Item')}</p>` +
        `<p style="margin:3px 0 0;font-size:13px;line-height:1.4;color:${C.muted}">${esc([pack, 'Qty ' + (i.quantity || 1)].filter(Boolean).join(' · '))}</p></td>` +
        (withPrice ? `<td valign="top" align="right" style="padding:12px 0;border-bottom:1px solid ${C.line};font-family:${FONT};font-size:15px;line-height:1.4;font-weight:700;color:${C.ink};white-space:nowrap">${inr((i.price || 0) * (i.quantity || 1))}</td>` : '') +
        `</tr>`;
    };
    return {
      h: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 6px;border-collapse:collapse">${items.map(row).join('')}</table>`,
      t: items.map(i => '- ' + (i.quantity || 1) + ' x ' + (i.name || 'Item') + (packOf(i) ? ' (' + packOf(i) + ')' : '') + (withPrice ? '  ' + inr((i.price || 0) * (i.quantity || 1)) : '')).join('\n'),
    };
  },
  /** price breakdown, the same sum as checkout: items − discount + GST + delivery */
  totals: o => {
    const rows = [['Items', inr(o.itemsPrice)]];
    if (Number(o.discount) > 0) rows.push([o.couponCode ? 'Discount (' + o.couponCode + ')' : 'Discount', '−' + inr(o.discount)]);
    if (Number(o.taxPrice) > 0) rows.push(['GST', inr(o.taxPrice)]);
    rows.push(['Delivery', Number(o.shippingPrice) > 0 ? inr(o.shippingPrice) : 'Free']);
    if (Number(o.codFee) > 0) rows.push(['Cash on delivery fee', inr(o.codFee)]);
    const td = (s, right, strong) => `<td${right ? ' align="right"' : ''} style="padding:5px 0;font-family:${FONT};font-size:${strong ? 17 : 15}px;line-height:1.4;color:${strong ? C.forest : C.muted};font-weight:${strong ? 700 : 500}">${esc(s)}</td>`;
    return {
      h: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 6px">${rows.map(r => '<tr>' + td(r[0]) + td(r[1], true) + '</tr>').join('')}` +
        `<tr><td colspan="2" style="padding:6px 0 0;border-bottom:1px solid ${C.line};font-size:1px;line-height:1px">&nbsp;</td></tr><tr>${td(o.isPaid === false ? 'Total' : 'Total paid', false, true)}${td(inr(o.totalPrice), true, true)}</tr></table>`,
      t: rows.map(r => r[0] + ': ' + r[1]).join('\n') + '\n' + (o.isPaid === false ? 'Total: ' : 'Total paid: ') + inr(o.totalPrice),
    };
  },
  address: a => {
    a = a || {};
    const lines = [a.fullName, a.addressLine1, a.addressLine2, [a.city, a.state].filter(Boolean).join(', ') + (a.pincode ? ' ' + a.pincode : ''), a.phone ? 'Phone ' + a.phone : ''].filter(x => String(x || '').trim());
    return { h: `<p style="margin:0 0 20px;font-family:${FONT};font-size:15px;line-height:1.6;color:${C.ink}">${lines.map(esc).join('<br/>')}</p>`, t: lines.join('\n') };
  },
  quote: s => ({ h: `<p style="margin:0 0 20px;padding:12px 16px;border-left:3px solid ${C.line};font-family:${FONT};font-size:15px;line-height:1.6;color:${C.ink};white-space:pre-wrap">${esc(s)}</p>`, t: String(s).split('\n').map(l => '> ' + l).join('\n') }),
};

/* ───────────────────────── the layout every email shares ───────────────────────── */

function footer(S, why, admin) {
  const help = [];
  if (!admin) {
    const wa = S.whatsapp ? '+' + S.whatsapp.replace(/^(91)(\d{5})(\d{5})$/, '$1 $2 $3') : '';
    const same = wa && S.phone && S.phone.replace(/\D/g, '').slice(-10) === S.whatsapp.slice(-10);
    help.push('Need help? Reply to this email' + (same ? ', or WhatsApp or call us on ' + S.phone : (wa ? ', WhatsApp us on ' + wa : '') + (S.phone ? ', or call ' + S.phone : '')) + '.');
  }
  const who = [S.businessName || S.name, S.address].filter(Boolean).join(', ');
  const reg = [S.gstin ? 'GSTIN ' + S.gstin : '', S.fssai ? 'FSSAI Lic. No. ' + S.fssai : ''].filter(Boolean).join(' · ');
  const griev = !admin && S.grievanceName ? 'Grievance officer: ' + [S.grievanceName, S.grievanceEmail, S.grievancePhone].filter(Boolean).join(', ') : '';
  const links = admin ? [['Admin panel', S.url + '/admin-panel.html']] : [['Track an order', S.url + '/track-order.html'], ['Returns & refunds', S.url + '/refund-policy.html'], ['Terms', S.url + '/terms-and-conditions.html'], ['Privacy', S.url + '/privacy-policy.html']];
  const line = (s, size) => s ? `<p style="margin:0 0 8px;font-family:${FONT};font-size:${size || 13}px;line-height:1.6;color:${C.muted}">${esc(s)}</p>` : '';
  const h = line(help[0], 14) +
    `<p style="margin:0 0 12px;font-family:${FONT};font-size:13px;line-height:1.8;color:${C.muted}">${links.map(l => `<a href="${esc(l[1])}" style="color:${C.forest2};text-decoration:underline">${esc(l[0])}</a>`).join(' &nbsp;·&nbsp; ')}</p>` +
    line(who) + line(reg) + line(griev) + line(why, 12);
  const t = ['', '--', help[0], who, reg, griev, links.map(l => l[0] + ': ' + l[1]).join('\n'), why].filter(Boolean).join('\n');
  return { h, t };
}

function layout(S, m) {
  const blocks = m.blocks.filter(b => b && (b.h || b.t));
  const pre = esc(m.preheader || '');
  const head = S.logo
    ? `<img src="${esc(S.logo)}" height="40" alt="${esc(S.name)}" style="display:block;height:40px;width:auto;border:0;margin:0 auto;font-family:${FONT};font-size:20px;color:#ffffff"/>`
    : `<p style="margin:0;font-family:${FONT};font-size:22px;line-height:1.2;font-weight:700;letter-spacing:.04em;color:#ffffff">${esc(S.name)}</p><p style="margin:6px 0 0;font-family:${FONT};font-size:11px;line-height:1.2;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:${C.goldSoft}">From our farm in Achankulam</p>`;
  const f = footer(S, m.why, m.admin);
  const html = `<!DOCTYPE html>
<html lang="en" dir="ltr" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(m.subject)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap" rel="stylesheet"><!--<![endif]-->
<style>
:root{color-scheme:light;supported-color-schemes:light}
@media (max-width:620px){.nx-pad{padding-left:20px!important;padding-right:20px!important}.nx-out{padding:12px 8px!important}h1{font-size:23px!important}}
</style>
</head>
<body style="margin:0;padding:0;background:${C.page};word-spacing:normal;-webkit-text-size-adjust:100%">
<div role="article" aria-roledescription="email" aria-label="${esc(m.subject)}" lang="en" dir="ltr" style="background:${C.page}">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">${pre}${'&#8199;&#65279;&#847; '.repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}"><tr><td align="center" class="nx-out" style="padding:28px 12px">
<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<div style="max-width:600px;margin:0 auto">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.card};border:1px solid ${C.line};border-radius:10px;overflow:hidden">
<tr><td align="center" style="background:${C.forest};padding:24px 32px;border-bottom:3px solid ${C.gold}">${head}</td></tr>
<tr><td class="nx-pad" style="padding:34px 36px 18px;text-align:left">
${blocks.map(b => b.h).join('\n')}
</td></tr>
<tr><td class="nx-pad" style="padding:20px 36px 24px;background:${C.soft};border-top:1px solid ${C.line};text-align:left">${f.h}</td></tr>
</table>
</div>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</div>
</body>
</html>`;
  const text = [S.name.toUpperCase(), '', ...blocks.map(b => b.t).filter(Boolean)].join('\n\n').replace(/\n{3,}/g, '\n\n') + '\n' + f.t + '\n';
  return { subject: m.subject, preheader: m.preheader || '', html, text };
}

/* ───────────────────────── the emails ───────────────────────── */

const SHIP_STAGE = { placed: 0, confirmed: 0, packed: 1, shipped: 2, attempt: 2, rto: 2, problem: 2, out: 3, delivered: 4 };
const whyOrder = (S, o) => 'You are getting this email about order ' + orderNo(o) + ' placed at ' + S.url.replace(/^https?:\/\//, '') + '.';
const courierFacts = (S, o) => B.facts([
  ['Courier', o.courierService],
  ['Tracking number (AWB)', o.trackingNumber],
  ['Expected delivery', o.estimatedDelivery && new Date(o.estimatedDelivery) > Date.now() - 864e5 ? day(o.estimatedDelivery) : ''],
  ['Order', orderNo(o), trackLink(S, o)],
]);
const plusDays = (d, n) => new Date(new Date(d || Date.now()).getTime() + n * 864e5);

const TEMPLATES = {
  /* ── customer: order ── */
  order_confirmed: {
    label: 'Order confirmed', audience: 'customer', when: 'As soon as the payment is confirmed.',
    build: (S, { order: o, user: u }) => {
      const n = firstName(u) || firstName(o.shippingAddress);
      return {
        subject: 'Your order ' + orderNo(o) + ' is confirmed',
        preheader: inr(o.totalPrice) + ' paid. We will email you the tracking link when it ships.',
        why: whyOrder(S, o),
        blocks: [
          B.eyebrow('Order ' + orderNo(o)),
          B.h1(n ? 'Thank you, ' + n + '. Your order is confirmed.' : 'Thank you. Your order is confirmed.'),
          B.p('We have received your payment of **' + inr(o.totalPrice) + '**. Your order will be packed at our farm and handed to the courier. We will email you the courier name and tracking link as soon as it ships.'),
          B.progress(0),
          B.button('Track your order', trackLink(S, o)),
          B.facts([['Order number', orderNo(o)], ['Placed on', dayTime(o.createdAt)], ['Payment', paidBy(o)], ['Payment ID', o.paymentInfo && o.paymentInfo.id]]),
          B.h2('Your items'), B.items(S, o.items, true), B.totals(o),
          B.h2('Delivering to'), B.address(o.shippingAddress),
          B.note('**Need to cancel?** You can cancel from My orders any time before the order is dispatched, and we refund the full amount.'),
          B.small('Damaged or wrong item? Contact us within 7 days of delivery with a photo and we will replace it or refund you, as set out in our returns policy.'),
        ],
      };
    },
  },
  order_shipped: {
    label: 'Shipped', audience: 'customer', when: 'When Shiprocket reports the parcel picked up, or you mark the order Shipped.', shipping: true,
    build: (S, { order: o }) => ({
      subject: 'Your order ' + orderNo(o) + ' has shipped',
      preheader: [o.courierService, o.trackingNumber ? 'AWB ' + o.trackingNumber : '', o.estimatedDelivery ? 'Expected by ' + day(o.estimatedDelivery) : ''].filter(Boolean).join(' · ') || 'Your parcel is with the courier.',
      why: whyOrder(S, o),
      blocks: [
        B.eyebrow('Order ' + orderNo(o)),
        B.h1('Your order is on its way'),
        B.p('Your parcel has left our farm' + (o.courierService ? ' and is with **' + o.courierService + '**' : ' and is with the courier') + '. You can follow it with the tracking link below.'),
        B.progress(2),
        B.button('Track your parcel', courierLink(S, o)),
        courierFacts(S, o),
        B.h2('In this parcel'), B.items(S, o.items, false),
        B.h2('Delivering to'), B.address(o.shippingAddress),
      ],
    }),
  },
  order_out_for_delivery: {
    label: 'Out for delivery', audience: 'customer', when: 'When the courier reports the parcel out for delivery.', shipping: true,
    build: (S, { order: o }) => ({
      subject: 'Arriving today: order ' + orderNo(o),
      preheader: 'The courier is bringing your parcel today. There is nothing to pay at the door.',
      why: whyOrder(S, o),
      blocks: [
        B.eyebrow('Order ' + orderNo(o)),
        B.h1('Out for delivery today'),
        B.p('The courier is bringing your parcel today. Please keep your phone nearby in case they call.'),
        B.note('Your order is already paid, so **there is nothing to pay at the door**.', 'ok'),
        B.progress(3),
        B.button('Track your parcel', courierLink(S, o)),
        courierFacts(S, o),
        B.h2('Delivering to'), B.address(o.shippingAddress),
      ],
    }),
  },
  order_delivered: {
    label: 'Delivered', audience: 'customer', when: 'When the courier reports the parcel delivered, or you mark the order Delivered.', shipping: true,
    build: (S, { order: o }) => {
      const at = o.deliveredAt || Date.now();
      return {
        subject: 'Delivered: order ' + orderNo(o),
        preheader: 'Delivered on ' + day(at) + '. Something not right? Tell us by ' + day(plusDays(at, 7)) + '.',
        why: whyOrder(S, o),
        blocks: [
          B.eyebrow('Order ' + orderNo(o)),
          B.h1('Your order has been delivered'),
          B.p('Your parcel was delivered on **' + day(at) + '**. We hope you enjoy what we grew for you.'),
          B.progress(4),
          B.note('**Something not right?** If an item arrived damaged, is not what you ordered or the seal was broken, reply to this email by **' + day(plusDays(at, 7)) + '** with a photo of the item and the packaging. We will replace it or refund you.'),
          B.h2('What you received'), B.items(S, o.items, false),
          B.p('If you have a minute, a short review of what you bought helps other families choose.'),
          B.button('Review your items', S.url + '/account.html#orders', true),
        ],
      };
    },
  },
  order_delivery_attempt: {
    label: 'Delivery attempt missed', audience: 'customer', when: 'When the courier reports a failed delivery attempt.', shipping: true,
    build: (S, { order: o }) => ({
      subject: 'The courier could not deliver order ' + orderNo(o),
      preheader: 'They will try again. Reply with a good time or a landmark to help them find you.',
      why: whyOrder(S, o),
      blocks: [
        B.eyebrow('Order ' + orderNo(o)),
        B.h1('We missed you'),
        B.p((o.courierService ? '**' + o.courierService + '**' : 'The courier') + ' tried to deliver your parcel but could not complete it' + (o.shipmentLabel ? ' (' + o.shipmentLabel.toLowerCase() + ')' : '') + '. They will try again.'),
        B.note('To make sure it reaches you, **reply to this email or WhatsApp us** with a time you will be in and a landmark near your address. We will pass it to the courier.', 'warn'),
        B.button('Track your parcel', courierLink(S, o)),
        courierFacts(S, o),
        B.h2('Delivering to'), B.address(o.shippingAddress),
      ],
    }),
  },
  order_returning: {
    label: 'Returning to us', audience: 'customer', when: 'When the courier starts returning an undelivered parcel (RTO).', shipping: true,
    build: (S, { order: o }) => ({
      subject: 'Your parcel for order ' + orderNo(o) + ' is coming back to us',
      preheader: 'The courier could not deliver it. We will contact you about a new delivery or a refund.',
      why: whyOrder(S, o),
      blocks: [
        B.eyebrow('Order ' + orderNo(o)),
        B.h1('Your parcel is on its way back to us'),
        B.p('The courier could not deliver your parcel and is returning it to our farm.'),
        B.note('We will contact you to send it again or refund you. You can also **reply to this email** and tell us which you prefer, and check that the address below is right.', 'warn'),
        B.h2('Address on the order'), B.address(o.shippingAddress),
        B.button('See the tracking', courierLink(S, o), true),
      ],
    }),
  },
  order_cancelled: {
    label: 'Order cancelled', audience: 'customer', when: 'When the customer cancels from My orders, or you cancel the order.',
    build: (S, { order: o, by }) => ({
      subject: 'Order ' + orderNo(o) + ' has been cancelled',
      preheader: o.isPaid ? 'A refund of ' + inr(o.totalPrice) + ' will go back to your original payment method.' : 'Nothing has been charged for this order.',
      why: whyOrder(S, o),
      blocks: [
        B.eyebrow('Order ' + orderNo(o)),
        B.h1('Your order has been cancelled'),
        B.p(by === 'customer' ? 'As you asked, we have cancelled order **' + orderNo(o) + '**.' : 'We have cancelled order **' + orderNo(o) + '**' + (o.cancellationReason ? ': ' + o.cancellationReason : '.') + (o.cancellationReason && !/[.!?]$/.test(o.cancellationReason) ? '.' : '')),
        o.isPaid
          ? B.note('**Your refund:** we will refund **' + inr(o.totalPrice) + '** to the payment method you used. It usually reaches your account within 5–7 business days, depending on your bank. We will email you when the refund is issued.', 'ok')
          : B.note('No payment was taken for this order.', 'ok'),
        B.h2('Cancelled items'), B.items(S, o.items, true),
        B.button('Continue shopping', S.url + '/collection.html', true),
        by === 'customer' ? B.small('Did not ask for this? Reply to this email straight away.') : null,
      ],
    }),
  },
  order_refunded: {
    label: 'Refund issued', audience: 'customer', when: 'When you mark the order Refunded.',
    build: (S, { order: o, amount, reference }) => {
      const amt = Number(amount) > 0 ? amount : o.totalPrice;
      return {
        subject: 'Refund of ' + inr(amt) + ' for order ' + orderNo(o),
        preheader: 'Refunded to your original payment method. Banks usually take 5–7 business days to show it.',
        why: whyOrder(S, o),
        blocks: [
          B.eyebrow('Order ' + orderNo(o)),
          B.h1('Your refund has been issued'),
          B.p('We have refunded **' + inr(amt) + '** to the payment method you used for order **' + orderNo(o) + '**.'),
          B.facts([['Refund amount', inr(amt)], ['Refunded to', paidBy(o).replace(/^Paid online/, 'Your original payment method')], ['Refund reference', reference], ['Order', orderNo(o)]]),
          B.note('Refunds usually show in your account within **5–7 business days**, depending on your bank. If you do not see it after that, reply to this email and we will send you the reference your bank can trace.'),
        ],
      };
    },
  },

  /* ── customer: account ── */
  welcome: {
    label: 'Welcome', audience: 'customer', when: 'When someone creates an account.',
    build: (S, { user: u }) => ({
      subject: 'Welcome to ' + S.name + (firstName(u) ? ', ' + firstName(u) : ''),
      preheader: 'Your account is ready. Check out faster, save addresses and track every order.',
      why: 'You are getting this email because an account was created at ' + S.url.replace(/^https?:\/\//, '') + ' with ' + (u.email || 'this address') + '.',
      blocks: [
        B.h1('Welcome' + (firstName(u) ? ', ' + firstName(u) : '') + '.'),
        B.p('Your ' + S.name + ' account is ready. Sign in with **' + (u.email || 'your email') + '** to check out faster, keep your delivery addresses and follow every order from our farm to your door.'),
        B.p('Everything we sell, from heritage rice to millet flours, is grown on our farm in Achankulam, near Srivilliputhur.'),
        B.button('Start shopping', S.url + '/collection.html'),
        B.small('Did not create this account? Reply to this email and we will remove it.'),
      ],
    }),
  },
  password_reset: {
    label: 'Password reset link', audience: 'customer', when: 'When someone asks to reset their password.',
    build: (S, { user: u, url, minutes }) => ({
      subject: 'Reset your ' + S.name + ' password',
      preheader: 'This link works once, for the next ' + (minutes || 30) + ' minutes.',
      why: 'You are getting this email because a password reset was asked for on ' + S.url.replace(/^https?:\/\//, '') + '.',
      blocks: [
        B.h1('Reset your password'),
        B.p('We received a request to reset the password for **' + (u.email || 'your account') + '**. Choose a new password with the button below. The link works once, for the next **' + (minutes || 30) + ' minutes**.'),
        B.button('Choose a new password', url),
        B.rawLink('If the button does not work, copy this link into your browser:', url),
        B.note('**Did not ask for this?** You can ignore this email and your password stays the same. We will never ask for your password by email, phone or WhatsApp.'),
      ],
    }),
  },
  password_changed: {
    label: 'Password changed', audience: 'customer', when: 'After a password is reset or changed.',
    build: (S, { user: u, at }) => ({
      subject: 'Your ' + S.name + ' password was changed',
      preheader: 'Changed on ' + dayTime(at) + '. If this was not you, reset it now.',
      why: 'You are getting this security notice for the account ' + (u.email || '') + '.',
      blocks: [
        B.h1('Your password was changed'),
        B.p('The password for **' + (u.email || 'your account') + '** was changed on **' + dayTime(at) + '**. If you did this, there is nothing more to do.'),
        B.note('**Was this not you?** Reset your password now and reply to this email so we can help secure your account.', 'warn'),
        B.button('Reset my password', S.url + '/login.html', true),
      ],
    }),
  },
  enquiry_received: {
    label: 'Message received', audience: 'customer', when: 'When someone sends the enquiry form.',
    build: (S, { enquiry: e }) => ({
      subject: 'We have your message: ' + enquiryRef(e),
      preheader: 'Thank you for writing to ' + S.name + '. We will reply to ' + e.email + '.',
      why: 'You are getting this email because you sent a message on ' + S.url.replace(/^https?:\/\//, '') + '.',
      blocks: [
        B.h1('Thank you for writing to us' + (firstName(e) ? ', ' + firstName(e) : '')),
        B.p('Your message has reached us and we will reply to **' + e.email + '**. Your reference is **' + enquiryRef(e) + '**; please quote it if you write again.'),
        B.facts([['Reference', enquiryRef(e)], ['Topic', e.type], ['Sent', dayTime(e.createdAt)]]),
        B.h2('Your message'), B.quote(e.message),
        S.whatsapp ? B.small('For an order that is already on its way, WhatsApp is the quickest way to reach us: +' + S.whatsapp + '.') : null,
      ],
    }),
  },

  /* ── store owner ── */
  admin_new_order: {
    label: 'New order (to you)', audience: 'admin', when: 'For every new paid order.',
    build: (S, { order: o, user: u }) => {
      const a = o.shippingAddress || {}, count = (o.items || []).reduce((s, i) => s + (i.quantity || 1), 0);
      return {
        subject: 'New order ' + orderNo(o) + ' · ' + inr(o.totalPrice) + (a.city ? ' · ' + a.city : ''),
        preheader: [a.fullName || (u && u.name), count + (count === 1 ? ' item' : ' items'), o.isPaid === false ? 'not paid yet' : 'paid online'].filter(Boolean).join(', '),
        admin: true, why: 'Sent to the store owner for every new order.',
        blocks: [
          B.eyebrow('New order'),
          B.h1(inr(o.totalPrice) + ' from ' + (a.fullName || (u && u.name) || 'a customer')),
          B.facts([['Order', orderNo(o)], ['Placed', dayTime(o.createdAt)], ['Payment', o.isPaid === false ? 'Not paid yet' : paidBy(o)], ['Payment ID', o.paymentInfo && o.paymentInfo.id], ['Customer', (u && u.name) || a.fullName], ['Email', (u && u.email) || a.email], ['Phone', a.phone], ['Coupon', o.couponCode]]),
          B.button('Open the order', adminOrderLink(S, o)),
          B.h2('Items'), B.items(S, o.items, true), B.totals(o),
          B.h2('Ship to'), B.address(a),
          B.small('Paid orders go to Shiprocket on their own. You will get another email if the courier booking fails.'),
        ],
      };
    },
  },
  admin_order_cancelled: {
    label: 'Order cancelled by customer (to you)', audience: 'admin', when: 'When a customer cancels from My orders.',
    build: (S, { order: o }) => ({
      subject: 'Cancelled by customer: ' + orderNo(o) + (o.isPaid ? ' · refund ' + inr(o.totalPrice) + ' due' : ''),
      preheader: (o.shippingAddress && o.shippingAddress.fullName || 'The customer') + ' cancelled' + (o.cancellationReason ? ': ' + o.cancellationReason : '.'),
      admin: true, why: 'Sent to the store owner when a customer cancels.',
      blocks: [
        B.eyebrow('Order cancelled'),
        B.h1(orderNo(o) + ' was cancelled by the customer'),
        B.facts([['Customer', o.shippingAddress && o.shippingAddress.fullName], ['Reason', o.cancellationReason || 'None given'], ['Order total', inr(o.totalPrice)], ['Paid', o.isPaid ? 'Yes' : 'No']]),
        o.isPaid ? B.note('**Refund due:** refund ' + inr(o.totalPrice) + ' in the Razorpay dashboard, then mark the order **Refunded** in the admin panel. The customer then gets the refund email.', 'warn') : null,
        B.p('The stock has been put back and the courier booking has been cancelled.'),
        B.button('Open the order', adminOrderLink(S, o)),
      ],
    }),
  },
  admin_shipping_failed: {
    label: 'Courier booking failed (to you)', audience: 'admin', when: 'When Shiprocket refuses a paid order.',
    build: (S, { order: o, error }) => ({
      subject: 'Courier not booked: order ' + orderNo(o),
      preheader: String(error || 'Shiprocket refused the order.').slice(0, 120),
      admin: true, why: 'Sent to the store owner when a paid order could not be sent to Shiprocket.',
      blocks: [
        B.eyebrow('Shipping needs you'),
        B.h1('Order ' + orderNo(o) + ' is not booked with a courier'),
        B.p('Shiprocket did not accept this order, so no courier has been booked yet. The shop tries again every 30 minutes; fix the cause below or book it from the order page.'),
        B.quote(String(error || 'No reason given.')),
        B.facts([['Customer', o.shippingAddress && o.shippingAddress.fullName], ['Pincode', o.shippingAddress && o.shippingAddress.pincode], ['Order total', inr(o.totalPrice)]]),
        B.button('Open the order', adminOrderLink(S, o)),
      ],
    }),
  },
  admin_new_enquiry: {
    label: 'New message (to you)', audience: 'admin', when: 'When someone sends the enquiry form.',
    build: (S, { enquiry: e }) => ({
      subject: 'New ' + String(e.type || 'enquiry').toLowerCase() + ' enquiry from ' + e.name,
      preheader: String(e.message || '').slice(0, 120),
      admin: true, why: 'Sent to the store owner for every enquiry. Reply to this email to answer the customer directly.',
      blocks: [
        B.eyebrow('New enquiry · ' + enquiryRef(e)),
        B.h1(e.name + ' wrote to you'),
        B.facts([['From', e.name], ['Email', e.email, 'mailto:' + e.email], ['Topic', e.type], ['Sent', dayTime(e.createdAt)]]),
        B.quote(e.message),
        B.p('**Reply to this email** to answer ' + firstName(e) + ' directly, or open the enquiry in the admin panel.'),
        B.button('Open enquiries', S.url + '/admin-panel.html#/enquiries', true),
      ],
    }),
  },
};

function enquiryRef(e) { return 'ENQ-' + String((e && e._id) || '').slice(-6).toUpperCase(); }

/** render(kind, store, data) → { subject, preheader, html, text } */
function render(kind, S, data) {
  const t = TEMPLATES[kind];
  if (!t) throw new Error('No email template called ' + kind);
  return layout(S, t.build(S, data || {}));
}

/** the list the admin panel shows */
const catalogue = () => Object.keys(TEMPLATES).map(k => ({ kind: k, label: TEMPLATES[k].label, audience: TEMPLATES[k].audience, when: TEMPLATES[k].when, shipping: !!TEMPLATES[k].shipping }));

/* ── sample data for previews and test emails ── */
function sample(kind) {
  const now = Date.now();
  const order = {
    _id: '000000000000000000000000', orderNumber: 'ORD-SAMPLE-1001', createdAt: new Date(now - 2 * 864e5), isPaid: true, paymentMethod: 'Razorpay', paymentInfo: { id: 'pay_SAMPLE123' },
    items: [{ name: 'Karunguruvai Rice', selectedQuantity: '1kg', quantity: 2, price: 180, image: '' }, { name: 'Ragi Flour', selectedQuantity: '500g', quantity: 1, price: 120, image: '' }],
    itemsPrice: 480, discount: 0, taxPrice: 24, shippingPrice: 60, totalPrice: 564,
    shippingAddress: { fullName: 'Priya S', phone: '98765 43210', addressLine1: '12 Temple Street', city: 'Srivilliputhur', state: 'Tamil Nadu', pincode: '626125', email: 'priya@example.com' },
    courierService: 'Delhivery Surface', trackingNumber: '1234567890123', trackingUrl: 'https://shiprocket.co/tracking/1234567890123', estimatedDelivery: new Date(now + 3 * 864e5),
    deliveredAt: new Date(now), shipmentLabel: 'Courier could not reach you', cancellationReason: '',
  };
  const user = { name: 'Priya S', email: 'priya@example.com' };
  const enquiry = { _id: '0000000000000000000abc12', name: 'Priya S', email: 'priya@example.com', type: 'Bulk order', message: 'Hello, can you send 25 kg of Karunguruvai rice to Chennai for a family function next month?', createdAt: new Date(now) };
  return { order, user, by: 'customer', amount: 564, reference: 'rfnd_SAMPLE123', url: 'https://www.nanseiorg.in/reset-password.html?token=sample', minutes: 30, at: new Date(now), enquiry, error: 'Delivery pincode 999999 is not serviceable by any courier.' , _kind: kind };
}

module.exports = { render, catalogue, sample, storeInfo, TEMPLATES, esc, enquiryRef };
