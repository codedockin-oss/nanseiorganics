# Building and sending transactional e-commerce email from Node.js/Express with Resend: HTML construction, compatibility, accessibility, dark mode and deliverability

Research date: 2026-12-20. I used about 25 tool calls. Where a source was a search-result summary rather than a full page fetch, the citation says so. Claims I could not source in this session are in the Gaps sections, marked "unverified".

## Q1. Email client compatibility (layout, CSS, Gmail style block, Outlook, width, fonts, buttons, images, clipping)

### Takeaway
Build hand-written templates on a base shell with these parts: an HTML5 doctype, `lang`/`dir`, the Apple reformatting meta, the MSO `PixelsPerInch` block, and a `role="article"` wrapper. Put critical styles inline. Use the `<style>` block in `<head>` only as an enhancement, because Gmail allows it only in `<head>`, caps it at 16 KB, and drops it in its mobile apps for non-Google accounts. Classic Windows Outlook, which renders with Word, is now supported until at least 2035, so Outlook-safe markup (tables or MSO conditionals, `mso-` hacks on buttons) is still required for the foreseeable future. Keep the HTML under about 102 KB so Gmail does not clip it.

### Cited Findings
- `<style>` element support (caniemail, about 78% estimated support; last full test July 27, 2023, with some entries dated 2024–2025):
  - **Gmail desktop webmail:** partial. Not supported inside `<body>`, and style tags are limited to 16 KB. — [caniemail: style](https://www.caniemail.com/features/html-style/)
  - **Gmail iOS/Android:** partial. Not supported inside `<body>`, and not supported with non-Google accounts (for example, a Yahoo or Outlook account added to the Gmail app). — [caniemail: style](https://www.caniemail.com/features/html-style/)
  - **Gmail mobile webmail:** supported. — [caniemail: style](https://www.caniemail.com/features/html-style/)
  - **Outlook Windows 2007–2019 and Windows Mail:** buggy. `<style>` must be declared before the rules that use it. Outlook.com, Outlook iOS/Android and Outlook Mac are supported. — [caniemail: style](https://www.caniemail.com/features/html-style/)
  - **Apple Mail macOS/iOS:** supported. — [caniemail: style](https://www.caniemail.com/features/html-style/)
  - **Yahoo desktop:** supported, but a CSS rule that follows a CSS comment is ignored. **Yahoo Android:** buggy, because the first `<head>` is removed, so styles must go in a second `<head>` (listed through 2025-06). — [caniemail: style](https://www.caniemail.com/features/html-style/)
- Recommended base template (goodemailcode.com, by Mark Robbins):
  - `<!DOCTYPE html>` and `<html lang="en" dir="ltr">` with `xmlns:v`, `xmlns:o` and `xmlns:w` namespaces. — [goodemailcode template](https://www.goodemailcode.com/email-code/template)
  - Meta tags: `charset="utf-8"`, `X-UA-Compatible IE=edge`, `viewport width=device-width, initial-scale=1`, `format-detection` (telephone=no, date=no, address=no, email=no, url=no), `x-apple-disable-message-reformatting content="true"`, and `color-scheme content="light dark"`. — [goodemailcode template](https://www.goodemailcode.com/email-code/template)
  - An MSO conditional `<noscript><xml>` block with `o:OfficeDocumentSettings > o:PixelsPerInch 96` and `w:DontUseAdvancedTypographyReadingMail`. The `noscript` wrapper stops a stray "96" from showing in T-Online. — [goodemailcode template](https://www.goodemailcode.com/email-code/template)
  - Body: `<body class="body" xml:lang="en">`, then a wrapper `<div role="article" aria-roledescription="email" aria-label="{subject}" lang="en" dir="ltr" style="font-size:medium; font-size:max(16px, 1rem)">`. `lang`/`dir` are repeated on the wrapper because clients often strip the `<html>` element. — [goodemailcode template](https://www.goodemailcode.com/email-code/template)
  - An HTML5 doctype is preferred because HTML4 differences matter. For example, under HTML4 you cannot set `display:block` on a `<td>`. — [goodemailcode template](https://www.goodemailcode.com/email-code/template)
- Bulletproof button (goodemailcode), built as a single `<a>` with inline styles:
  - Styles: background colour, `text-decoration:none`, `padding:.5em 2em`, `display:inline-block`, `border-radius:.4em`, plus `mso-padding-alt:0`.
  - Windows Mail ignores `text-decoration:none`, so `text-underline-color` is set to the background colour.
  - Outlook left/right padding comes from `<i>` elements containing `&emsp;` and `&#8203;`, wrapped in `<!--[if mso]>` comments and marked `hidden`.
  - Outlook bottom padding is `mso-text-raise:50%` on a span around the label; top padding is `mso-text-raise:100%` on one `<i>`.
  - Keep the code minified, because whitespace adds padding in Outlook.
  - Do not add `role="button"`: use a native `<a>`, which works everywhere, while `<button>` has limited support. — [goodemailcode link-button](https://www.goodemailcode.com/email-code/link-button)
- Classic Outlook for Windows lifespan:
  - Microsoft's earlier position was support until "at least 2029". — [Directions on Microsoft](https://www.directionsonmicrosoft.com/members/blog/2024-03-12/microsoft-support-classic-outlook-windows-some-until-least-2029)
  - In December 2026, Message Center notice MC1594989 extended support to at least 2035 and stopped forcing the switch to new Outlook. — [office365itpros](https://office365itpros.com/2026/12/17/outlook-classic-support-2035/); [Windows Latest](https://www.windowslatest.com/2026/12/16/classic-outlook-just-won-microsoft-adds-six-more-years-of-support-to-at-least-2035-and-stops-forcing-the-switch-to-new-outlook-on-windows/)
  - From January 2027 a button will let users run new and classic Outlook side by side. — [BetaNews](https://betanews.com/article/microsoft-extends-classic-outlook-for-windows-support-until-at-least-2035/)
  - A March 2026 TechRepublic article gives "at least April 2027", which conflicts with the December 2026 notice. — [TechRepublic](https://www.techrepublic.com/article/news-microsoft-extends-classic-outlook-retirement-deadline/)
- Gmail clipping:
  - Gmail hides content above about 102 KB behind a "View entire message" link. The size is measured on the HTML markup. — [HubSpot KB](https://knowledge.hubspot.com/marketing-email/review-and-decrease-the-size-of-marketing-emails)
  - Image file size does not count, only the HTML code. Bird reports lower and inconsistent thresholds on some mobile apps (about 75 KB, and as low as about 20 KB in Gmail iOS). Treat this as a single-vendor claim. — [Bird docs](https://docs.bird.com/applications/content/email-templates/concepts/gmail-clipping-of-emails)
  - Remove unnecessary line breaks and spacer blocks to reduce size. — [SugarCRM](https://support.sugarcrm.com/knowledge_base/market/understanding-clipped-emails-in-gmail)
  - Clipping also affects open tracking: a clipped message is only counted as opened if the recipient views the full message, because the tracking pixel sits at the end. — [Resend tracking docs](https://resend.com/docs/dashboard/domains/tracking)

### Inferences
- For an order-confirmation template, inline every style that matters for layout and branding (colours, padding, widths, fonts). Use one `<head>` `<style>` block, under 16 KB and free of CSS comments (because of the Yahoo quirk), for media queries and dark mode only. The email then degrades gracefully in Gmail apps with non-Google accounts.
- Since classic Outlook remains supported to 2035, a centred fixed-width container needs an MSO ghost table: an `<!--[if mso]><table width="600">` wrapper around a `max-width:600px` div or table. A plain `max-width` div is not respected by Word-rendered Outlook. The ghost-table pattern itself was not fetched in this session; see Gaps.
- Minify the HTML and avoid long repeated inline style strings, so a long multi-item order stays well under 102 KB.

### Gaps
- Recommended max width: I found no fetched source. Common practice is 600–640px (unverified in this session).
- Web-font support: I did not fetch caniemail `@font-face`. From prior knowledge (unverified here), Apple Mail, iOS Mail and some Outlook Mac/app versions render Google Fonts. Gmail does not load external web fonts and falls back to the stack, and classic Outlook falls back to Times New Roman unless a `mso-` font fallback is set. Recommended stack: `'Quicksand', 'Segoe UI', Helvetica, Arial, sans-serif`, with an MSO-conditional `font-family: Arial` override. Verify on caniemail.com/features/css-at-font-face before relying on this.
- Image best practice (images blocked by default, explicit `width` attributes, 2x retina assets scaled down via the `width` attribute, `display:block` to remove gaps) was not fetched from a primary source in this session.
- I found no authoritative 2025–2026 source on the CSS rendering of "new Outlook" for Windows. It is widely described as being based on Outlook.com's web renderer (unverified).
- Yahoo-specific CSS (beyond the comment and Android `<head>` quirks) was not researched further.

## Q2. Preheader (preview text) technique

### Takeaway
I could not fetch a primary source on preheader code in this session (the goodemailcode preview-text page returned 404). The pattern below is common practice and is not verified here.

### Cited Findings
- HubSpot has a setting that controls whether body text is hidden from the preview text, which confirms that clients pull the preview from early body text when no preheader is set. — [HubSpot KB](https://knowledge.hubspot.com/marketing-email/review-and-decrease-the-size-of-marketing-emails)

### Inferences
- Put the hidden preheader as the first element in the wrapper. Typical code: `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;" aria-hidden="true">Your order #1234 is confirmed…</div>`, followed by a run of `&#847;&zwnj;&nbsp;` pairs. The spacer stops clients from pulling body copy into the preview.
- Spacer characters add bytes. Keep the run modest, around 100 pairs, to protect the 102 KB budget.

### Gaps
- Optimal preheader length: commonly cited as 40–130 characters, varying by client. No source was fetched.
- The exact spacer character recommendation (`&#847;` vs `&#8199;` vs `&zwnj;`) and how screen readers handle hidden preheaders were not verified.

## Q3. Dark mode

### Takeaway
Clients fall into three groups: no change, partial invert, and full invert. You can only control dark-mode styling in Apple Mail and iOS Mail (via `prefers-color-scheme`), and partly in Outlook.com and the Outlook apps (via `[data-ogsc]`/`[data-ogsb]` selectors). The Gmail apps invert colours themselves and ignore both the media query and the meta tags. The safe strategy is therefore defensive design: off-white and off-black colours, transparent logos with a light outline or glow, and brand colours that read on both light and dark backgrounds.

### Cited Findings
- **No change:** Apple Mail macOS and iOS 16 Mail keep the design. Gmail desktop, AOL and Yahoo also keep it. — [Litmus dark mode guide](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- **Partial invert** (light backgrounds turn dark, dark areas stay dark): Outlook.com, Outlook app iOS/Android, Office 365 Mac, Gmail app Android. — [Litmus](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- **Full invert:** Outlook 2021 Windows, Office 365 Windows, Windows Mail, Gmail app iOS. — [Litmus](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- Meta tags: `<meta name="color-scheme" content="light dark">` and `<meta name="supported-color-schemes" content="light dark">`. — [Litmus](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- `@media (prefers-color-scheme: dark)`: supported in Apple Mail macOS and iPhone/iPad Mail, partial or unclear in Office 365 Mac, and not supported in Outlook.com, Outlook Windows, the Outlook apps, the Gmail apps or Windows Mail. Litmus's own setup steps contradict its chart on Outlook.com. — [Litmus](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- `[data-ogsc]`/`[data-ogsb]` prefixed selectors give partial control in Outlook.com and the Outlook apps (image swaps only work if the image is linked). — [Litmus](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- In Apple Mail, a pure #ffffff background is inverted when the dark-mode meta tags are present. Avoid pure white on pure black, and use off-white and off-dark colours. — [Litmus](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- Logos: use a transparent PNG with a translucent outline, glow or drop shadow around dark elements (invisible in light mode). Alternatives are a background shape behind the logo, or `.light-img`/`.dark-img` swap classes. Use APNG rather than GIF for animation, because GIF handles transparency poorly. — [Litmus](https://www.litmus.com/blog/the-ultimate-guide-to-dark-mode-for-email-marketers)
- Setting `color-scheme: light only` blocks Gmail's forced dark mode but also hides your dark styles in Apple Mail. A `:root { color-scheme: light dark; }` rule in `<style>` can restore them in Apple Mail, because Gmail ignores it. — [goodemailcode template](https://www.goodemailcode.com/email-code/template)
- Gmail does not support `prefers-color-scheme` or the `color-scheme` meta, and ignores CSS `filter` (Courier, citing caniemail). — [Courier](https://www.courier.com/blog/dark-mode-email-design). One guide suggests a `gmail-screen`/`gmail-difference` blend-mode span hack to reverse Gmail's inversion; I could not verify it from a primary source. — [eSputnik](https://docs.esputnik.com/docs/dark-mode-in-emails)
- Litmus now tests dark mode in the Gmail app on Android 10 and on iOS. — [Litmus extended dark mode testing](https://www.litmus.com/blog/new-in-litmus-extended-dark-mode-testing)

### Inferences
- For the Nansei forest-green/gold palette: deep green backgrounds survive partial inversion, but full-invert clients (Gmail iOS, Outlook Windows) may lighten them. Gold text on light cream may lose contrast when inverted. Test the forest-green header and gold CTA in Gmail iOS specifically.
- Ship the logo as a transparent PNG with a thin cream or white outline, or put it on a solid forest-green header cell. A solid background cell is the most predictable option.

### Gaps
- No primary 2025–2026 source on how new Outlook for Windows handles dark mode.

## Q4. Accessibility

### Takeaway
Core rules:
- Set `lang` (on `<html>` and on the wrapper div, as clients strip `<html>`).
- Add `role="presentation"` to every layout `<table>`.
- Use real `<h1>`–`<h3>` and `<p>` elements.
- Use 14px minimum body text (16px on mobile) with about 1.5 line height.
- Left-align text and avoid justified text.
- Give every image an `alt` (empty for decorative ones).
- Write descriptive link text.
- Use high contrast, and do not convey information with colour alone.

### Cited Findings
- `lang` helps screen readers pronounce the message correctly. — [Litmus accessibility guide](https://www.litmus.com/blog/ultimate-guide-accessible-emails)
- Use `role="presentation"` on each `<table>` (not each `<td>`) so screen readers do not announce cells one by one. — [Litmus](https://www.litmus.com/blog/ultimate-guide-accessible-emails)
- Use semantic `<h1>`–`<h3>` with `<p>`, space them with margin rather than padding, and add `mso-line-height-rule:exactly` for consistent Outlook line height. — [Litmus](https://www.litmus.com/blog/ultimate-guide-accessible-emails)
- Text under 14px on desktop is hard to read. Raise the minimum to 16px on small screens via media queries. Line height should be about 1.5x. — [Litmus](https://www.litmus.com/blog/ultimate-guide-accessible-emails)
- Use high contrast, check it with the WebAIM contrast checker, and do not rely on colour alone. The article does not state the 4.5:1 ratio explicitly. — [Litmus](https://www.litmus.com/blog/ultimate-guide-accessible-emails)
- Every image needs `alt`. Decorative images get `alt=""`, and Litmus suggests also adding `role="presentation"` to them. — [Litmus](https://www.litmus.com/blog/ultimate-guide-accessible-emails)
- Avoid "click here" and write link text that makes sense out of context. Avoid justified text and use left alignment. — [Litmus](https://www.litmus.com/blog/ultimate-guide-accessible-emails)
- The wrapper `role="article" aria-roledescription="email" aria-label="{subject}"` makes the email a navigable landmark. `font-size:max(16px,1rem)` respects user settings with a 16px floor. — [goodemailcode template](https://www.goodemailcode.com/email-code/template)
- Do not use `role="button"` on links; a native `<a>` keeps keyboard activation and stays in the screen-reader links list. — [goodemailcode link-button](https://www.goodemailcode.com/email-code/link-button)

### Inferences
- An order table (item, qty, price) is real tabular data. It can keep table semantics (no `role="presentation"`) and use `<th scope="col">` headers. Every surrounding layout table gets `role="presentation"`.
- WCAG AA contrast (4.5:1 for body text, 3:1 for large text) is the standard target, but no fetched source in this session states those numbers.

### Gaps
- I did not fetch the Email Markup Consortium accessibility report for current client-by-client screen-reader support statistics.

## Q5. Plain-text alternative and how Resend handles `text`

### Takeaway
Resend auto-generates a plain-text part from `html` if you omit `text`. You can suppress this by passing `text: ''`. Best practice is to pass a hand-written `text` version for key transactional mails (order confirmation, OTP or password reset), so the plain-text part is clean and readable.

### Cited Findings
- `text` is the plain-text version. If omitted, plain text is generated from the HTML; set it to an empty string to prevent generation. — [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)
- Plain-text-only emails cannot be open-tracked. — [Resend tracking](https://resend.com/docs/dashboard/domains/tracking)

### Inferences
- Auto-generated text from a table-heavy layout usually produces awkward spacing. A small `renderText(order)` function alongside `renderHtml(order)` gives a better result.

### Gaps
- No fetched source quantified the deliverability benefit of including a multipart/alternative text part. It is widely asserted to help spam filtering (unverified in this session).

## Q6. Deliverability (authentication, Gmail/Yahoo rules, unsubscribe, complaints, stream separation)

### Takeaway
For a small store sending well under 5,000 messages a day to Gmail, the "all senders" rules apply:
- SPF or DKIM
- valid forward and reverse DNS (PTR)
- TLS
- RFC 5322 formatting
- a spam rate below 0.3%

Resend's DNS setup covers SPF and DKIM. Add a DMARC record anyway (`p=none` minimum), with the From: domain aligned to the DKIM domain. Since November 2025 Gmail rejects non-compliant mail, and a missing DMARC record produces error 4.7.31. One-click unsubscribe is required only for marketing mail and is explicitly not required for transactional mail such as password resets. Send from a subdomain, keep marketing on a separate subdomain, and use a real, monitored reply-to address.

### Cited Findings
- All Gmail senders (from February 1, 2024) need: SPF or DKIM, valid forward and reverse DNS (PTR), TLS, RFC 5322 formatting, a spam rate below 0.3% in Postmaster Tools, and no impersonation of the Gmail From:. — [Google sender guidelines](https://support.google.com/a/answer/81126)
- Bulk senders (more than 5,000 messages a day) additionally need SPF and DKIM and DMARC (`p=none` allowed), From: aligned with SPF or DKIM, and one-click unsubscribe plus a visible body link on marketing mail. DKIM keys must be at least 1024-bit, with 2048 recommended. — [Google sender guidelines](https://support.google.com/a/answer/81126)
- Spam-rate targets: keep it below 0.10% and never reach 0.30%. — [Google sender guidelines](https://support.google.com/a/answer/81126)
- Sender display names must not include emojis, subject content or the recipient's name, and the From: header must contain only one address. — [Google sender guidelines](https://support.google.com/a/answer/81126)
- Bulk sender definition: close to 5,000 or more messages a day to personal Gmail accounts. Subdomains roll up to the parent domain, and bulk status is permanent. — [Google sender FAQ](https://support.google.com/a/answer/14229414)
- Enforcement timeline:
  - February 2024: requirements begin.
  - June 1, 2024: deadline for one-click unsubscribe on commercial mail; spam rate above 0.3% makes a sender ineligible for mitigation.
  - November 2025: Gmail "began ramping up enforcement" against non-compliant traffic, with temporary (4.7.x) and permanent (5.7.x) rejections or spam-foldering.
  - Regaining mitigation eligibility requires staying below 0.3% for 7 consecutive days.
  - A missing DMARC record or policy triggers error 4.7.31.
  — [Google sender FAQ](https://support.google.com/a/answer/14229414)
- Transactional messages are excluded from one-click unsubscribe. Google's examples are password resets and reservation confirmations; order confirmations are not named explicitly. — [Google sender FAQ](https://support.google.com/a/answer/14229414)
- Vendor reporting describes November 2025 as a stricter, rejection-based phase. Google's own wording is "gradual and progressive", with faster enforcement for new domains. — [Spam Resource](https://www.spamresource.com/2025/11/google-warns-sender-requirements.html); [Red Sift](https://redsift.com/guides/blog_gmails-enforcement-ramps-up-what-bulk-senders-need-to-know)
- Yahoo:
  - All senders: SPF or DKIM, spam rate below 0.3%, valid forward and reverse DNS, RFC 5321/5322 compliance.
  - Bulk senders: SPF and DKIM, DMARC at least `p=none` that passes (relaxed alignment is fine), one-click List-Unsubscribe (RFC 8058 POST highly recommended, mailto acceptable) on marketing mail, a visible body unsubscribe link, and unsubscribes honoured within 2 days.
  — [Yahoo Sender Hub best practices](https://senders.yahooinc.com/best-practices/)
- One-click headers: `List-Unsubscribe: <https://…>` plus `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. — [Google sender guidelines](https://support.google.com/a/answer/81126); [Resend unsubscribe guide](https://resend.com/docs/dashboard/emails/add-unsubscribe-to-transactional-emails)
- Resend recommends sending from a subdomain (for example `updates.example.com`) to isolate reputation. — [Resend domains](https://resend.com/docs/dashboard/domains/introduction)

### Inferences
- Suggested setup for the store:
  - Transactional mail from `orders@mail.<domain>` (or `updates.`), with `reply_to` set to a monitored inbox such as the store's support address. Avoid `no-reply@`.
  - Any future newsletter from a different subdomain (for example `news.<domain>`) with List-Unsubscribe headers.
  - Note that Gmail counts volume against the parent domain, so the subdomains do not split the 5,000 bulk threshold. They do separate reputation signals.
- Publish `_dmarc.<domain>  TXT  v=DMARC1; p=none; rua=mailto:…` at the organisational domain, then move to `quarantine` after monitoring reports.

### Gaps
- BIMI requirements (VMC/CMC certificates, DMARC at quarantine or reject) were not researched. Resend only mentions BIMI as optional after DMARC. — [Resend domains](https://resend.com/docs/dashboard/domains/introduction)
- I found no primary source on "avoid no-reply" beyond common practice. Postmark and SendGrid guides were not fetched.

## Q7. Resend specifics (SDK, idempotency, limits, webhooks, DNS, tracking, test addresses, React Email)

### Takeaway
Use `resend.emails.send({ from, to, subject, html, text, replyTo, headers, tags, attachments })` together with an `Idempotency-Key` derived from the order ID and event type. The free tier allows 100 emails a day and 3,000 a month, and the API allows 10 requests per second per team. Subscribe to webhooks (`email.bounced`, `email.complained`, `email.delivered`, `email.failed`, `email.suppressed`) and verify them with `resend.webhooks.verify` against the raw body. Keep open tracking off for transactional mail; it is off by default.

### Cited Findings
- Send parameters:
  - `from` uses the format `Name <email@x>`; `to` takes a string or array, maximum 50; `subject`; `cc` and `bcc`.
  - `reply_to` is `replyTo` in the Node SDK. The fetched page shows the Node form, so the snake_case REST name was inferred.
  - `html`; `text`; `react` (Node SDK only); `headers` object.
  - `tags`: array of `{name, value}`, ASCII letters, digits, `_` and `-`, at most 256 characters each.
  - `attachments`: `content` (Buffer or base64) or `path` (URL), `filename`, optional content type, and content ID for inline `cid:` images. The limit is 40 MB per email after Base64 encoding.
  - `scheduled_at` (`scheduledAt` in Node) accepts natural language or ISO 8601.
  - `topic_id`, and `template {id, variables}`, which cannot be combined with `html`, `text` or `react`.
  — [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)
- `Idempotency-Key` request header: unique per request, expires after 24 hours, at most 256 characters. — [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)
- Node example: `const { data, error } = await resend.emails.send({...})`. The SDK returns `{data, error}` rather than throwing. — [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)
- Rate limit is 10 requests per second per team across all keys, and can be raised on request. Error codes: 429 (rate limit exceeded), 400, 401, 403 (invalid key, or missing User-Agent, error code 1010), 404, 5xx. — [Resend API intro](https://resend.com/docs/api-reference/introduction)
- Pricing — [Resend pricing](https://resend.com/pricing):
  - Free transactional plan: 3,000 emails a month and 100 a day, 3 domains, 30-day data retention, no dedicated IP.
  - Pro: $20 a month for 50,000 emails or $35 a month for 100,000, no daily limit, 10 domains; overage $0.90 per 1,000 with pay-as-you-go.
  - Marketing: free up to 1,000 contacts; Pro marketing from $40 a month for 5,000 contacts.
- Webhook events:
  - `email.sent`, `email.scheduled`, `email.delivered` (accepted by the recipient's server), `email.delivery_delayed`
  - `email.bounced` (permanent rejection), `email.complained` (marked as spam)
  - `email.opened`, `email.clicked`
  - `email.failed` (invalid recipient, key or domain, or quota), `email.suppressed`, `email.received`
  - also `suppression.added`/`suppression.removed`, plus domain and contact events
  - Retries keep the same `svix-id`, so dedupe on it.
  — [Resend webhook event types](https://resend.com/docs/dashboard/webhooks/event-types)
- Webhook verification: read the `svix-id`, `svix-timestamp` and `svix-signature` headers and verify the raw request body. Re-stringified JSON breaks the check. Call `resend.webhooks.verify({ payload, headers: {id, timestamp, signature}, webhookSecret })`, which throws if invalid, or use `new Webhook(secret).verify(payload, headers)` from the `svix` library. — [Resend verify webhooks](https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests)
- DNS records — [Resend DNS guides (search summary)](https://resend.com/docs/add-a-domain.md); [DreamHost guide](https://resend.com/docs/guides/dns/dreamhost):
  - MX on the `send` subdomain (return path).
  - TXT SPF on `send`, for example `v=spf1 include:amazonses.com ~all`.
  - DKIM TXT on `resend._domainkey`.
  - The host field takes only the subdomain part. Verification usually takes about 15 minutes and can take up to 72 hours.
  - These come from a search-result summary of Resend's provider guides, not a full fetch; always copy exact values from the dashboard.
- You choose a sending region per domain. A custom return-path subdomain and enforced TLS are both configurable. — [Resend domains](https://resend.com/docs/dashboard/domains/introduction)
- Test addresses — [Resend test emails](https://resend.com/docs/dashboard/emails/send-test-emails):
  - `delivered@resend.dev`
  - `bounced@resend.dev` (SMTP 550 5.1.1)
  - `complained@resend.dev`
  - `suppressed@resend.dev`
  - `+label` suffixes are supported except on `suppressed@`.
  - Test sends count against quota.
- List-Unsubscribe is added via the `headers` param. Resend does not manage lists for transactional mail. The unsubscribe endpoint must accept POST (returning 200 or 202) and show a page on GET. — [Resend unsubscribe guide](https://resend.com/docs/dashboard/emails/add-unsubscribe-to-transactional-emails)
- Tracking — [Resend tracking](https://resend.com/docs/dashboard/domains/tracking):
  - Open and click tracking are disabled by default and set per domain; they need a verified tracking-subdomain CNAME.
  - Opens use a 1x1 GIF, and clicks rewrite links through the tracking subdomain.
  - Resend advises disabling open tracking for transactional mail to maximise inbox placement, because providers may treat it as a promotional signal.
  - Apple's privacy features auto-open mail, producing false opens.
  - Only track on the domain used for Broadcasts.
- React Email and MJML:
  - MJML generates Outlook wrappers and VML itself. Plain React Email leaves more Outlook handling to the developer, and its preview simulates clients rather than rendering them. — [Nuntly comparison](https://nuntly.com/email-frameworks/react-email-vs-mjml); [PkgPulse 2026](https://www.pkgpulse.com/guides/react-email-vs-mjml-vs-maizzle-email-template-2026)
  - One source claims `@react-email/components` is deprecated; I could not verify this.
  - Resend's `react` param is Node-only. — [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)

### Inferences
- The free tier's cap of 100 emails a day is the practical limit for a small store. Each order may trigger confirmation, shipped and delivered emails plus admin copies, so 100 a day is roughly 25–33 orders. Monitor `email.failed` for quota errors.
- Example idempotency key: `order-${orderId}-confirmation`. This prevents duplicate sends when an Express handler or payment webhook retries.
- On `email.bounced` or `email.complained`, flag the customer's email in the database and stop sending non-essential mail to it.
- Express webhook route: use `express.raw({ type: 'application/json' })` on that route only, before any global `express.json()`, so the raw body is available for verification.
- For a vanilla Express project with no React, hand-written HTML plus a tiny template-literal renderer is sufficient. MJML is worth adding only if many templates need complex multi-column Outlook layouts.

### Gaps
- The retry schedule for Resend webhooks was not documented on the fetched page.
- Rate-limit response headers (for example `ratelimit-remaining`) were not confirmed.

## Q8. Testing tools and tracking/attachment considerations

### Takeaway
Free testing stack:
- Resend test addresses for bounce and complaint flows.
- Real sends to Gmail (web, Android, iOS), Apple Mail and Outlook accounts.
- Gmail Postmaster Tools for domain spam rate.
- Litmus (paid) if cross-client screenshots are needed. It now includes Gmail app dark-mode testing.

Keep open tracking off for transactional mail. Prefer a link to an invoice page over large PDF attachments, though the spam-risk claim is unverified.

### Cited Findings
- Gmail spam rate is calculated daily and visible in Postmaster Tools. — [Google sender FAQ](https://support.google.com/a/answer/14229414)
- Litmus tests dark mode in the Gmail app on Android 10 and iOS. — [Litmus](https://www.litmus.com/blog/new-in-litmus-extended-dark-mode-testing)
- React Email's preview simulates client switching rather than rendering in real clients. — [PkgPulse 2026](https://www.pkgpulse.com/guides/react-email-vs-mjml-vs-maizzle-email-template-2026)
- Open-rate limitations: blocked images, Apple privacy auto-opens and Gmail clipping make opens statistically unreliable, and open tracking may hurt transactional inbox placement. — [Resend tracking](https://resend.com/docs/dashboard/domains/tracking)
- Resend attachments can be up to 40 MB total after Base64 encoding. — [Resend Send Email API](https://resend.com/docs/api-reference/emails/send-email)

### Inferences
- For local preview, write the rendered HTML to a file and open it in a browser (for example under `--directory pages` or a scratch folder), then send a real test to `delivered@resend.dev` plus your own Gmail and Outlook inboxes.
- For invoices, attach a small (under about 200 KB) PDF only if customers need it, for example for GST records. Otherwise link to an authenticated order page.

### Gaps
- Mail-tester.com, Email on Acid, Parcel and other alternatives were not fetched.
- Apple Mail Privacy Protection mechanics (proxying and prefetching of remote images) were only covered indirectly by Resend's note about Apple's privacy features.
- I found no primary source quantifying the spam-filter risk of PDF attachments in transactional mail.
