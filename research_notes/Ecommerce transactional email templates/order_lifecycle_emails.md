# Order lifecycle transactional emails: how leading e-commerce companies design them (notes for a small Indian organic food shop)

Research scope note: about 17 search/fetch calls. Shopify's help pages, Klaviyo, Postmark, Omnisend, 17TRACK, Razorpay and CBIC/GST guides were reachable. I could NOT find text copies of real Amazon.in, Flipkart, Apple, Nykaa, FirstCry, Myntra emails or of Indian organic D2C brands' emails (Two Brothers, Organic India, The Whole Truth, Slurrp Farm, 24 Mantra, Pure & Sure). Email galleries mostly store them as images, and none of these brands publish their templates. Those gaps are listed explicitly below. Do not treat any brand subject line as verified unless it is cited.

## Q1. What subject lines do leading brands use for each lifecycle email?

### Takeaway
The best subject lines are plain and literal: they give the status plus the order number, sometimes the brand or product name, and rarely a light flourish ("is on its way"). Shopify's default shipping subject, "A shipment from order #1234 is on the way", is widely copied. Indian marketplaces' exact subject lines could not be verified from public sources.

### Cited Findings
**Order confirmation**
- Generic recommended pattern is "Order #123456 confirmed". Glossier uses "Order Confirmation #GL123456". Mejuri uses "Order #123456 confirmed". Little Sleepies uses "Hooray! Your Little Sleepies order #LS-123456 is confirmed!" (plus an emoji). Nugget uses "Adventures Await - Order #123456" — [Klaviyo, transactional email best practices](https://www.klaviyo.com/blog/transactional-email-best-practices)
- A merchant-oriented Shopify guide gives the sample subject "Order {{ name }} confirmed — thank you, {{ customer.first_name }}". That guide does not confirm it is the factory default — [SyncTrack](https://synctrack.io/blog/shopify-order-confirmation-email/)
- Mailjet advises a specific subject (for example, naming the product) over a generic "Order Confirmation" — [Mailjet, designing transactional templates](https://www.mailjet.com/blog/email-best-practices/design-transactional-email-templates/)
- Postmark says not to repeat the company name if the From name already shows it, and to avoid leading with the order number because it "isn't human-readable" (put it at the end if needed). Use unique details instead: price, product, or month/year. Its examples are "Your purchase for $19.99", "Your purchase of rechargeable batteries" and "Your May 2016 receipt for $19.99". It also says to state payment status (received or needed) in the subject or preheader — [Postmark, receipt and invoice best practices](https://postmarkapp.com/guides/receipt-and-invoice-email-best-practices)
- Conflict to note: Klaviyo's and Shopify's examples put the order number in the subject, and Postmark advises against leading with it. Omnisend found 5 of 10 good shipping emails put the order number in the subject — [Omnisend, shipping confirmation examples](https://www.omnisend.com/blog/shipping-confirmation-email-examples/)

**Shipped / dispatched**
- Shopify's default is "A shipment from order {{ name }} is on the way" (renders as "A shipment from order #9999 is on the way"). This is reported by third parties (Sledge, Omnisend), not by Shopify's own docs — [Sledge](https://sledge-app.com/blog/shipping-confirmation-email-template/); [Omnisend](https://www.omnisend.com/blog/shipping-confirmation-email-examples/). Klaviyo also uses it as its generic example — [Klaviyo](https://www.klaviyo.com/blog/transactional-email-best-practices)
- Real subjects collected by Omnisend:
  - Elgato: "Your Elgato order 123456 has been shipped"
  - Tushy: "Your TUSHY Has Shipped! Order 1234567"
  - Margin: "A shipment from order OMW15946 is on the way" (the unchanged Shopify default)
  - Nike: "Your Nike gear has shipped"
  - Gap: "Your order is arriving soon."
  - Aesop: "Your order has been shipped"
  - Anker SOLIX: "Your order R010901141941S has already been shipped."
  - Therabody: "Good News! Your Order US123456 is On its Way"
  - Lyka: "Krypto's first order arrives tomorrow!"
  - Milk Bar: "Before your gift arrives"

  Source: [Omnisend](https://www.omnisend.com/blog/shipping-confirmation-email-examples/)
- Mejuri sends "Your Mejuri order #123456 is ready to ship", a pre-ship or "packed" stage. Manucurist sends "Your Manucurist order 123456 is on its way" — [Klaviyo](https://www.klaviyo.com/blog/transactional-email-best-practices)
- 17TRACK's template subject is "Your package is on its way", with the preheader "Track the package for order [Order Number]." — [17TRACK](https://www.17track.net/en/blog/shipping-notification-email-templates-for-in-transit-out-for-delivery-and-delivered)

**Out for delivery**
- Little Sleepies: "Your LS order LS-123456 is out for delivery" — [Klaviyo](https://www.klaviyo.com/blog/transactional-email-best-practices)
- 17TRACK template: "Your package is out for delivery", with the preheader "Check tracking for the latest delivery details." — [17TRACK](https://www.17track.net/en/blog/shipping-notification-email-templates-for-in-transit-out-for-delivery-and-delivered)

**Delivered**
- 17TRACK template: "Your package was marked as delivered", with the preheader "See the delivery details or get help finding your package." — [17TRACK](https://www.17track.net/en/blog/shipping-notification-email-templates-for-in-transit-out-for-delivery-and-delivered)
- Little Sleepies uses "Your LS order LS-123456 is here!" for a shipping/arrival message — [Klaviyo](https://www.klaviyo.com/blog/transactional-email-best-practices)

**Shopify subjects as rendered by a third party (Japanese-language store)**
- A Japanese Shopify blog lists these defaults in translation:
  - "Order number {{ name }} has been shipped"
  - "Shipping update for order number {{ name }}"
  - "Order number {{ name }} is being delivered."
  - "Return label for order number {{ order.name }}"
- These are translations of the Japanese locale, NOT the English defaults — [EC Penguin](https://ec-penguin.com/en/blogs/shopify/delivery-notifications-default)

### Inferences
- A safe house style, modelled on Shopify, Klaviyo and Mejuri: "[Status phrase] – order #NS1234". For example:
  - "Order #NS1234 confirmed"
  - "Payment received for order #NS1234"
  - "Your order #NS1234 is packed"
  - "Your order #NS1234 is on its way"
  - "Out for delivery today: order #NS1234"
  - "Delivered: order #NS1234"
  - "Refund of ₹540 initiated for order #NS1234"
- Following Postmark, put the rupee amount in refund and payment subjects, since money is what people search their inbox for.
- Emoji appear in US DTC subjects (Little Sleepies). The user's "no AI look / no emoji" preference argues for leaving them out.

### Gaps
- Amazon.in, Flipkart, Apple, Nykaa, FirstCry and Myntra subject lines: no public text source found. Search results only gave help-centre text and scam warnings. Flipkart sends out-for-delivery alerts by SMS per its FAQ, so its email wording may differ. To get real examples, collect them from your own inbox.
- Indian organic and food D2C brands (Two Brothers, Organic India, The Whole Truth, Slurrp Farm, 24 Mantra, Pure & Sure): no transactional email examples found online. Milled.com indexes marketing campaigns, not transactional mail.
- Shopify's English default subjects for out-for-delivery, delivered, cancelled and refund could not be confirmed from a primary source. Check them with "Revert to default" in any Shopify admin.

## Q2. What sections appear, and in what order? (Per-email blueprints for emails 1–11)

### Takeaway
Across sources the common order is: logo, status headline, one-line summary, primary button, order number and date, item list (image, name, quantity, price), price breakdown, payment method, address, ETA, help/contact, footer. Transactional content stays on top, and anything promotional (at most about 20%) goes below it.

### Cited Findings
- Klaviyo's essential order confirmation content: order number, payment method, name, quantity and photo of each item, and a billing summary with a price breakdown. It also suggests an order timeline that links to the tracking page — [Klaviyo, order confirmation tips](https://www.klaviyo.com/blog/order-confirmation-email-tips-examples)
- Klaviyo's 80/20 rule for shipping emails: at least 80% transactional content, at most 20% marketing — [Klaviyo, shipping confirmation best practices](https://www.klaviyo.com/uk/blog/shipping-confirmation-email-template-examples)
- Klaviyo says to lead with order details, put help options near them and offer more than one channel, put social links in the footer, and place recommendations below the order details. It warns that some regulations prohibit marketing content in transactional emails — [Klaviyo](https://www.klaviyo.com/blog/transactional-email-best-practices)
- Postmark's receipt checklist order:
  1. Order info: line items with prices, taxes, total, order ID with a link to view the order, and text and PDF versions
  2. Payment and billing: purchaser, amount, payment method, billing address, tax ID
  3. Path to report a problem, and a feedback request
  4. Related content and offers (relevant only)
  5. Contact: website, support email, reply-to, phone
  6. Thanks

  It also recommends a one-sentence payment summary near the top that can double as the preheader, for example "$29.00 was billed to your Visa ending in 1234 by Acme Inc. for your purchase of Anvils." — [Postmark](https://postmarkapp.com/guides/receipt-and-invoice-email-best-practices)
- ActiveCampaign's core content: items purchased, total paid, payment method used, and delivery timeline — [ActiveCampaign](https://www.activecampaign.com/blog/transactional-email)
- Twilio warns that a receipt with no next step becomes a "dead-end email" and should include a clear next action — [Twilio](https://www.twilio.com/en-us/resource-center/Ultimate-guide-Effective-Transactional-Emails)
- Omnisend's tallies from 10 well-regarded shipping emails: 8/10 tracking button or clickable tracking number, 4/10 delivery date, 5/10 carrier name, 7/10 products with pictures, 4/10 split-shipment note, 10/10 support contact. Only Gap had recommendations, and they came last — [Omnisend](https://www.omnisend.com/blog/shipping-confirmation-email-examples/)
- Per-brand shipping structures (all from [Omnisend](https://www.omnisend.com/blog/shipping-confirmation-email-examples/)):
  - Elgato: ETA card, "In transit" status, progress bar, Track button, order/tracking/carrier lines, split-shipment note, order summary
  - Gap: expected date, address, Track button, items (photos, variants, quantities), "being processed" items, missing-package help, "delivered early" note, then recommendations
  - Aesop: doubles as a full receipt, with addresses, payment and shipping method, and cost breakdown
  - Margin: sets the expectation that "tracking may lag"
  - Milk Bar: perishable notice plus a "Storage & Serving Tips" button. Most relevant to a food shop.
- Myntra's order confirmation reportedly includes delivery date, price breakup, a 1–5 rating prompt, and "View order" and "Track order" buttons. Its delivered email includes a feedback request and a loyalty banner near the end. Both come via third-party descriptions — [Wati](https://www.wati.io/en/blog/order-confirmation/); [Uplers](https://email.uplers.com/blog/best-transactional-email-designs/)
- Nykaa Fashion's FAQ says that once an order is dispatched the customer gets an email and SMS with the tracking number and the courier company's name — [Nykaa Fashion FAQ](https://intl.nykaafashion.com/pages/faqs-order-related)
- FirstCry sends invoices by email after delivery — [FirstCry contact page](https://www.firstcry.com/contactus)
- Shiprocket's buyer notifications (email and SMS) trigger on packed, shipped, out for delivery, delivered, arriving early, and shipment delay. They start once the courier picks up the order — [Shiprocket](https://www.shiprocket.in/features/email-sms-notification/)
- 17TRACK out-for-delivery guidance: don't send if a newer event shows the order was delivered or a delivery was attempted. Route attempted deliveries and holds to messages with the right next step. Send a separate delay message with a revised estimate only if one is known — [17TRACK](https://www.17track.net/en/blog/shipping-notification-email-templates-for-in-transit-out-for-delivery-and-delivered)
- Razorpay refund timelines in business days: UPI 2–7, cards 5–10, netbanking 2–10, wallets instant to 3. Refunds go back to the original method. If a refund hasn't arrived after 7 days it may have failed and need to be re-initiated — [Razorpay, why refunds take time](https://razorpay.com/blog/why-do-refunds-take-time/). Conflict: another Razorpay post says UPI/wallet refunds take 1–3 business days, and Razorpay offers paid Instant Refunds for UPI and netbanking — [Razorpay, refund process](https://razorpay.com/blog/payment-gateway-refund-process)
- GST invoice content is governed by CGST Rule 46 (supplier name, address and GSTIN, invoice number and date, HSN, taxable value, tax rate and amount, place of supply, and so on). Summaries disagree on the field count (16, 17 or 18), so use CBIC's text as the authority — [CBIC Rule 46](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html); [Tally](https://tallysolutions.com/gst/gst-invoice-format-mandatory-fields-rules-and-examples-for-businesses/). E-invoicing applies to B2B, not B2C — [IndiaPost guide](https://indiapost.org/gst-invoice-format)
- Postmark: attach a printable PDF receipt or invoice, mention it in the body, include both parties' legal names and addresses and tax IDs, and explain how the charge will appear on the card or bank statement — [Postmark](https://postmarkapp.com/guides/receipt-and-invoice-email-best-practices)

### Inferences (synthesised blueprints; the structure is drawn from the sources above, the India-specific details are my adaptation)

**1. Order confirmation / order placed**
- Subject: "Order #NS1234 confirmed"
- Preheader: "₹1,240 paid by UPI. We'll pack it within 1–2 days."
- Order of sections:
  - Logo
  - Headline: "Thank you, Priya. Your order is confirmed."
  - Optional 4-step tracker
  - Order number and date
  - "View order" button
  - Items (image, name, pack size such as 500 g, quantity, line price)
  - Breakdown: subtotal, discount/coupon, shipping, GST included, total
  - Payment method (UPI / card ending / netbanking, Razorpay payment ID)
  - Delivery address and phone
  - Expected dispatch/delivery window
  - Help (WhatsApp/phone/email, "reply to this email")
  - Footer (legal name, address, GSTIN, policy links)
- Because the shop has no COD, a confirmation email should only go out after payment is captured. That way the "order placed" and "payment received" emails can be merged, which avoids Postmark's "redundant emails" mistake.

**2. Payment received / failed / pending**
- If merged with the confirmation, only the failure/pending email remains.
- Subject: "Payment not completed for order #NS1234"
- Preheader: "No money was taken. Your basket is saved for 24 hours." Wording depends on Razorpay status. If the amount was debited but the order failed, say it will auto-refund to source and give the UPI timeline.
- Sections: what happened, the amount, a "Complete payment" button (a payment link), when the order will auto-cancel, and help.
- Postmark says payment status belongs in the subject or preheader.

**3. Packed / ready to ship**
- Optional. Mejuri ("ready to ship") and Shiprocket ("Order packed") send it, but Shopify has no default "packed" email.
- Worth sending only if dispatch takes more than about a day after the order.

**4. Shipped / dispatched**
- Subject: "Your order #NS1234 is on its way"
- Preheader: "Shipped with Delhivery, AWB 1234567890. Expected by Thu, 12 Dec."
- Sections:
  - Headline
  - ETA
  - Tracker (Placed ✓, Packed ✓, Shipped ●, Out for delivery, Delivered)
  - "Track your order" button
  - Courier name, AWB (copyable text), and a note that tracking can take up to 24 hours to update (the Margin pattern)
  - Items in this shipment, plus a split-shipment note if relevant
  - Address
  - Storage/handling tips for perishables (the Milk Bar pattern)
  - Help, footer

**5. Out for delivery**
- Short: "Arriving today", with courier, AWB, and the track button.
- Remind the customer to keep their phone reachable, since Indian couriers call or need an OTP. Don't send it if a newer event already exists (17TRACK).

**6. Delivered, plus a review follow-up**
- Subject: "Delivered: order #NS1234"
- Sections: confirmation, "Not received it? / damaged or wrong item?" help with the 7-day replacement window and a "Request replacement" button, then storage tips.
- Send the review request separately a few days later, after the customer has used the product (Klaviyo).

**7. Delivery failed / attempted / RTO**
- Subject: "Delivery attempt missed for order #NS1234"
- Sections: the courier's reason, the next attempt date, an action (confirm address/phone, reschedule), and the deadline before the parcel returns to the shop.
- RTO version: "Your order #NS1234 is being returned to us". Explain the refund or re-ship options and the timeline.
- Built from the 17TRACK principle (attempted deliveries go to a message with a next step) and Shiprocket's "delay" trigger. No named-brand example found.

**8. Cancelled**
- Three variants with the same layout:
  - By customer: "Your order #NS1234 has been cancelled"
  - By shop: give the reason, e.g. out of stock
  - Auto-cancel unpaid: "payment wasn't completed, nothing was charged"
- Sections: reason, items, refund amount and method with the timeline (if paid), "Shop again" or "Contact us".

**9. Refund initiated / completed**
- Subject: "Refund of ₹540 initiated for order #NS1234"
- Sections: amount, original method (UPI/card ending), date initiated, Razorpay refund ID, expected timeline (UPI 2–7 business days; cards 5–10), and what to do if it hasn't arrived after the window.
- Completed version: "₹540 refunded to your UPI account". Include the bank reference if available.

**10. Replacement (7-day, damaged/wrong item)**
Send at four stages, sharing one layout with the stage named in the headline:
1. Request received: "We've received your replacement request for #NS1234" (photos received, review time)
2. Approved: pickup or no-pickup instructions, packing steps (Shopify's return-label email uses a three-step "pack, attach label, hand to carrier" list)
3. Picked up
4. Replacement shipped (reuse email 4 with the new AWB)

**11. GST invoice**
- Attach a PDF tax invoice to the delivered email or to a dedicated "Invoice for order #NS1234" email. FirstCry sends invoices after delivery.
- Alternatively, attach it to the confirmation and also offer it as a link on the account/order page.
- Invoice fields per Rule 46. Show the legal name and GSTIN in the email footer too.

### Gaps
- No verified section-by-section text of Amazon.in, Flipkart or Apple emails. Myntra details come from secondary blogs, and the Loop Returns swipe file held only an image.
- No primary source found on Indian couriers' NDR/RTO customer email wording. Shiprocket's page doesn't list NDR/RTO as customer email triggers.
- No authoritative source on whether GST invoices must be emailed. The only finding is that FirstCry does it after delivery.

## Q3. What do Shopify's default notification templates contain?

### Takeaway
Shopify's order-processing customer notifications are: order confirmation, shipping confirmation, shipping update, out for delivery, delivered, order canceled and order refund. Separate notifications cover local delivery and pickup. The shipping and delivery templates share one skeleton: headline, status line, "View your order" button, store link, tracking number block, items in the shipment, footer.

### Cited Findings
- When each order-processing notification triggers:
  - Order confirmation: when the order is placed
  - Shipping confirmation: when the order is fulfilled; the merchant can untick "Notify customer"
  - Shipping update: when tracking is added or changed on a fulfilled order
  - Out for delivery and Delivered: when the carrier or fulfillment app reports the event (timing varies by carrier)
  - Order canceled, Order refund: when each happens; the merchant can opt out per event
  - Local delivery uses its own delivery confirmation email, and out-for-delivery/delivered don't apply to it

  Source: [Shopify Help Center, customer notifications](https://help.shopify.com/en/manual/fulfillment/setup/notifications/customer-notifications)
- Notifications cover "orders, shipping, and account events", can be branded with a logo and colours, use Liquid variables, and include exchange/return workflows. SMS order confirmations go to customers who give a phone number, in supported countries — [Shopify Help Center, email templates](https://help.shopify.com/en/manual/fulfillment/setup/notifications/email-templates)
- The order confirmation body branches by delivery type. The default shipping branch reads "We're getting your order ready to be shipped. We will notify you when it has been sent."; pickup and local-delivery branches have their own text — [Shopify Community snippet](https://community.shopify.com/t/change-currency-format-in-emails/365855) (community post, may not match the current default)
- If a merchant customises the order confirmation, shipping confirmation or shipping update templates, Shopify can no longer insert the order status page link automatically, so it has to be added in Liquid — [Shopify Help, customizing templates](https://help.shopify.com/en/manual/fulfillment/setup/notifications/customizing-notification-template) (via search snippet)
- Default template blocks, from a Japanese-locale walkthrough (subject wording is translated):
  - Shipping confirmation: headline "{{ shipment_name }} is in transit", "You can use your tracking number to check the status of your delivery", estimated delivery date, "View your order" button, store link, tracking number block, items in shipment, footer with contact email
  - Shipping update: "Delivery status updated", "The following items have been updated with the new delivery information"
  - Out for delivery: expected date, "Track shipment" button, items. Headlines change for partial shipments, e.g. "Some items in your order are being delivered"
  - Delivered: help line ("not received your package? let us know") with a contact link, "View order" button, tracking number, items
  - Return label: "Print return label" button plus three steps (pack items, attach label over the old one, hand to carrier)

  Source: [EC Penguin](https://ec-penguin.com/en/blogs/shopify/delivery-notifications-default)
- Shipping confirmation is only sent if the order has a customer email, and it is disabled for pickup orders — [Omnisend](https://www.omnisend.com/blog/shipping-confirmation-email-examples/); [Zapiet](https://support.zapiet.com/en/articles/6279844-email-notifications)

### Inferences
- Shopify's design choice worth copying: one template skeleton reused for every shipping state, with only the headline and status line changing, plus partial-shipment wording. This keeps a small shop's template set manageable.

### Gaps
- The English default subjects and body text for order confirmation, cancelled and refund could not be fetched from a primary source; Shopify's help page doesn't print them. Shopify also has payment-related notifications (payment error, pending payment success, draft order invoice, payment reminders) that were not confirmed in this research.

## Q4. Which emails include a progress/timeline tracker?

### Takeaway
Trackers mostly appear in shipping-stage emails (Elgato's progress bar). Klaviyo also recommends an order timeline in the confirmation, linked to the tracking page. No source quantified how common trackers are.

### Cited Findings
- Elgato's shipping email has an ETA card, an "In transit" status and a progress bar filled about halfway. Anker SOLIX sends a separate email per stage (about to ship, shipped, delivered) — [Omnisend](https://www.omnisend.com/blog/shipping-confirmation-email-examples/)
- Klaviyo: "include an order timeline in your confirmation email… link it back to your order tracking page" — [Klaviyo](https://www.klaviyo.com/blog/order-confirmation-email-tips-examples)

### Inferences
- A 4–5 step tracker (Placed → Packed → Shipped → Out for delivery → Delivered) is a natural shared component for emails 1, 3, 4, 5 and 6, with the current step highlighted. Build it as an HTML table rather than an image so it renders in Gmail and Outlook.

### Gaps
- No data on how much trackers reduce "where is my order" queries or improve satisfaction.

## Q5. Common mistakes and best practices (Postmark, Klaviyo, Mailjet, Twilio, 17TRACK)

### Takeaway
Be specific and scannable. Make support easy to reach. Never let promotion displace order facts. Avoid redundant emails. Include tax and legal details plus a printable invoice. Validate tracking links before sending.

### Cited Findings
- Postmark's mistakes list:
  - missing legal/tax details
  - hard-to-find support
  - not explaining the statement descriptor
  - no printer-friendly version
  - no line items in the body
  - redundant invoice + payment + receipt emails in quick succession
  - irrelevant cross-sells

  Postmark also recommends a support-backed reply-to address and a plain-text version — [Postmark](https://postmarkapp.com/guides/receipt-and-invoice-email-best-practices)
- Klaviyo's mistakes: subject lines too clever or promotional, product grids or discount codes pulling attention, recommendations or social CTAs above order details, sender details that don't identify the business. Klaviyo also says to send from your own domain with a clear sender name — [Klaviyo](https://www.klaviyo.com/blog/transactional-email-best-practices)
- Klaviyo: send the confirmation immediately, and wait until delivery and use before requesting a review — [Klaviyo, post-purchase](https://www.klaviyo.com/blog/keep-buyers-engaged-post-purchase)
- 17TRACK: hold the email or fall back to the order-status link if the tracking URL fails validation. Attribute "delivered" to the carrier ("marked as delivered") and add a "can't find it?" help path — [17TRACK](https://www.17track.net/en/blog/shipping-notification-email-templates-for-in-transit-out-for-delivery-and-delivered)
- Twilio: avoid dead-end receipts; give a next step — [Twilio](https://www.twilio.com/en-us/resource-center/Ultimate-guide-Effective-Transactional-Emails)
- Phishing context: scam "your order has shipped" emails are common, and customers are advised to verify by logging in rather than clicking — [Romance Scams Now FAQ](https://romancescamsnow.com/dating-scams/faq-items/scam-faq-your-order-has-arrived-shipping-status-scam)

### Inferences
- To look trustworthy against phishing: a consistent From name, a domain the customer recognises, the real order number and items, and no urgency language. Also set up SPF/DKIM/DMARC (a standard practice; not sourced here).
- Under the user's "no AI look" rule, the Postmark/Klaviyo plain-and-specific approach fits better than playful DTC copy.

### Gaps
- Litmus and Really Good Emails pages were not fetched within the tool budget, so their specific guidance is missing.

## Q6. Benchmarks: open rates and what customers look for

### Takeaway
Shipping confirmations are the most-opened automated email, at about 62–63%. Order confirmations sit around 48–58%, roughly 1.5× campaign emails. Shipping emails also get the highest click-through, because people click to track.

### Cited Findings
- Omnisend 2025 dataset (470M automated sends, 27,000+ brands):

  | Email | Open rate | CTR | Conversion |
  |---|---|---|---|
  | Shipping confirmation | 62.67% | 16.01% | 2.19% |
  | Order confirmation | 57.91% | 8.36% | 1.61% |
  | Order follow-up | 47.70% | — | — |
  | Customer feedback | 49.17% | — | — |

  Source: [Omnisend benchmarks](https://www.omnisend.com/blog/email-marketing-benchmarks/)
- Sendtric 2026 averages: order confirmation 48.04%, shipping confirmation 62.47%, against a 36.92% average across all emails — [Sendtric](https://www.sendtric.com/average-email-open-rates-by-industry-in-2026/) (via search snippet)
- Unific estimates order confirmation opens at 60–70% depending on industry — [Unific](https://www.unific.com/blog/kpis-for-transactional-emails). Shno's 70–90% claim is unverified secondary aggregation — [Shno](https://www.shno.co/marketing-statistics/transactional-email-statistics)
- Klaviyo 2026: post-purchase flows average a 5.1% click rate and $2.77 revenue per recipient. Email is consumers' top customer service channel. 31% of US consumers prefer service updates by text, and 16% of Europeans prefer WhatsApp — [Klaviyo](https://www.klaviyo.com/blog/transactional-email-best-practices)
- Nykaa offers tracking updates on WhatsApp — [Nykaa shipping policy](https://www.nykaa.com/shipping-policy)

### Inferences
- Since the shipping email has the highest CTR, the tracking button there is the most valuable link in the whole lifecycle. The courier/AWB block and the button should sit above the fold.
- Indian customers often expect WhatsApp/SMS alongside email (Nykaa, Flipkart). The email set should complement those channels, not replace them.
- Open-rate figures are vendor data with Apple Mail Privacy Protection inflation. Treat them as directional.

### Gaps
- No India-specific benchmark for transactional email open rates found.
- No survey data found on which fields Indian customers look for first (ETA vs AWB vs amount).
