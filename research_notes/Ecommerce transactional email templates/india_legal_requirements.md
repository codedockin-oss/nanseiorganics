# Indian legal and regulatory requirements for order, invoice and marketing emails (small online seller of packaged organic food, own website, inventory model)

Scope note: research done 2026-12-20. Two official government sites (consumeraffairs.nic.in and taxinformation.cbic.gov.in) refused connections or failed TLS checks, so the E-Commerce Rules findings come from law-firm summaries and search snippets, not the gazette text. The Rule 46 findings come from the cbic-gst.gov.in invoice-rules page, which is official but simplified. Anything marked "verify" should be checked against the gazette or with a CA or lawyer before it goes into templates.

## Consumer Protection (E-Commerce) Rules, 2020 and CCPA Dark Patterns Guidelines, 2023

### Takeaway
A seller running its own website and selling its own stock is an "inventory e-commerce entity". It must follow the general duties for all e-commerce entities (disclose its legal name, address, customer care and grievance officer contacts; acknowledge complaints within 48 hours and resolve them within one month; record explicit consent for each purchase with no pre-ticked boxes) and the inventory-entity duties (disclose return, refund, exchange, warranty, delivery, payment and grievance policies; show the total price; accept returns of defective, deficient or late goods). The 2023 Dark Patterns Guidelines ban 13 practices. Drip pricing, false urgency, basket sneaking, confirm shaming, subscription traps and nagging bear directly on checkout, abandoned-cart and promo emails.

### Cited Findings
- The Rules were notified under the Consumer Protection Act, 2019 as GSR 462(E) dated 23.07.2020. — [IndiaLaw / search summary](https://www.indialaw.in/md/blog/civil/consumer-protection-e-commerce-rules/); [Khaitan & Co](https://khaitanco.com/thought-leaderships/Stricter-Regulations-on-E-Commerce-The-Consumer-Protection-E-Commerce-Rules-2020)
- All e-commerce entities must disclose their legal name, office locations, website details, and customer care and grievance officer contact details. — [Khaitan & Co](https://khaitanco.com/thought-leaderships/Stricter-Regulations-on-E-Commerce-The-Consumer-Protection-E-Commerce-Rules-2020)
- Complaint timelines: "A timeline of 48 hours for acknowledgment and one month for redressal has been prescribed." — [Khaitan & Co](https://khaitanco.com/thought-leaderships/Stricter-Regulations-on-E-Commerce-The-Consumer-Protection-E-Commerce-Rules-2020)
- Secondary sources say the grievance officer must acknowledge a complaint within 48 hours and generate a ticket number so the consumer can track its status. — [Mondaq](https://www.mondaq.com/india/dodd-frank-consumer-protection-act/985606/the-consumer-protection-e-commerce-rules-2020); [Nyaaya](https://nyaaya.org/?p=789)
- One source says the 48-hour acknowledgement applies to the seller's grievance officer as well as the platform's. A Lok Sabha answer cites Rule 6(5)(d) for sellers on marketplaces. — [Lakshmikumaran & Sridharan](https://www.lkslaw.com/insights/news/e-commerce-consumer-protection-e-commerce-rules-2020-notified); [Lok Sabha answer AU2383](https://eparlib.nic.in/bitstream/123456789/1468044/1/AU2383.pdf)
- Entities must appoint a nodal person or senior designated functionary for compliance. They may not charge cancellation fees unless they bear similar charges when they cancel unilaterally. They must "record explicit consent for each purchase" and not record consent automatically, for example through pre-ticked boxes. They may not manipulate prices for unreasonable profit or discriminate among consumers of the same class. — [Khaitan & Co](https://khaitanco.com/thought-leaderships/Stricter-Regulations-on-E-Commerce-The-Consumer-Protection-E-Commerce-Rules-2020)
- Inventory e-commerce entity duties: disclose return, refund, exchange, warranty, delivery, payment and grievance policies; provide notices required under applicable law; "display the total price of the product"; keep ads consistent with the actual goods; and "do not refuse to accept returns" of goods that are defective, deficient or delivered late (force majeure excepted). — [Khaitan & Co](https://khaitanco.com/thought-leaderships/Stricter-Regulations-on-E-Commerce-The-Consumer-Protection-E-Commerce-Rules-2020)
- Seller-level product information on marketplaces includes country of origin, grievance officer details and an authenticity guarantee. These are marketplace duties, but they are a reasonable benchmark for what an inventory seller shows per item. — [Khaitan & Co](https://khaitanco.com/thought-leaderships/Stricter-Regulations-on-E-Commerce-The-Consumer-Protection-E-Commerce-Rules-2020)
- Proposed amendments were published for comment in June–July 2021 (comments compiled up to 21 July 2021). Search summaries call the rules "later proposed for amendment", and I found no evidence the 2021 draft was ever finalised. — [PRS India comments compilation](https://PRSINDIA.org/files/bills_acts/bills_parliament/2021/CommentseCommerce_Rules2020_upto_21July2021.pdf)
- Dark patterns: the CCPA notified the Guidelines for Prevention and Regulation of Dark Patterns, 2023 on 30 November 2023 under Section 18 of the CPA 2019. They cover platforms, advertisers and sellers and list 13 specified dark patterns (the September 2023 draft had 10): false urgency, basket sneaking, confirm shaming, forced action, subscription trap, interface interference, bait and switch, drip pricing, disguised ads, nagging, and others. — [Mondaq overview](https://www.mondaq.com/article/1844140/ccpas-guidelines-on-dark-patterns-an-overview); [Deloitte alert](https://www2.deloitte.com/content/dam/Deloitte/in/Documents/tax/in-tax-gbt-the-guidelines-for-prevention-and-regulation-of-dark-patterns-noexp.pdf); [Vikaspedia](https://en.vikaspedia.in/viewcontent/social-welfare/social-awareness/consumer-education/the-guidelines-for-prevention-and-regulation-of-dark-patterns-2023)
- Drip pricing covers hiding price elements or revealing them late, charging more than the amount shown at checkout, and calling something free without disclosing ongoing costs. Reported enforcement examples are Zepto (handling and membership fees added at checkout) and FirstCry (prices described as tax-inclusive, then GST added at checkout). — [Bar & Bench](https://www.barandbench.com/law-firms/view-point/from-nudge-to-notice-what-indias-dark-pattern-orders-mean-for-digital-business); [Legal500](https://www.legal500.com/intelligence/india/consumer-protection/dark-patterns-in-india)
- On 5 June 2025 the CCPA advised e-commerce platforms to self-audit for dark patterns within three months and to consider publishing self-declarations of compliance. Flipkart published one. — [India Briefing](https://www.india-briefing.com/news/flipkarts-dark-pattern-self-audit-what-it-means-for-businesses-in-india-40173.html/); [IAPP](https://iapp.org/news/a/india-s-ccpa-guidelines-on-dark-patterns-welcome-signal-but-law-is-still-soft)
- One law-firm piece reports the CCPA has moved to monetary penalties for some dark-pattern violations. — [Bar & Bench](https://www.barandbench.com/law-firms/view-point/from-nudge-to-notice-what-indias-dark-pattern-orders-mean-for-digital-business)

### Inferences
- Order confirmation and shipping emails should carry, as a minimum: the legal entity name, registered or office address, a customer care phone and email, the grievance officer's name and contact, and links to the return/refund/exchange, shipping/delivery and payment policies. The rules require this information to be "displayed" on the platform. Repeating it in emails is best practice, not an express email rule as far as I could verify.
- The complaint acknowledgement email (sent automatically when a customer contacts support or raises a return) should go out within 48 hours, give a ticket or reference number, and state the one-month resolution window.
- Price breakdowns in order emails must match checkout exactly: item price, GST treatment ("inclusive of GST" only if true), shipping and any COD or handling fee. Under drip-pricing rules, no fee may appear in an email that was not shown before payment.
- Abandoned-cart emails: no fake scarcity ("only 2 left" unless true), no fake countdown, no adding items to the cart, no shaming copy ("Don't you care about your health?"), and no repeated nagging. Send a small, capped number of reminders, and only to people who consented to marketing (see the DPDP section). Whether an abandoned-cart reminder is "transactional" or "marketing" is unsettled. Treating it as marketing is the safer course.
- The rules do not specifically ban "free shipping" claims, but if shipping is free only above a threshold, the threshold must be stated up front.

### Gaps
- I could not reach the gazette text on consumeraffairs.nic.in (connection refused), so exact rule numbers and wording are unverified. Examples are the ticket-number requirement, the clauses on refunds "within a reasonable period" and the "country of origin" clause for inventory entities. Verify against GSR 462(E).
- I did not retrieve the full official list of 13 dark patterns or the exact definitions of nagging and false urgency. Check the CCPA notification of 30 Nov 2023.
- I found no confirmed 2022–2026 amendment to the E-Commerce Rules themselves. The status of the 2021 draft amendments (flash-sale restrictions, chief compliance officer and similar) is unconfirmed.

## GST: tax invoice contents, B2C issuance, e-invoicing, unregistered sellers, rates for the product range

### Takeaway
A GST-registered seller must issue a tax invoice with the Rule 46 particulars, including for B2C sales. For unregistered buyers, the buyer's name, address, delivery address and state are mandatory only when taxable value is Rs 50,000 or more. A seller registered under composition, or supplying only exempt goods, issues a bill of supply (Rule 49) instead. Following the 56th GST Council meeting (3 Sep 2025, effective 22 Sep 2025), most packaged and labelled staples in this range appear to be at 5% or nil. Each SKU's HSN and rate needs CA confirmation.

### Cited Findings
- Tax invoice particulars: supplier name, address and GSTIN; consecutive serial number unique for the financial year (one or more series; letters, numerals, hyphens/dashes and slashes allowed); date of issue; recipient name, address and GSTIN/UIN if registered; HSN code; description; quantity and unit; total value; taxable value after discount; rate and amount of tax (CGST, SGST/UTGST, IGST, cess); place of supply with state name for inter-State supplies; delivery address if different from the place of supply; whether tax is payable on reverse charge; and the "signature or digital signature of the supplier or his authorized representative". — [CBIC GST Invoice Rules page](https://cbic-gst.gov.in/gst-invoice-rules.html)
- For an unregistered recipient with taxable value of Rs 50,000 or more, the invoice must also show the recipient's name and address, the delivery address, and the state name and code. — [CBIC GST Invoice Rules page](https://cbic-gst.gov.in/gst-invoice-rules.html)
- Bill of supply particulars: supplier name, address and GSTIN; serial number; date; recipient details if registered; HSN; description; value; signature or digital signature. The Rs 50,000 unregistered-recipient proviso applies with necessary changes. — [CBIC GST Invoice Rules page](https://cbic-gst.gov.in/gst-invoice-rules.html)
- Rule 46 is issued under section 31 and applies to tax invoices "issued by the registered person". — [CBIC tax information portal, Rule 46](https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/rules/cgst_rules/active/chapter6/rule46_v1.00.html) (search snippet; page failed TLS on fetch)
- The 16-character serial-number limit is commonly cited in secondary sources but was not on the CBIC summary page fetched. — [CBIC GST Invoice Rules page](https://cbic-gst.gov.in/gst-invoice-rules.html) (absence noted)
- The 56th GST Council met on 3 Sep 2025, and the new rates took effect 22 Sep 2025 (Notification 9/2025-Central Tax (Rate) dated 17 Sep 2025). — [Cleartax](https://cleartax.in/s/56th-gst-council-meet-news); [GST Council press release](https://gstcouncil.gov.in/sites/default/files/2025-09/press_release_press_information_bureau.pdf); [TaxGuru](https://taxguru.in/goods-and-service-tax/govt-notifies-revised-gst-rates-wide-array-goods-wef-22nd-sep-2025.html)
- Millet flour (at least 70% millets): 0% loose, 5% pre-packaged and labelled. — [Udayavani](https://english.udayavani.com/article/english-news/gst-council-decides-to-levy-5-pc-tax-on-millet-based-flour-if-sold-in-pre-packaged-and-labelled-form-fm/1544185)
- Dried figs (heading 0804) are listed at 5%. Other dried fruit (0813) reportedly moved from 12% to 5%. — [TaxGuru rate notification summary](https://taxguru.in/goods-and-service-tax/govt-notifies-revised-gst-rates-wide-array-goods-wef-22nd-sep-2025.html); [WB Commercial Taxes consolidated rate chart (16 Apr 2026)](https://comtax.wb.gov.in/GST/GST_PPU/CONSOLIDATED%20GST%20RATE%20CHART%20OF%20GOODS_20260416.pdf)
- Tea (0902) appears in the notification. Older charts show 5%, and the post-September rate was not confirmed in search results. — [CBIC rates page](https://cbic-gst.gov.in/gst-goods-services-rates.html)

### Inferences
- If registered: email a tax invoice (PDF or HTML) with every order. Use a single invoice series per financial year (e.g. NSO/2026-27/0001). Split tax by place of supply: CGST + SGST if the buyer is in Karnataka, IGST otherwise. Show the HSN on each line. A digital signature, or the system-generated wording, should be confirmed with a CA.
- The shipping charge is part of the composite supply and generally taxed at the rate of the principal goods. If the cart mixes rates, how to apportion shipping is a CA question.
- If not registered, the seller should not issue a "tax invoice" or charge GST. An order receipt or cash memo is still needed, and the FSSAI number must be on it (see FSSAI section).
- "Fig powder", herbal or flower teas, and dried flowers have uncertain HSN classification (0804/0813/0909/0910/1211/2106/0902, depending on composition and processing). Rates may range from nil to 5% to 18%. Do not hard-code rates in templates; take them per SKU from the product master.

### Gaps
- Registration threshold (generally Rs 40 lakh aggregate turnover for intra-State goods suppliers in Karnataka; Rs 20 lakh for some States) and whether selling via one's own website triggers compulsory registration: not verified in this session. Recollection only: sec. 24(ix) compulsory registration applies to supplies *through an e-commerce operator* (marketplace), not one's own site, and some relaxations were made from Oct 2023 for small sellers. Confirm with a CA.
- E-invoicing (IRN/QR) threshold: not verified this session. Recollection only: mandatory for B2B invoices of taxpayers with aggregate annual turnover above Rs 5 crore. B2C invoices are outside IRN, and a B2C dynamic-QR requirement applies only above Rs 500 crore. Either way, a small seller is exempt. Verify.
- HSN digit requirement (4 digits below Rs 5 crore AATO, 6 above; Notification 78/2020-CT) and the consolidated-invoice option for B2C supplies under Rs 200 (section 31(3)(b)): not verified in this session.
- The exact post-22 Sep 2025 rates for pre-packaged labelled rice, wheat and other flours, herbal infusions and dried flowers were not confirmed from the notification text.

## FSSAI: licence number on invoices and e-commerce FBO obligations

### Takeaway
Every food business must print its 14-digit FSSAI licence or registration number on invoices, bills, cash memos and receipts, under an FSSAI order of 8 June 2021. A July 2025 FSSAI directive repeats this for e-commerce platforms and asks for Food Safety Connect app details on consumer-facing documents. Order and invoice emails should carry the FSSAI number.

### Cited Findings
- FSSAI order dated 8 June 2021 requires the licence number on "Tax Invoices": purchase invoices, cash receipts, cash memos and bills. Exempt are system-generated government documents such as the GST e-way bill. — [Alpha Partners via Legal500](https://www.legal500.com/intelligence/india/food-drugs-healthcare-life-sciences/mandating-the-declaration-of-fssai-license-number-on-tax-invoices)
- Effective date conflict. Legal500/Alpha Partners and Deccan Herald give 1 October 2021 ("display FSSAI number on all invoices from Friday"). Tally Solutions says "mandatory from 1st January 2022", which may reflect a later deferral. — [Legal500](https://www.legal500.com/intelligence/india/food-drugs-healthcare-life-sciences/mandating-the-declaration-of-fssai-license-number-on-tax-invoices); [Deccan Herald](https://deccanherald.com/business/food-businesses-to-display-fssai-number-on-all-invoices-from-friday-as-rule-set-to-come-into-effect-1035802.html); [Tally Solutions](https://tallysolutions.com/accounting/fssai-registration-number-on-invoices-mandatory-from-1st-january-2022). Either way, the requirement has been in force since 2022 at the latest.
- The stated purpose is to let Food Safety Officers trace an FBO after a consumer complaint. The licence number was already required on the package's principal display panel under the FSS Act, 2006 and the 2011 Licensing and Registration Regulations. — [Legal500](https://www.legal500.com/intelligence/india/food-drugs-healthcare-life-sciences/mandating-the-declaration-of-fssai-license-number-on-tax-invoices)
- July 2025: the FSSAI CEO directed e-commerce platforms to show the FSSAI licence or registration number on every receipt, invoice and cash memo given to consumers, and to show Food Safety Connect app information. — [FSSAI press release, July 2025](https://www.fssai.gov.in/upload/press_release/2025/07/686de1a02fceePress%20Release%20e-commerce%20Meeting.pdf); [India TV News](https://www.indiatvnews.com/technology/news/license-number-on-receipts-training-for-food-handles-fssai-issues-new-instructions-for-e-commerce-entities-2025-07-08-997991)
- December 2024 FSSAI advisory: e-commerce FBOs should prominently display seller FSSAI numbers (and hygiene ratings), and no seller may be listed without a valid licence or registration displayed. — [FSSAI advisory Dec 2024](https://fssai.gov.in/upload/advisories/2024/12/674efa161d756Adobe%20Scan%203%20Dec%202024.pdf)
- Invoicing tools (Zoho, Tally) provide a field for the 14-digit FSSAI number on invoice templates. — [Zoho Invoice KB](https://zoho.com/invoice/kb/general/add-fssai-transactions.html)

### Inferences
- Put "FSSAI Lic./Reg. No.: XXXXXXXXXXXXXX" on the tax invoice or bill and in the footer of every order email. It costs nothing and removes doubt about whether an email counts as a "receipt".
- If the seller also sells through marketplaces, the marketplace will separately require the number on listings.
- The FSS (Labelling and Display) Regulations 2020 and the 2017/2018 e-commerce FBO guidance require mandatory label information to be shown on the product page before sale. Only the licence number is clearly required on invoices.

### Gaps
- The original 2021 order PDF on fssai.gov.in returned 404, so the exact wording and any deferral were not verified.
- The 2017 "Guidelines for operations of e-Commerce FBOs" and the e-commerce provisions in the FSS (Licensing and Registration) Amendment Regulations 2018 (e.g. remaining shelf life of at least 30% or 45 days at delivery, product-page label display) were not retrieved this session. This is recollection only; verify.

## Digital Personal Data Protection Act 2023 and DPDP Rules 2025: consent for marketing, notice, withdrawal, retention, legitimate use

### Takeaway
The DPDP Rules were notified 13/14 November 2025, and most substantive obligations (notice, consent, legitimate use, security, retention, data principal rights) take effect 18 months later, on 13 May 2027. Consent is the main basis for marketing email. Order-fulfilment processing may rely on the section 7(a) "voluntarily provided for a specified purpose" legitimate use, but the scope of 7(a) is debated. Build opt-in marketing consent, a clear notice and one-click withdrawal now.

### Cited Findings
- The DPDP Rules, 2025 were notified on 14 November 2025 per PIB (some outlets give 13 November, the gazette date). Rules 1, 2 and 17–21 (Data Protection Board) took effect immediately. Rule 4 (consent managers) takes effect after one year, on about 13 Nov 2026. Rules 3, 5–16, 22 and 23 (notice, security, breach, retention, rights and similar core obligations) take effect after 18 months, on about 13 May 2027. — [PIB document](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf); [YourStory](https://yourstory.com/2025/11/digital-personal-data-protection-dpdp-rules-2025-rollout-over-18-months); [Mondaq](https://webiis10.mondaq.com/india/data-protection/1706722/legal-update-digital-personal-data-protection-rules-2025); [Storyboard18](https://www.storyboard18.com/amp/digital/breaking-govt-notifies-final-dpdp-rules-sets-staggered-rollout-with-key-obligations-for-data-fiduciaries-84201.htm)
- Email addresses are personal data and email marketing is "processing" under the DPDP Act, which requires opt-in consent through a clear, itemised notice. — [TTA client alert, Aug 2023](https://tta.in/annual-maintenance-email-marketing-india/)
- Consent is effectively the only legal basis for most commercial processing, which makes direct marketing hard. — [Chambers](https://chambers.com/articles/digital-personal-data-protection-act-and-direct-marketing-radical-shifts-expected)
- An unsubscribe option in marketing emails would qualify as a consent-withdrawal or opt-out mechanism. — [Chambers practice guide 2025](https://practiceguides.chambers.com/practice-guides/data-protection-privacy-2025/india)
- Granularity: commentators argue consent must be specific to each purpose, so a bundled "I agree to T&Cs and marketing" box is risky. — [Bar & Bench](https://www.barandbench.com/view-point/opt-in-consent-digital-personal-data-protection-act-granular-specific-approach)
- JSA says the DPDP Rules are expected to curb mass "Diwali Dhamaka"-style promotional campaigns sent without consent. — [JSA](https://www.jsalaw.com/?p=55590)
- Section 7(a) legitimate use (no consent needed) applies where the data principal voluntarily provided data for a specified purpose and has not indicated non-consent to its use. It is limited to that purpose. The Act does not define "voluntarily provided". One view is that if the business initiated the collection, it should rely on consent. The Rules are silent on purchase scenarios. — [Taxmann](https://www.taxmann.com/post/blog/legitimate-uses-section-7-dpdp-act); [LiveLaw](https://www.livelaw.in/articles/interpreting-voluntarily-provided-section7a-dpdp-act-524783); [Bar & Bench (Poovayya)](https://www.barandbench.com/law-firms/view-point/voluntary-provision-of-data-under-the-dpdp-act); [ELP](https://elplaw.in/leadership/legitimate-use-and-its-probable-boundaries/)
- When the DPDP Act and Rules come fully into force, IT Act sections 43A and 72A (the current data-protection provisions) are repealed or replaced. — [Linklaters](https://www.linklaters.com/en/insights/data-protected/data-protected---india)

### Inferences
- Transactional emails (order confirmation, payment receipt, shipping, delivery, refund, complaint acknowledgement, password reset) are processing for the purpose the customer gave their email for. They can rely on section 7(a), or on consent captured at checkout through the privacy notice. They need no unsubscribe link, and must contain no promotional content. A "you may also like" block would turn them into marketing.
- Marketing emails (newsletters, offers, abandoned-cart nudges, win-back, review requests with discount offers): opt-in checkbox, unticked by default (also required by the E-Commerce Rules' ban on pre-ticked consent). Keep a record of when and how consent was given. Each email needs a working unsubscribe link and the sender's identity and contact. Honour withdrawal promptly and make it as easy as giving consent.
- The privacy notice (linked from the signup and checkout pages and email footers) should state the data collected, the purposes, how to withdraw consent, how to exercise rights or complain, and the contact person. The Rules' notice requirements apply from May 2027, but building them now avoids rework.
- A small seller is very unlikely to be a "Significant Data Fiduciary" or to fall in the Rules' special retention class for large e-commerce entities.

### Gaps
- Not verified this session (recollection only): Rule 3 notice contents; Rule 8 and the Third Schedule (e-commerce entities with at least 2 crore registered users must erase data 3 years after the user's last approach, with 48 hours' prior notice before erasure); a one-year log-retention requirement; the Act's penalty schedule (up to Rs 250 crore for security failures). Verify against the gazetted Rules.
- Whether abandoned-cart emails can rely on 7(a) or need marketing consent is unresolved in Indian guidance.

## Anti-spam rules for email in India (IT Act / IT Rules / TRAI)

### Takeaway
India has no dedicated anti-spam statute for email, no CAN-SPAM equivalent. TRAI's TCCCPR 2018 covers SMS and voice calls, not email. For email, the operative constraints are DPDP consent (once in force), the consumer-protection rules on misleading ads and dark patterns, and general IT Act provisions. The practical expectation is opt-in plus a clear unsubscribe in every marketing email.

### Cited Findings
- "India does not have a comprehensive law or regulatory authority governing email marketing activities." — [TTA client alert, Aug 2023](https://tta.in/annual-maintenance-email-marketing-india/)
- TRAI's 2018 Telecom Commercial Communication Customer Preference Regulations target mobile spam (SMS and calls), not email. — [law.asia](https://law.asia/phishing-and-spam-regulation/); [Tanla](https://tanla.com/blog-posts/understanding-the-legal-frameworks-anti-spam-laws-and-the-dpdp-act)
- Practice guides recommend a working unsubscribe link in every marketing email, which also serves as the DPDP opt-out mechanism. — [Chambers practice guide 2025](https://practiceguides.chambers.com/practice-guides/data-protection-privacy-2025/india)

### Inferences
- Treat DPDP consent plus unsubscribe as the standard for email now. Mailbox-provider rules (Gmail and Yahoo bulk-sender requirements: one-click List-Unsubscribe header, SPF/DKIM/DMARC) are practically binding for deliverability even though they are not Indian law.
- Promotional SMS or WhatsApp sent alongside email falls under TRAI DLT registration (SMS) or Meta's opt-in policy (WhatsApp). Both are out of scope for email templates.

### Gaps
- No source confirmed whether IT Act s.66A, struck down in 2015 and sometimes cited for offensive messages, was ever relevant to spam. Not needed for templates.

## Legal Metrology (Packaged Commodities) Rules, 2011: e-commerce declarations

### Takeaway
Rule 6(10), inserted in 2017, requires e-commerce entities other than marketplace-model ones to display the Rule 6(1) declarations on their website or app for each packaged product. These are the manufacturer/packer/importer name and address, country of origin, common or generic name, net quantity, MRP, date of manufacture or import, best-before or use-by, and consumer care details. This governs the product page before sale. It is not an express requirement for order emails, but showing net quantity and MRP on email item lines is good practice and consistent with "total price" transparency.

### Cited Findings
- Rule 6(10) requires an e-commerce entity to "mandatorily display declarations specified in Rule 6(1)" on its digital network. Marketplace-model entities are exempt in some respects. The declarations include manufacturer or importer name and address, country of origin, generic name, net quantity and date details. — [SCC Online](https://www.scconline.com/blog/?p=264726); [LKS](https://www.lkslaw.com/insights/articles/aiming-greater-transparency-on-sale-of-packaged-commodity-online); [Corpbiz](https://corpbiz.io/learning/applicability-of-legal-metrology-on-e-commerce-marketplaces/)
- 2022 amendments: the March 2022 amendment pushed enforcement of the 2021 declaration changes to 1 Oct 2022. The July 2022 second amendment allowed QR-code declarations for electronics. The third amendment concerned loose garments. — [PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=1854289); [TaxGuru](https://taxguru.in/corporate-law/legal-metrology-packaged-commodities-second-amendment-rules-2022.html)
- A consolidated copy notes a further Legal Metrology (Packaged Commodities) (Amendment) Rules, 2025, w.e.f. 24 Oct 2025. Its content was not reviewed. — [Khaitan consolidated PCR (2026)](https://www.khaitanco.com/sites/default/files/2026-03/Legal%20Metrology%20%28Packaged%20Commodities%29%20Rules%202011.pdf)

### Inferences
- On item lines in order emails, include the product name with net quantity (e.g. "Foxtail millet, 1 kg"), quantity, unit price and line total, and MRP if the selling price differs (a strikethrough MRP is common but must be the real MRP on the pack). Never charge above MRP.
- Best-before and manufacturer details belong on the product page and pack. They need not appear in emails.

### Gaps
- The full current text of Rule 6(1) after 2021–2025 amendments (e.g. whether unit sale price is now mandatory, and the date-of-manufacture vs date-of-import wording) was not verified. The content of the Oct 2025 amendment is unknown.

## RBI rules on failed transactions and refunds (TAT harmonisation, 2019)

### Takeaway
RBI circular RBI/2019-20/67 (20 September 2019) sets auto-reversal deadlines and Rs 100 per day compensation, payable by the bank or PSP, not the merchant. For UPI or card payments where the customer's account is debited but the merchant never receives confirmation, reversal is due within T+5 days, with Rs 100 per day after that. For failed UPI P2P credits, the deadline is T+1. These numbers are useful in "payment failed / money deducted" emails.

### Cited Findings
- Circular: "Harmonisation of Turn Around Time (TAT) and customer compensation for failed transactions using authorised Payment Systems", RBI/2019-20/67, 20 Sep 2019. — [RBI notification 11693](https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=11693); [NPCI circular OC-93](https://www.npci.org.in/PDF/npci/imps/circular/2019/IMPS-UPI-I-OC-93-I-FY-19-20-I-Harmonisation-of-Turn-Around-Time(TAT)-and-customer-compensation-for-failed-transaction.pdf)
- UPI, where the account is debited but the beneficiary is not credited: auto-reversal by T+1, with Rs 100 per day if delayed beyond T+1. — [RBI notification 11693](https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=11693)
- Merchant payments, where the account is debited but confirmation is not received at the merchant: auto-reversal within T+5 days, with Rs 100 per day if delayed beyond T+5. — [RBI notification 11693](https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=11693); [Paytm explainer](https://paytm.com/blog/payments/upi/bank-responsibility-for-failed-upi-transaction)
- "T" is the day of transaction and refers to the calendar date. — [RBI notification 11693](https://www.rbi.org.in/scripts/NotificationUser.aspx?Id=11693)
- One secondary source claims a new RBI scheme took effect 1 July 2026. This is unverified and from a single source. — [The420](https://the420.in/?p=103904)

### Inferences
- A "payment failed but amount debited" email can say something like: "If money left your account but the order wasn't placed, your bank or UPI app reverses it automatically, usually within 5 days (RBI rules). If it hasn't come back by then, contact your bank with the UTR number; we can help."
- The circular does not govern merchant-initiated refunds for returns or cancellations. Those depend on the store's refund policy and the gateway (typically 5–7 business days to source). The E-Commerce Rules require refund timelines to be disclosed.

### Gaps
- Whether RBI replaced or updated the 2019 TAT circular in 2025–2026 (the single-source "1 July 2026 scheme" claim) was not verified. Check rbi.org.in before quoting exact numbers in live templates.
- Card "debited but no confirmation" timelines at merchant level match T+5 in the circular summary, but card-specific lines were not individually verified.
