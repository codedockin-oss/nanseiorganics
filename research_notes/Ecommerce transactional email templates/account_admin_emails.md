# Account, Re-engagement and Store-Owner (Admin) Emails: How Leading E-commerce Brands Design Them

Scope: notes for a small Indian organic food shop (online payment via Razorpay only, no COD, 7-day replacement for damaged or wrong items). One section per email type, then two cross-cutting sections: transactional vs marketing classification, and benchmark data. Research done Dec 2026. Most performance data comes from email vendors (Klaviyo, Omnisend) studying their own customers, so treat it as directional, not independent.

Overall gap: I could not retrieve verified, first-hand subject lines from Amazon.in, Flipkart, Nykaa, FirstCry or Indian D2C food brands. Searches returned only generic Western "subject line list" blogs. Any subject lines below marked "(inference)" are proposed wording, not observed examples.

---

## 1. Welcome / account created (and email verification)

### Takeaway
Welcome emails are among the most-opened and highest-converting automated emails. Send one immediately on sign-up. If you verify email, keep the verification link separate, short-lived and the only CTA.

### Cited Findings
- Klaviyo's 2025 email benchmarks put the average welcome email open rate at 51%. Top-performing welcome emails reach about 15% click rate and nearly 10% placed-order rate. — [Klaviyo blog: converting welcome emails](https://www.klaviyo.com/blog/converting-welcome-emails)
- Klaviyo's 2026 Omnichannel Benchmarks give the welcome series a 6.5% average click rate. The top 10% reach 13.3% click rate and $13.27 revenue per recipient. — [Klaviyo blog: converting welcome emails](https://www.klaviyo.com/blog/converting-welcome-emails); [Klaviyo abandoned cart benchmarks](https://klaviyo.com/blog/abandoned-cart-benchmarks) (the 6.5% welcome click rate is cited alongside the 6% cart figure)
- Klaviyo warns that open rates have been less reliable since Apple's iOS 15 Mail Privacy Protection, so clicks and orders are the sturdier metrics. — [Klaviyo blog](https://www.klaviyo.com/blog/converting-welcome-emails) (as summarised in search results)
- Omnisend's 2026 report gives welcome emails a 2.11% conversion rate (2024 edition: 2.02%). — [Omnisend 2026 ecommerce marketing report](https://www.omnisend.com/2026-ecommerce-marketing-report)
- Omnisend reports welcome emails earn $6.16 revenue per send, second only to back-in-stock ($9.14). — [Omnisend email marketing benchmarks](https://www.omnisend.com/blog/email-marketing-benchmarks/)
- Welcome and abandoned-cart messages together produced 76% of automation-driven orders in Omnisend's data. Those two flows were about 2% of email sends but 30% of email-driven revenue. — [Omnisend 2025 ecommerce marketing report](https://www.omnisend.com/2025-ecommerce-marketing-report/)
- Conflicting figure: one Omnisend source reports a 52.98% click-to-conversion rate for welcome emails, while an Omnisend benchmark table shows 11.19%. These use different denominators, so don't compare them directly. — [Omnisend 2025 report](https://www.omnisend.com/2025-ecommerce-marketing-report/); [Omnisend benchmarks](https://www.omnisend.com/blog/email-marketing-benchmarks/)

### Inferences
- Treat the account-created email as transactional: confirm the account, show the email address it's tied to, and link to "My account / Orders / Track order". A soft brand introduction is fine, but a discount or newsletter push makes it marketing (see the classification section).
- Suggested order: logo → "Welcome to [Shop], [First name]" → one line on what the account does (track orders, reorder, wishlist) → primary CTA "Start shopping" or "Go to my account" → short trust strip (organic sourcing, Razorpay secure payment, 7-day replacement for damaged or wrong items) → support contact → footer.
- If email verification is used, send it as its own email: subject "Verify your email for [Shop]", one button, an expiry line ("This link expires in 24 hours"), and "If you didn't create an account, ignore this email". The expiry period is my assumption; no source gave a specific window for verification links.
- Proposed subjects (inference): "Welcome to [Shop], [Name]" or "Your [Shop] account is ready". Preheader: "Track orders, save your favourites and reorder in one tap."

### Gaps
- No verified Shopify default wording for "Customer account invite" or "Customer account welcome". Shopify's help pages I fetched didn't list account templates.
- No India-specific welcome email open-rate data.

---

## 2. Password reset link

### Takeaway
Use a clear, branded subject, one obvious button holding a tokenised link, a stated expiry, a "didn't request this?" reassurance, and never a password in the email. Respond the same way whether or not the account exists.

### Cited Findings
- Subject examples from real brands: "Reset your Stripe password", "Reset password instructions" (Gusto), "Your Ulta Beauty password reset request", "Patreon Password Reset". — [Postmark: password reset email best practices](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Put the long token URL behind a button or link rather than showing it raw. Make the CTA large and obvious (Wistia's centred button is the example). — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Expire the link, say in the email when it expires, and include a direct link to request a new one if it has lapsed. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Include a reassuring line for people who didn't ask for the reset. Gusto explains what the email means in both cases. Airbnb adds an "I didn't make this request" action. For high-security systems, offer one-click invalidation of the link. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Optionally show who started the request: OS or browser, or IP address and approximate location. Postmark says this builds trust for some audiences but isn't universally useful. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Never send a password in plain text; Postmark calls it a major vulnerability. Avoid phishing-looking emails with sloppy text or awkward random URLs, and keep brand details recognisable. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Don't confirm or deny that an account exists. Always send to the address entered: reset instructions if an account exists, otherwise a "no account found with this email" message. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Send a confirmation email after the password is changed, and give an easy route to support for security concerns. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Reply-to: a real support address helps, but for high-security cases no-reply may be safer, because a reply would quote the reset URL to support staff. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)
- Transactional mail such as password resets doesn't need the one-click unsubscribe header required of bulk marketing mail, but it still needs SPF, DKIM and DMARC authentication. — [AWS Messaging blog: bulk sender changes at Yahoo/Gmail](https://aws.amazon.com/blogs/messaging-and-targeting/an-overview-of-bulk-sender-changes-at-yahoo-gmail/); [Twilio SendGrid FAQ](https://sendgrid.com/en-us/blog/gmail-yahoo-updates-faq)

### Inferences
- Suggested order: logo → "Reset your password" → "We received a request to reset the password for [masked email]." → button "Reset password" → "This link expires in [60 minutes] and can be used once." → "Didn't request this? You can ignore this email; your password won't change." → device/time line (optional) → support contact.
- Keep the email plain (no product images or promotions) so it reads as security mail, not marketing.
- Postmark gives no specific expiry window. 15–60 minutes is common practice, but that's my inference, not something the sources state.

### Gaps
- No source gave a recommended expiry duration.
- No retrieved Amazon.in or Flipkart reset email examples. Indian marketplaces mostly use OTP rather than links, but I didn't verify that.

---

## 3. Password changed / security alerts (new sign-in, email changed)

### Takeaway
Send immediately after a password change, email or phone change, or a sign-in from a new device. Show what changed, when, and on which device or location. Give a clear "this wasn't me" route to secure the account.

### Cited Findings
- Standard security notification triggers: login from a new device or location, suspicious attempts or lockouts, password change confirmation, MFA changes, security setting updates, and email address or phone number changes. — [MailChannels: security notifications](https://blog.mailchannels.com/security-notifications-alerts-account-activity-emails/)
- Security mail should go out immediately and be authenticated with SPF, DKIM and DMARC so mailbox providers can tell it isn't spoofed. — [MailChannels](https://blog.mailchannels.com/security-notifications-alerts-account-activity-emails/)
- Clerk's new sign-in alert shows device type, OS, IP address, approximate location and sign-in method, and may include a button to sign out the unrecognised session. — [Clerk docs: unauthorized sign-in](https://clerk.com/docs/guides/secure/best-practices/unauthorized-sign-in)
- Google asks users to check the device, time and location, with a "No, secure account" action if they don't recognise the activity. — [Google Account Help: respond to security alerts](https://support.google.com/accounts/answer/2590353?hl=en)
- IP-based location isn't always precise, so alerts shouldn't present it as certain ("near Bengaluru, India" rather than an exact place). — [Tabular: sign-in alert templates](https://tabular.email/blog/sign-in-alert-email-templates)
- Sign-in alerts complement MFA and other controls; they don't replace them. — [Okta Help: sign-on notifications](https://help.okta.com/en-us/content/topics/security/healthinsight/notifications-signon.htm)
- Zoho sends a "New sign-in to your Zoho account" alert as a standard practice. — [Zoho Accounts FAQ](https://help.zoho.com/portal/en/kb/accounts/faqs-troubleshooting/faqs/security/articles/new-sign-in-to-your-zoho-account-alert)
- Postmark recommends a confirmation email after any password reset so the owner can verify the change. — [Postmark](https://postmarkapp.com/guides/password-reset-email-best-practices)

### Inferences
- Password changed: subject "Your [Shop] password was changed". Body: "Your password was changed on [date, time IST] from [browser on device]." Then "If this was you, no action is needed." Then "If not, reset your password now" (button) and contact support.
- Email changed: send to the old address as well as the new one, with a revert or secure-account link in the old-address copy. This is common practice (Google and others do it), but no source retrieved here documents it explicitly.
- A small shop probably only needs a new sign-in alert for admin accounts, not every customer login, to avoid alert fatigue. That's my inference.

### Gaps
- No retrieved source covered notifying the previous address after an email change.

---

## 4. Abandoned cart / checkout reminder

### Takeaway
Usually 1–3 emails. The first goes out within about 1–4 hours, the second around 24 hours, the third at 48–72 hours. Discounts are optional and best saved for later emails or high-value carts. In many jurisdictions this flow is treated as marketing or legitimate-interest mail, so include unsubscribe and respect consent.

### Cited Findings
- Baymard's average documented cart abandonment rate is 70.22%, from 50 studies (2006–2025), updated 28 Oct 2026. — [Baymard Institute](https://baymard.com/lists/cart-abandonment-rate)
- Baymard's top abandonment reasons (excluding "just browsing"): extra costs too high 40%; delivery too slow 20%; didn't trust the site with card details 19%; account creation required 18%; checkout too long or complicated 17%; site errors 17%; returns policy unsatisfactory 13%; couldn't see total cost upfront 12%; card declined 10%; not enough payment methods 9%. 42% of US shoppers abandoned because they were just browsing. — [Baymard](https://baymard.com/lists/cart-abandonment-rate)
- Klaviyo 2026 abandoned cart benchmarks (110,000+ customers): email revenue per recipient (RPR) $6.77 average, $13.70 top 10%; email click rate 6.0% average, 11.3% top 10%. SMS RPR $4.48 and click rate 10.3%. No open rate or placed-order rate was published. — [Klaviyo: abandoned cart benchmarks](https://www.klaviyo.com/marketing-resources/abandoned-cart-benchmarks)
- Klaviyo's illustrative sequence: email after 2–4 hours; SMS with discount after 24 hours; final message after 48 hours with alternative products or a feedback request. Three messages is a "common sequence". — [Klaviyo](https://www.klaviyo.com/marketing-resources/abandoned-cart-benchmarks)
- Klaviyo says discounts aren't required and can train shoppers to wait for one; reserve incentives for high-value carts. — [Klaviyo](https://www.klaviyo.com/marketing-resources/abandoned-cart-benchmarks)
- Third-party guides commonly recommend the first email within about 1 hour, the second within 24 hours and the third at 48–72 hours. — search summary of [WooCommerce blog](https://woocommerce.com/es/posts/abandoned-cart-emails/) and [Attribuly](https://attribuly.com/blogs/abandoned-cart-timing-cohort-benchmarks-templates/). Klaviyo (2–4 h) and these guides (1 h) differ.
- Omnisend's 2026 abandoned cart conversion rate is 1.72% (older Omnisend page: 1.51%). Revenue per send is $3.59. — [Omnisend 2026 report](https://www.omnisend.com/2026-ecommerce-marketing-report); [Omnisend benchmarks](https://www.omnisend.com/blog/email-marketing-benchmarks/)
- A widely repeated "3.33% recovery rate (Klaviyo)" comes from a competing vendor's dev.to posts and couldn't be confirmed in Klaviyo's own report, so treat it as unverified. — [dev.to post](https://dev.to/marcus_the_architect/klaviyos-cart-recovery-rate-is-333-they-published-it-themselves-16f8)
- Shopify counts a checkout as abandoned once it's left incomplete for more than 10 minutes after the customer enters an email. Merchants choose the "Send after" delay and the "Send to" audience. The email holds a link to resume the checkout. Shopify skips the email if a sale completed first, products became unavailable, a payment processing error occurred, or the checkout was blocked as high risk. A checkout counts as recovered whether the customer came back through the link or on their own. — [Shopify Help: abandoned checkouts](https://help.shopify.com/en/manual/promoting-marketing/create-marketing/abandoned-checkouts)
- Consent: under US CAN-SPAM, consent isn't needed but unsubscribe, a physical address and honest subject lines are required. In the EU/UK it's debated: some treat cart emails as marketing needing consent, others accept legitimate interest if prompt and limited. Klaviyo's help centre tells merchants to ask counsel and segment by consent. — [Attribuly compliance checklist](https://attribuly.com/blogs/abandoned-cart-email-compliance-checklist/); [pii.ai](https://www.pii.ai/blog/Are-Abandoned-Cart-Emails-GDPR-Compliant); [Snowplow](https://snowplow.io/blog/abandoned-cart-emails-gdpr); [Flatline Agency](https://www.flatlineagency.com/blog/klaviyo-gdpr-consent-flows/); [Klaviyo Help](https://help.klaviyo.com/hc/en-us/articles/360038973652)
- A Klaviyo community answer (not official documentation) separates abandoned checkout reminders, which may be sent without marketing consent if purely about completing the purchase, from broader abandoned-cart marketing. — [Klaviyo Community](https://community.klaviyo.com/marketing-30/gdpr-can-i-send-abandoned-cart-checkout-emails-without-marketing-consent-18646)
- India: promotional SMS and calls fall under both TRAI TCCCPR 2018 and the DPDP Act 2023; consent under one doesn't satisfy the other. DPDP consent must be "free, specific, informed, unconditional and unambiguous", with no pre-ticked boxes. Withdrawal must be possible through a direct link. Core DPDP notice and consent obligations (Sections 5–6) are reported to apply from 13 May 2027. — [eGov / Elets: TRAI rules and DPDP dual consent](https://egov.eletsonline.com/2026/11/trai-rules-and-dpdp-act-set-dual-consent-bars-for-marketing/); [EY India DPDP Rules PoV](https://www.ey.com/content/dam/ey-unified-site/ey-com/en-in/pdf/2025/11/ey-india-dpdp-act-2023-and-rules-2025-pov.pdf)

### Inferences
- For this shop: email 1 at about 1–3 hours ("You left something in your cart", showing items, quantities, prices and a "Return to cart" button). Email 2 at about 24 hours (reassurance: organic sourcing, Razorpay-secured payment, 7-day replacement, delivery time and charges). Optional email 3 at 48–72 hours, with a small discount only for higher carts. Address Baymard's top reasons directly: show the full total including shipping, delivery estimate, payment trust (UPI, cards and netbanking via Razorpay) and the replacement policy.
- Send only to logged-in users or people who entered an email at checkout and ticked a marketing or reminder consent box, with an unsubscribe link. This hedges against DPDP's 2027 obligations and the debated "marketing" status. Exclude anyone who has since ordered.
- Proposed subjects (inference): "Your cart at [Shop] is saved", "Still thinking about [Product]?", "Your [Product] is waiting – ships in 2–4 days".

### Gaps
- No India-specific abandoned cart recovery data. No food and grocery vertical figures (Klaviyo's page covers home & garden, hardware, automotive and electronics only).
- No authoritative Indian ruling on whether cart reminder emails are "promotional" under DPDP. Sources only cover SMS/voice under TRAI.

---

## 5. Unpaid / payment pending reminder (order created, online payment not completed)

### Takeaway
This differs from a cart reminder: an order record and a payment intent exist. Treat it as a closely tied transactional follow-up. Send a "complete your payment" email with the order number, items, total and a fresh pay link, plus a clear expiry or auto-cancel time. Cap it at 1–3 reminders.

### Cited Findings
- Razorpay payment links support up to 3 reminders by email or SMS, set account-wide (Account & Settings → Payments and refunds → Reminders) or per link. For links with an expiry date, reminders are scheduled relative to it, for example 3, 2 and 1 days before expiry. — [Razorpay Docs: payment link reminders](https://razorpay.com/docs/payments/payment-links/reminders)
- Razorpay reminders only reach customers whose contact or email details were supplied when the link was created. The `reminder_enable` API parameter turns them on or off. — [Razorpay Docs](https://razorpay.com/docs/payments/payment-links/reminders)
- WooCommerce's model: when an order moves from Pending payment or On hold to Failed, the store gets a "Failed order" notification and the customer gets a notice explaining the failure and how to try again. — [WooCommerce Docs: email settings](https://woocommerce.com/document/configuring-woocommerce-settings/emails/)
- Baymard: 10% of abandonments involve a declined card and 9% too few payment methods, so the reminder should suggest an alternative method. — [Baymard](https://baymard.com/lists/cart-abandonment-rate)
- Shopify doesn't send its abandoned checkout email when a payment processing error occurred, which suggests payment failure needs its own message. — [Shopify Help](https://help.shopify.com/en/manual/promoting-marketing/create-marketing/abandoned-checkouts)

### Inferences
- Suggested structure: subject "Payment pending for order #NS1234" or "Complete your payment – order #NS1234 is on hold". Preheader: "Your items are reserved until [time]." Body: what happened ("We didn't receive payment for your order") → item table and total in ₹ → button "Pay ₹1,240 now" (new Razorpay link) → "Try UPI, card or netbanking" → "If money was deducted, it will be auto-refunded by your bank or Razorpay within [X] working days; reply with your UTR" → hold or cancel deadline → support.
- Timing (inference): first reminder 30–60 minutes after a failed or abandoned payment; second at about 24 hours; then auto-cancel and send a short "Order cancelled – no payment received" email.
- The "money deducted but order not confirmed" case is very common with UPI in India, so address it explicitly. The refund window for failed UPI or card payments wasn't verified in this research.

### Gaps
- No source on Razorpay's behaviour for Checkout orders (vs payment links) when payment is left incomplete, or the standard auto-refund window for failed payments.
- No benchmark on pending-payment reminder recovery rates.

---

## 6. Review request after delivery

### Takeaway
Trigger from delivery, not order date. Vendors suggest 1–14 days after delivery depending on the product; short for simple consumables. Send one reminder 3–5 days later. Make the first action a one-click star rating, and ask for photos separately or with a stated incentive.

### Cited Findings
- Judge.me recommends scheduling requests a few days after fulfilment or delivery, a first reminder 3–5 days after the initial request, then another a couple of days later. Its category ranges run 14–30 days. — [Judge.me blog](https://judge.me/blog/review-requests-4-key-points-to-get-more-responses-and-better-reviews)
- Yotpo: 7–14 days after delivery is the "sweet spot" for most lifestyle products. Category guidance: apparel 7–10 days, simple home goods or electronics 2–3 days. For photo reviews, state the reward for adding a photo directly in the email. — [Yotpo review collection automation guide](https://www.yotpo.com/blog/review-collection-automation-guide/); [Yotpo: how to get photo reviews](https://www.yotpo.com/blog/how-to-get-photo-reviews.md)
- Mailchimp suggests 10–14 days after delivery when unsure. — [Mailchimp](https://mailchimp.com/resources/what-is-the-best-way-to-ask-for-product-reviews-via-email/)
- Loox's own research favours 1 or 3 days after delivery; Stamped's data points to about 10 days after fulfilment. — [Loox blog](https://loox.app/blog/best-time-to-send-review-request-emails); [Stamped](https://website.stamped.io/blog/best-ways-to-optimize-your-review-request-emails/)
- Klaviyo's Shopify review flow can trigger on delivery via shipment tracking, falling back to fulfilment. Delays can't exceed 60 days. — [Klaviyo Help](https://help.klaviyo.com/hc/en-us/articles/16682549669403.md)
- Reviews.io advises delaying review requests for holiday (gift) orders. — [Reviews.io](https://blog.reviews.io/post/why-you-should-delay-holiday-review-requests)

### Inferences
- For rice, flour, dals, oils and similar items, which are consumed within days, about 5–7 days after delivery is reasonable: enough to cook with it, but before a 30-day reorder email. That's my inference from the "simple goods 2–3 days / lifestyle 7–14 days" spread.
- Structure: subject "How was your [Product]?" → product image and name → 5 tappable stars, each linking to the review form with the rating pre-filled → optional "Add a photo of your dish" ask → "Something wrong? Damaged or wrong items can be replaced within 7 days" (routes complaints to support, not a public 1-star review) → single reminder after 3–5 days → stop.
- Review requests are often treated as marketing or solicitation (see classification section), so include unsubscribe.

### Gaps
- No independent (non-vendor) data on review request response rates. No India-specific timing data.

---

## 7. Back in stock / price drop alert

### Takeaway
Back-in-stock alerts are opt-in by nature ("Notify me") and are the highest-converting automated email in Omnisend's data. Send as soon as stock returns, show the product, and link straight to the cart.

### Cited Findings
- Omnisend back-in-stock benchmarks by year: 2023 conversion 7.3% (highest email type). 2024 open rate 60.43%, conversion 5.89%. 2025 open rate 59.19%, conversion 5.34% (a separate benchmark table: 6.72% and $9.14 revenue per email, the highest). 2026: 6.46% conversion, highest of any automation. — [Ecommerce DB on Omnisend 2023](https://ecommercedb.com/insights/email-marketing-back-in-stock-and-welcome-emails-have-the-best-conversion-rates/4569); [PR Newswire: Omnisend 2024 study](https://prnewswire.com/news-releases/ecommerce-marketing-study-how-american-brands-made-1-4-billion-in-2024--302360975.html); [Omnisend 2025 report](https://www.omnisend.com/2025-ecommerce-marketing-report/); [Omnisend benchmarks](https://www.omnisend.com/blog/email-marketing-benchmarks/); [Omnisend 2026 report](https://www.omnisend.com/news/2026-ecommerce-marketing-report/)
- A notify-me.io report (mid-2026) found under-$50 products convert 11.9–12.4% of alerted shoppers, measured as purchase rate by price band. — [notify-me.io report](https://notify-me.io/reports/what-moves-back-in-stock-conversion-price-channels-basket)
- Klaviyo's 2025 benchmark is cited secondhand as 8.3% for back-in-stock. Unverified at source. — [Omnisend blog: Shopify back in stock](https://www.omnisend.com/blog/shopify-back-in-stock-email/) (search summary)

### Inferences
- Subject (inference): "[Product] is back in stock" with preheader "You asked us to tell you – limited quantity from this harvest." Body: product image, name, price, pack size, "Add to cart" button, honest stock note, and "You're receiving this because you tapped Notify me on [date]" plus unsubscribe.
- Price drop: only to wishlist or "notify me" users. Show the old price struck through and the new price, and a date if the offer is time-limited.
- Send once per sign-up and clear the subscription afterwards.

### Gaps
- No price-drop alert benchmarks found.

---

## 8. Order follow-up / reorder (replenishment) reminder for consumables

### Takeaway
Time the reminder just before the product typically runs out, based on pack size and observed repurchase interval. Send at most 1–2 messages, and exclude anyone who has already reordered.

### Cited Findings
- Klaviyo: set the first reminder from each product's observed repurchase pattern. For a 30-day supply, a reminder around day 25 is typical. — [Klaviyo Help: replenishment flow](https://help.klaviyo.com/hc/en-us/articles/360003195232)
- Klaviyo calls replenishment "the email automation all consumable goods brands need". — [Klaviyo blog](https://www.klaviyo.com/blog/the-email-automation-all-consumable-goods-brands-need-that-many-dont-yet-use)
- Glaze Digital suggests 14–30 days for consumables or supplements and 30–45 days for personal care. — [Glaze Digital](https://glazedigital.com/?p=7733) (via search summary)
- Flowium warns against sending too early (premature repurchase) or too late (already bought elsewhere), and suggests a follow-up 2–3 days after email 1 if there's no purchase. — [Flowium: replenishment marketing](https://flowium.com/blog/replenishment-marketing/)
- Klaviyo advises not "badgering" customers; replenishment typically needs at most 1–2 messages per recipient. Filter out anyone with a Placed Order since entering the flow. — [Klaviyo Help](https://help.klaviyo.com/hc/en-us/articles/360003195232); [Klaviyo Help (SMS)](https://help.klaviyo.com/hc/en-us/articles/16318679373595)
- Per-SKU timing calculated from historical repurchase data is used by tools such as RetentionX. — [RetentionX Help](https://help.retentionx.com/hc/en-us/articles/22926913626524)
- HelloRetail (vendor) cites 8–15% 7-day conversion for well-timed reminders and says below 5% points to bad timing. Unverified. — [HelloRetail](https://helloretail.com/en/blog/2026-02-21-replenishment-reminders-complete-guide/)

### Inferences
- Scale timing by pack size: about day 25 for a 5 kg rice or 1 L oil pack bought by a family; day 12–14 for 1 kg packs. Later, compute from each customer's actual reorder gap.
- Structure: subject "Running low on [Product]?" → "You ordered [5 kg Sona Masoori] on [date]" → product card with "Reorder" (one-tap cart) → "Reorder your last order" for multi-item baskets → optional related staples → unsubscribe. This is marketing, so it needs consent and unsubscribe.

### Gaps
- No food or grocery specific replenishment benchmarks.

---

## 9. Admin / store-owner notifications

### Takeaway
Owner alerts should be instant, scannable and actionable. Subject: order number, customer and ₹ total. Body: payment status, items, shipping address, phone, and a deep link to the admin order page. Low stock, failed shipment and review/enquiry alerts each need one clear "go fix it" link.

### Cited Findings
- Shopify staff "New order" notification: Settings → Notifications → Staff notifications → New order. Editable in code; staff recipients are added and can be tested with "Send test notification" (fake data). — [Shopify Help: staff notifications](https://help.shopify.com/en/manual/fulfillment/setup/notifications/staff-notifications)
- Shopify's notification variables let merchants include customer email, shipping-address fields (name, company, street, city, province, zip, phone) and so on in staff emails. Community threads show merchants regularly adding the customer's email and order notes because the default omitted them. — [Shopify variables reference](https://help.shopify.com/en/manual/orders/notifications/email-variables); [Shopify Community thread](https://community.shopify.com/t/how-to-add-customer-email-to-new-order-emails-that-admin-recieves/110935); [Shopify Community: order notes](https://community.shopify.com/t/how-to-display-customers-email-and-order-notes-in-order-emails/153214)
- Some merchants want staff order notifications without prices, for packing or warehouse staff. — [Shopify Community](https://community.shopify.com/t/283696)
- WooCommerce admin emails by default: New order, Cancelled order, Failed order (sent when an order moves from Pending payment or On hold to Failed), to the site admin email unless changed. Templates: admin-new-order.php, admin-cancelled-order.php, admin-failed-order.php. — [WooCommerce Docs: emails](https://woocommerce.com/document/configuring-woocommerce-settings/emails/)
- WooCommerce low stock and out-of-stock emails are set in Settings → Products → Inventory (threshold plus recipient). They're described as basic, internal-only alerts. — [WooCommerce Docs](https://woocommerce.com/document/configuring-woocommerce-settings/emails/); [Omnisend: WooCommerce low stock notification](https://www.omnisend.com/blog/woocommerce-low-stock-notification-email/)

### Inferences
- New order (paid): subject "New order #NS1234 – ₹1,240 – Priya S. (Paid via Razorpay UPI)". Body order: payment status and Razorpay payment ID → customer name, phone, email → items (SKU, pack size, qty, price) → subtotal, shipping, discount, total → shipping address and pincode → customer note → buttons "Open in admin" and "Book shipment".
- Payment received (if orders can exist unpaid first): "Payment received for #NS1234 – ₹1,240" with payment ID, method, time.
- Low stock: "Low stock: Organic Toor Dal 1 kg – 4 left (threshold 10)", listing several SKUs in one email, with a link to the inventory page. Send once per threshold crossing, not on every order.
- Failed shipment booking (Shiprocket): "Action needed: courier booking failed for #NS1234", with the Shiprocket error text, pincode or serviceability, weight and dimensions, and a "Retry booking" link.
- New review awaiting approval: rating, product, customer, first 200 characters, photo thumbnail, "Approve / Hide" link.
- New enquiry: name, phone, email, subject, full message, page submitted from, "Reply" (mailto with reply-to set to the customer).
- Daily summary (send around 8–9 AM IST): yesterday's orders, revenue, unpaid or pending orders, orders awaiting shipment, low-stock items, pending reviews and open enquiries, each linking to the admin page.
- These are internal operational emails, not marketing; no consent issues.

### Gaps
- No vendor research on which admin alert fields owners value most; the field list is drawn from Shopify and WooCommerce templates and community requests. No source on daily summary email best practice.

---

## 10. Contact form / enquiry auto-reply to the customer

### Takeaway
Confirm instantly that the message arrived, echo what they sent, give a reference number and a realistic response time, and point to self-help (order tracking, replacement policy) meanwhile.

### Cited Findings
- Atlassian's study of 100 support-ticket auto-replies recommends making it clear when the customer can expect a response and from whom. — [Atlassian Statuspage blog](https://www.atlassian.com/blog/statuspage/customer-service-email)
- Help Scout's guidance on writing auto-replies stresses useful content over a bare acknowledgment. — [Help Scout](https://helpscout.com/blog/how-to-write-an-auto-reply-email)
- Formsite: the most useful auto-replies contain essential information, not just a thank-you. — [Formsite](https://www.formsite.com/?p=11050)
- A template pattern: "Your ticket number: #{{id}} – reference this number if you follow up by email or phone", point to the help centre while they wait, and personalise with {{name}}, {{subject}} and the first part of {{message}}. — [splitforms](https://splitforms.com/blog/form-auto-responder)
- Include a link to the privacy policy. — [Elfsight template](https://elfsight.com/online-form-builder/templates/auto-reply-contact-form)
- An immediate confirmation means no more guessing whether the message went through. — [Avada](https://avada.com/blog/how-to-add-an-auto-reply-notification-in-avada-forms/)

### Inferences
- Subject: "We've received your message [#ENQ-1042]". Body: "Hi [Name], thanks for writing to [Shop]. We reply within [1 working day, Mon–Sat 10am–6pm IST]." → copy of their message → "About an order? Track it here / Damaged or wrong item? Reply with photos within 7 days of delivery for a replacement" → phone/WhatsApp → set reply-to to the support inbox so replying continues the thread.
- Purely transactional; no promotional content.

### Gaps
- No India-specific response-time norms found.

---

## Cross-cutting: transactional vs marketing classification

### Takeaway
Account, security, payment-pending, order-related, enquiry auto-reply and admin emails are transactional. Back-in-stock, price drop, replenishment and review requests are generally treated as marketing or solicitation. Abandoned cart is contested. For India, DPDP (core consent obligations reported from May 2027) and TRAI (for SMS) point to explicit, granular, withdrawable consent for anything promotional.

### Cited Findings
- Gmail and Yahoo bulk-sender rules: one-click unsubscribe (RFC 8058) applies to marketing and promotional mail; transactional mail is exempt but must still be authenticated (SPF, DKIM, DMARC). Opt-outs must be honoured within about 2 days. Gmail's bulk threshold is commonly cited as 5,000 messages a day to personal accounts; Yahoo's threshold is unspecified. — [AWS Messaging blog](https://aws.amazon.com/blogs/messaging-and-targeting/an-overview-of-bulk-sender-changes-at-yahoo-gmail/); [Twilio SendGrid FAQ](https://sendgrid.com/en-us/blog/gmail-yahoo-updates-faq); [OneSignal docs](https://documentation.onesignal.com/docs/new-google-and-yahoo-email-updates)
- Abandoned cart: treated as marketing by some (pii.ai), allowed under legitimate interest by others (Snowplow), "genuinely debated" (Flatline). Klaviyo tells merchants to get legal advice and segment by consent. — sources in section 4
- India DPDP and TRAI dual regime for promotional communication; pre-ticked boxes prohibited; withdrawal link required. — [eGov / Elets](https://egov.eletsonline.com/2026/11/trai-rules-and-dpdp-act-set-dual-consent-bars-for-marketing/); [EY India](https://www.ey.com/content/dam/ey-unified-site/ey-com/en-in/pdf/2025/11/ey-india-dpdp-act-2023-and-rules-2025-pov.pdf); [PIB DPDP Rules PDF](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf)

### Inferences
- Practical classification for the shop:
  - **Transactional:** welcome or account created (without promos), email verification, password reset, password or email changed, sign-in alert, payment pending for an existing order, enquiry auto-reply, all admin alerts.
  - **Marketing (consent plus unsubscribe):** abandoned cart (safest to treat as marketing), back in stock or price drop (opt-in via "Notify me", one-time), review request, replenishment reminder, newsletters.
- Keep transactional mail free of promotional blocks; mixing them blurs classification. Consider sending marketing from a separate subdomain or stream to protect transactional deliverability (common ESP practice, not sourced here).

### Gaps
- No Indian legal source explicitly classifies cart, review or replenishment emails. Email (not SMS/voice) is not covered by TRAI; DPDP applies to the processing of personal data generally.

---

## Cross-cutting: benchmark summary table (vendor data)

| Flow | Metric | Value | Source |
|---|---|---|---|
| Welcome | Open rate (avg) | 51% | [Klaviyo 2025](https://www.klaviyo.com/blog/converting-welcome-emails) |
| Welcome | Click (avg / top 10%) | 6.5% / 13.3% | [Klaviyo 2026](https://www.klaviyo.com/blog/converting-welcome-emails) |
| Welcome | Conversion | 2.11% | [Omnisend 2026](https://www.omnisend.com/2026-ecommerce-marketing-report) |
| Abandoned cart | Click (avg / top 10%) | 6.0% / 11.3% | [Klaviyo 2026](https://www.klaviyo.com/marketing-resources/abandoned-cart-benchmarks) |
| Abandoned cart | RPR (avg / top 10%) | $6.77 / $13.70 | [Klaviyo 2026](https://www.klaviyo.com/marketing-resources/abandoned-cart-benchmarks) |
| Abandoned cart | Conversion | 1.72% | [Omnisend 2026](https://www.omnisend.com/2026-ecommerce-marketing-report) |
| Back in stock | Open / conversion | 59.19% / 5.34% (2025); 6.46% conv (2026) | [Omnisend](https://www.omnisend.com/2025-ecommerce-marketing-report/) |
| Replenishment | 7-day conversion | 8–15% (vendor claim) | [HelloRetail](https://helloretail.com/en/blog/2026-02-21-replenishment-reminders-complete-guide/) |
| Cart abandonment rate | Average | 70.22% | [Baymard](https://baymard.com/lists/cart-abandonment-rate) |

Caveat: all figures are mostly US/global and vendor-reported; no India or food-vertical breakdowns were found.
