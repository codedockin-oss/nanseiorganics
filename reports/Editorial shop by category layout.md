# Let heritage rice anchor the mosaic

The proven editorial "Shop by category" pattern comes from premium Shopify themes more than from food brands. That pattern is one large feature tile beside smaller tiles, with names set on the photos. Shopify's Dawn Collage, Fluorescent Spark's Mosaic and Shopify Horizon's Bento all ship it. Brightland sets names over category photos, but no premium food or grocery brand measured in this research used a true asymmetric bento for categories. For Nansei Organics, going bolder therefore means borrowing a theme-proven structure, not copying a food brand. The structure that fits five square photos best is a **4-column grid with Heritage Rice as a 2×2 feature beside a 2×2 block of the other four**. Every crop stays exactly 1:1, so none of the still-lifes is trimmed. Phones get rice full width at 4:3, then a 2×2 grid, with all five categories visible in about one screen. The hard constraint is legibility. Measured on Nansei's own photos, white text over the raw images scores only **1.1–1.5:1**, because the cream cloth in the label zone reaches near-white. A forest-green (#0f2218) scrim at **≥62% opacity behind every glyph guarantees 4.5:1 over any pixel, even pure white**. The spec below uses 72%, anchored to the caption rather than the tile so it grows when a name wraps. Gold (#c9a84c) fails as text on that scrim (about 2.7:1), so it stays a decorative hairline. No published study compares bento grids with equal grids for category clicks. The feature tile will pull attention by size alone, and that is the reason to give it the 11-product rice range.

## Themes, not food brands, are where the feature-tile pattern lives

On 20 December 2026, measured live pages showed the feature-tile layout mostly in theme demos. **Dawn's Collage** puts a large tile across 2 of 3 columns and 2 rows, with two small squares stacked in the third column. On the demo at 1440px, that meant a **731×813px feature beside two 361×361px squares, with an 8px gap and 0 radius**, and an image `transition: transform 0.5s` ([Dawn demo](https://theme-dawn-demo.myshopify.com/), [Dawn collage.css](https://raw.githubusercontent.com/Shopify/dawn/main/assets/collage.css)). The section takes a maximum of **3 blocks**, and the feature is simply the first one. Nothing chooses it automatically ([Dawn collage.liquid](https://raw.githubusercontent.com/Shopify/dawn/main/sections/collage.liquid)). **Fluorescent Spark's Mosaic** offers seven block shapes, text placement in any of nine quadrants, and an overlay-opacity slider ([Spark docs](https://help.fluorescent.co/spark/pages/theme-sections/mosaic-grid)). Its demo used 408px columns with a 20px gap. The feature tile carried a single 18px line and a "SHOP NOW" button on a **solid light panel, with the overlay layer set to opacity 0** ([Spark demo](https://spark-theme-spark.myshopify.com/pages/lookbook)). **Shopify Horizon**, the 2025+ reference theme, has a Bento layout with a dedicated 5-item template on a 12-column grid (`'A A A B B B B B B C C C' 'D D D D D D E E E E E E'`). It uses fixed card heights and a default 8px gap ([Horizon bento-grid.liquid](https://raw.githubusercontent.com/Shopify/horizon/main/snippets/bento-grid.liquid)).

Brands are more conservative. **Brightland** sets centred white 32px names on 330×460 portrait photos in a sideways rail, with no counts and no buttons ([Brightland](https://brightland.co/)). **The Whole Truth** uses a solid colour band per category under each pack shot ([The Whole Truth](https://www.thewholetruthfoods.com/)). **Le Labo** gets closest to a hierarchy, with four larger editorial cards above four small category tiles, but as two rows rather than one bento ([Le Labo](https://www.lelabofragrances.com/)). Pure & Sure, Diaspora Co. and Daylesford use one even row of 4–7 tiles with the names under the photos ([Pure & Sure](https://pureandsure.in/), [Diaspora Co.](https://www.diasporaco.com/), [Daylesford](https://www.daylesford.com/)). Forest Essentials, an Indian premium beauty brand, uses equal 198px concern tiles in a carousel ([Forest Essentials](https://www.forestessentialsindia.com/)). The honest reading is that a feature-tile category mosaic will look distinctive among food D2C sites precisely because few of them use one. The engineering is mature, though, because the major themes have already solved it.

The measured examples also share one quiet rule: **no gradient scrims and no text shadows on tile text**. Legibility came from choosing photos with a calm, dark area, or from solid panels and bands ([Spark demo](https://spark-theme-spark.myshopify.com/pages/lookbook)). Theme defaults are deliberately weak. Dawn's banner overlay defaults to 0%, and Horizon's card overlay is off by default, with ≈15% black (`#00000026`) when switched on ([Dawn image-banner.liquid](https://raw.githubusercontent.com/Shopify/dawn/main/sections/image-banner.liquid), [Horizon _collection-card-image.liquid](https://raw.githubusercontent.com/Shopify/horizon/main/blocks/_collection-card-image.liquid)). Those defaults assume a merchant who picks dark-enough photos. Nansei's photos are light by design, so a static site has to build the scrim in.

## A 2×2 feature beside a 2×2 block keeps every square photo square

Five tiles and one feature can be arranged several ways, and the arithmetic of square photos decides between them.

| Recipe | Desktop shape | Crops on square photos | Verdict for Nansei |
|---|---|---|---|
| Dawn collage, 3 columns | feature 2×2 + 2 stacked, then 2 leftovers | leftovers stretch or leave a hole (Dawn needs `:last-child` fixes) | poor fit for 5 |
| Horizon bento, 5-item template | 3+6+3 over 6+6, fixed heights | every tile becomes landscape | crops the bowls |
| Horizon editorial stagger | offset magazine layout, 8-item cycle | mixed ratios | too loose for 5 matched shots |
| **4 columns: feature 2×2 + four 1×1** | feature square, four small squares | **none: all 1:1** | **recommended** |
| 3 columns `1.2fr 1fr 1fr`, feature spans 2 rows | feature slightly portrait | feature cropped about 10% at the sides | option if rice needs more height |

The recommended recipe works because of a simple identity. If each small tile is *w* wide and square, the feature spans 2*w* plus one gap in both directions, so it is square too. Leave `aspect-ratio` off the feature and let the grid rows set its height, exactly as Dawn does with `height: 100%` ([Dawn collage.css](https://raw.githubusercontent.com/Shopify/dawn/main/assets/collage.css)). Put `min-width: 0` on the grid items, the overflow guard Horizon documents for children with an aspect ratio ([Horizon bento-grid.liquid](https://raw.githubusercontent.com/Shopify/horizon/main/snippets/bento-grid.liquid)). The usual objection to bento layouts, that they force photos away from their native ratio, doesn't apply here.

Which tile to feature is a merchandising decision, and the evidence says size makes it a consequential one. NN/g states that **"Bigger elements stand out more and attract users' attention, so size can be used as a marker for importance"** ([NN/g, Visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/)). Heritage Rice is the obvious choice: it has 11 of the shop's 20 products, the homepage already promotes it with a "Shop heritage rice" button, and it has the deepest range to land on. Dried Flowers (4 products) takes the first small slot, then Flours & Mixes, Drinks and Fig Powder. The DOM order then matches the visual reading order and the keyboard order.

Only the feature carries extra copy, and it should be factual scent rather than marketing. Spark's feature carries one sentence and a button, and Dawn's carries only a heading ([Spark demo](https://spark-theme-spark.myshopify.com/pages/lookbook), [Dawn demo](https://theme-dawn-demo.myshopify.com/)). For Nansei, three things are enough. The first is a small kicker, "11 heritage varieties". A count is a strength at 11, unlike the "1 product" that thin categories would show. The second is the name. The third, on wide screens, is one line naming real varieties from the catalogue: "Karuppu Kavuni, Mappillai Samba & more". A "Shop rice →" affordance sits inside the same link. NN/g's information-scent research asks that category images and labels be representative of the destination ([NN/g, Information scent](https://www.nngroup.com/articles/information-scent/)). Naming two varieties a shopper may already search for does that better than an adjective. The four small tiles stay name-only, with a white arrow as the "this is a link" cue that touch users need, since they never see a hover state. "Fig Powder & More" is still an inaccurate label for a single product. Renaming it "Fig Powder" also stops it wrapping to two lines on 320–390px phones.

## White text needs at least 62% forest green behind every glyph

WCAG 2.2 AA requires **4.5:1 for normal text and 3:1 for large text**, meaning 24px regular or about 18.66px bold ([W3C WCAG 2.1](https://www.w3.org/TR/WCAG21/#contrast-minimum)). NN/g's rule for text over mixed photography is to design for the lightest possible background under the text ([NN/g, Text over images](https://www.nngroup.com/articles/text-over-images/)). Nansei's five photos show how literal that rule is. A luminance scan of the label zone (the bottom 30% of each 800px file, left 5–85%) found the brightest pixels at relative luminance **0.93–0.997**, effectively white cloth. At the 95th percentile, **white text on the raw photo scores 1.1:1 (Drinks) to 1.5:1 (Heritage Rice)**. This is a measurement on the project's own files in this research, not a published figure. Dark text doesn't rescue it either. Forest-green text over the same zones falls to **1.1–1.6:1** on the darkest 5% of pixels, which come from the rice grains, the petals and the shadows.

Because the worst pixel is effectively white, the required scrim strength doesn't depend on the photo. Compositing #0f2218 at opacity *a* over pure white gives these minimums for white text: **3:1 needs a ≥ 0.48, and 4.5:1 needs a ≥ 0.61**. Every one of the five photos returned the same thresholds (0.46–0.48 and 0.60–0.61). Pure black would need about 0.53 for 4.5:1, so the brand colour costs almost nothing in darkness. NN/g's own example points the same way: raising a black box behind white text from 30% to 50% opacity took a light cloud photo from failing to passing 3:1 ([NN/g](https://www.nngroup.com/articles/text-over-images/)). The spec sets the floor at **0.72**. Over pure white that gives **white text about 6.2:1 and cream #f7f3ec about 5.6:1**. Every label, kicker and descriptor line then passes 4.5:1 at any size, so the large-text exemption is never needed. Quicksand's top weight is 700, and its fairly thin strokes benefit from that margin.

The way the scrim is attached matters as much as its strength. A gradient sized in percent of the tile puts the dark zone in a different place on a 138px phone tile and a 628px desktop feature, and a two-line name can climb out of it. The robust construction puts the gradient on the caption element itself. The caption spans the full tile width at the bottom and has top padding equal to a fade length. The colour holds at the floor opacity everywhere text can be, then eases to transparent across the padding. When a name wraps, the caption grows and the scrim grows with it. The fade uses many stops, because two-stop linear gradients leave a visible hard edge. CSS-Tricks' eased "scrim" curve and Material's advice to put the midpoint about 3/10 toward the dark end are the basis for the stops below ([CSS-Tricks, Easing linear gradients](https://css-tricks.com/easing-linear-gradients/)). The scrim costs some brightness on the lower part of each photo. On the 1440px feature, the solid part covers roughly the bottom 35%, which is cloth and rice stalks, and stops just below the bowl. That trade is unavoidable for white type on light still-lifes. Nansei should approve it by eye before shipping.

Gold doesn't survive on the scrim. #c9a84c scores 7.3:1 on solid forest, but only about **2.7:1 on forest at 72% over a white pixel**, and the lighter #e8c97a scores about 3.9:1. Gold therefore stays the 2px underline that grows under the name on hover and focus. That is decoration, not information, so no contrast minimum applies to it. Keep the label as live HTML text rather than baking it into the images. It scales, translates and is read by assistive technology, and Maestrooo warns that baked-in text gets cropped ([Maestrooo](https://support.maestrooo.com/article/732-collection-image)).

## Motion, focus and taps stay small, fast and independent of the photo

NN/g puts most UI animation at **100–400ms**, says anything over 500ms starts to feel like a drag, and calls linear easing a mistake ([NN/g, Animation duration](https://www.nngroup.com/articles/animation-duration/)). A slow image zoom on hover is decorative and blocks nothing, so the spec keeps the site's existing **scale(1.04) over 0.8s `cubic-bezier(.16,1,.3,1)`**. That sits between Dawn's `scale(1.03)` over 500ms and Diaspora's 1.3s ([Dawn component-card.css](https://raw.githubusercontent.com/Shopify/dawn/main/assets/component-card.css), [Diaspora Co.](https://www.diasporaco.com/)). The parts that signal "you are on this link" stay fast: the arrow nudges 4px over 200ms ease-out, and the gold underline grows over 450ms. Animate only `transform` (and background-size on the underline). Transforms don't trigger layout or count toward CLS ([web.dev, Optimize CLS](https://web.dev/articles/optimize-cls)). Gate all of it on `(hover: hover) and (prefers-reduced-motion: no-preference)`, as Dawn does. Reduced-motion users are often people with vestibular disorders, so no parallax and no scroll-linked effects ([web.dev, prefers-reduced-motion](https://web.dev/articles/prefers-reduced-motion)). Touch feedback needs no motion at all. On `:active`, the scrim floor rises from 0.72 to 0.80, so the tile darkens slightly under the finger.

Focus should never depend on the photo. WCAG 2.4.13's guidance for busy images and gradients is a solid or two-colour indicator. Drawing a 3px forest outline outside the tile, on the white section background, sidesteps the photo entirely. It scores 16.6:1 and also meets the AAA area requirement of at least a 2px perimeter ([W3C Understanding 2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)). Modern browsers draw outlines that follow `border-radius`. `:focus-visible` triggers the same zoom and underline as hover, so keyboard users get the same response. The site header is `position: sticky`. WCAG 2.2's Focus Not Obscured (2.4.11) means a tile tabbed into view must not slide under it, so give each tile `scroll-margin-top` equal to the header's height plus about 16px. (The 2.4.11 reading here comes from general knowledge of the criterion; its Understanding page was not fetched.) Make each tile one `<a>` that wraps the image and caption. That removes nested links, and with the smallest tile at 138px on a 320px phone, the **24×24px AA target minimum (2.5.8)** and the 44px enhanced target are met many times over ([W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)). Give images `alt=""`, since the visible name inside the same link is the accessible name. Put the name before the kicker in the DOM and lift the kicker visually with `order: -1`, so a screen reader hears "Heritage Rice" first.

## Phones get rice across the top and a 2×2 grid, never a rail

No usability study tests how a bento should collapse. The surrounding evidence is consistent, though. Categories matter more on mobile homepages, because the navigation is collapsed: **70% of Baymard's mobile test users scrolled the homepage on landing to get an overview** ([Baymard, Mobile homepage usability](https://baymard.com/research-articles/mobile-homepage-usability)). Baymard says "static sections often perform better" than carousels ([Baymard 2026](https://baymard.com/research-articles/ecommerce-navigation-best-practice)), and NN/g finds that horizontal scrolling has weak information scent ([NN/g, Horizontal scrolling](https://www.nngroup.com/articles/horizontal-scrolling/)). Dawn's optional mobile collage already does what this evidence suggests: a 2-column grid, the feature spanning both columns, and the small tiles side by side ([Dawn collage.css](https://raw.githubusercontent.com/Shopify/dawn/main/assets/collage.css)). A 2×2 below a full-width feature shows all five categories with no hidden item. The feature needs to stay short enough to avoid a false floor. NN/g found that 6 of 8 users missed scrollable content when a strong break looked like the end of the page ([NN/g, Illusion of completeness](https://www.nngroup.com/articles/illusion-of-completeness/)). A 4:3 feature lets the first row of the 2×2 start inside the first screen.

| Viewport | Content width | Small tile | Feature tile | Feature copy shown |
|---|---|---|---|---|
| 320px | 288px | 138×138 | 288×216 (4:3) | kicker, name, arrow |
| 390px | 358px | 173×173 | 358×268 | kicker, name, arrow |
| 430px | 398px | 193×193 | 398×298 | kicker, name, arrow |
| 768px | 736px | 172×172 | 360×360 (2×2) | + "Shop rice" |
| 1024px | 976px | 232×232 | 480×480 | + variety line |
| 1440px | 1272px | 306×306 | 628×628 | all |

Widths assume the site's container (max 1320px, 24px side padding above 900px and 16px below), a 12px phone gap and a 16px desktop gap. At 390px, the grid is about 640px tall, so heading plus mosaic fits roughly one 844px screen. The descriptor line is hidden below 1024px. On a 360px tablet feature it would push the scrim over most of the photo. The 768px switch sits between Dawn's 750px breakpoint and Horizon's 900px one. The longest name, "Fig Powder & More", wraps at 320–390px; the rename fixes that.

## Lazy-load the mosaic, and export the rice photo at 1280px

"Good" LCP is **2.5s or less at the 75th percentile** ([web.dev, Optimize LCP](https://web.dev/articles/optimize-lcp)). Lazy-loading images that turn out to be in the first viewport measurably hurts it: **median p75 LCP was 2,922ms without lazy loading and 3,546ms with it** ([web.dev, LCP lazy loading](https://web.dev/articles/lcp-lazy-loading)). Nansei's section sits below a hero slider, so the hero is the LCP candidate. The five tiles should keep `loading="lazy"` and get no `fetchpriority`. Chrome warns that setting high priority on more than one or two images dilutes it, and that it should never be combined with lazy ([Chrome, Optimize image priority](https://developer.chrome.com/docs/modern-web-guidance/guides/performance/optimize-image-priority)). Horizon makes the same call and always lazy-loads its editorial and bento layouts ([Horizon resource-image.liquid](https://raw.githubusercontent.com/Shopify/horizon/main/snippets/resource-image.liquid)). Check once in DevTools on a short 1366×768 laptop screen. If the feature is in view on load, switch only that image to eager.

The feature needs a bigger file than the shop currently has. It renders at 628 CSS px on desktop and 358px on a 390px phone. At 2× and 3× density, that calls for about **1,256px and 1,074px**. The existing set tops out at 800px, with WebP files of 63–103KB at 800px and 17–30KB at 400px. Export **rice-1280.webp** from the original source. Aim for about 150KB; that is a rule of thumb, not a sourced number. The 800px files already cover the small tiles (306px × 2 = 612px). Give the feature and the small tiles different `sizes`, as Dawn does for its 2/3 and 1/3 tiles ([Dawn collage.liquid](https://raw.githubusercontent.com/Shopify/dawn/main/sections/collage.liquid)). Keep `width`/`height` attributes on every image. The tile box reserves its space through `aspect-ratio` in any case, so a 4:3 phone feature over a square file causes no layout shift ([web.dev Learn, Images](https://web.dev/learn/design/responsive-images)).

## The evidence supports the parts, not the whole

Everything here rests on general principles applied to a specific layout. Scale creates hierarchy, static beats carousel, contrast is computable, and motion has duration norms. **No Baymard or NN/g study measures click distribution in bento category grids against equal grids**. Baymard's overlay-legibility guideline (#290, updated November 2026) and its homepage-tile findings are behind a paywall, so whether Baymard prefers labels on or under photos is unknown ([Baymard #290](https://baymard.com/guidelines/290-legibility-of-text-that-overlays-images)). "Premium" is a judgement drawn from comparing brands, and hover behaviour on brand sites was inferred from CSS transitions, not watched. The size-attention finding cuts both ways. Rice should gain clicks, and the four small tiles will lose some relative share. For a shop where rice is more than half the catalogue, that is the right trade, but it is a bet until click-through on each tile is compared before and after launch. The contrast figures come from flat compositing over the 800px source files. Browser resampling and gradient interpolation will move them slightly, and the 0.72 floor leaves room for that. Confirm on screen with a colour picker over the brightest letter.

## The Nansei Organics specification

**Markup.** Replace the current `<ul class="cx-grid">` inside `#homeCategorySection` and keep the existing heading and "All products →" link. Paths stay page-relative under `pages/images/categories/`.

```html
<ul class="cx-mosaic">
  <li class="cx-feature">
    <a class="cx-tile" href="collection.html?category=rice">
      <img src="images/categories/rice.webp"
           srcset="images/categories/rice-400.webp 400w, images/categories/rice.webp 800w, images/categories/rice-1280.webp 1280w"
           sizes="(min-width:1320px) 628px, (min-width:768px) calc(50vw - 24px), calc(100vw - 32px)"
           width="800" height="800" alt="" loading="lazy" decoding="async">
      <span class="cx-cap">
        <span class="cx-txt">
          <span class="cx-name">Heritage Rice</span>
          <span class="cx-kicker">11 heritage varieties</span>
          <span class="cx-line">Karuppu Kavuni, Mappillai Samba &amp; more</span>
        </span>
        <span class="cx-arr" aria-hidden="true"><span class="cx-go">Shop rice</span>&rarr;</span>
      </span>
    </a>
  </li>
  <li>
    <a class="cx-tile" href="collection.html?category=flowers">
      <img src="images/categories/flowers.webp"
           srcset="images/categories/flowers-400.webp 400w, images/categories/flowers.webp 800w"
           sizes="(min-width:1320px) 306px, (min-width:768px) calc(25vw - 20px), calc(50vw - 22px)"
           width="800" height="800" alt="" loading="lazy" decoding="async">
      <span class="cx-cap"><span class="cx-name">Dried Flowers</span><span class="cx-arr" aria-hidden="true">&rarr;</span></span>
    </a>
  </li>
  <!-- same pattern: flour.webp "Flours &amp; Mixes" (?category=flour),
       drinks.webp "Drinks" (?category=beverages), fig.webp "Fig Powder" (?category=other) -->
</ul>
```

Keep the "11" in step with the live catalogue. If it can't be kept current, write "Heritage varieties" without a number.

**CSS.**

```css
/* Shop by category: editorial mosaic. Rice is the feature; names sit on the photos. */
.cx-mosaic{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:22px 0 0;padding:0;list-style:none}
.cx-mosaic>li{min-width:0}
.cx-mosaic>.cx-feature{grid-column:1 / -1}

.cx-tile{--s:.72;--fade:40px;position:relative;display:block;aspect-ratio:1;overflow:hidden;isolation:isolate;
  border-radius:12px;background:#efe9dd;color:#fff;text-decoration:none;-webkit-tap-highlight-color:transparent;
  scroll-margin-top:112px} /* = sticky header height + 16px; measure it */
.cx-feature .cx-tile{--fade:56px;aspect-ratio:4 / 3}
.cx-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 42%}

/* the scrim lives on the caption, so it grows with the text; text never sits above the --s floor */
.cx-cap{position:absolute;left:0;right:0;bottom:0;z-index:1;display:flex;align-items:flex-end;gap:10px;
  padding:var(--fade) 12px 12px;
  background:linear-gradient(to top,
    rgb(15 34 24 / calc(var(--s) + .08)) 0,
    rgb(15 34 24 / var(--s)) calc(100% - var(--fade)),
    rgb(15 34 24 / calc(var(--s) * .76)) calc(100% - var(--fade) * .75),
    rgb(15 34 24 / calc(var(--s) * .52)) calc(100% - var(--fade) * .55),
    rgb(15 34 24 / calc(var(--s) * .30)) calc(100% - var(--fade) * .38),
    rgb(15 34 24 / calc(var(--s) * .14)) calc(100% - var(--fade) * .22),
    rgb(15 34 24 / calc(var(--s) * .05)) calc(100% - var(--fade) * .10),
    rgb(15 34 24 / 0) 100%)}

.cx-txt{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0}
.cx-name{font:700 clamp(1.05rem,.92rem + .55vw,1.4rem)/1.15 'Quicksand',system-ui,sans-serif;letter-spacing:-.005em;
  color:#fff;text-wrap:balance;padding-bottom:3px;
  background:linear-gradient(#c9a84c,#c9a84c) left bottom / 0 2px no-repeat}
.cx-feature .cx-name{font-size:clamp(1.6rem,1.1rem + 2vw,2.6rem);line-height:1.05;letter-spacing:-.015em}
.cx-kicker{order:-1;font:700 .7rem/1.2 'Quicksand',system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#f7f3ec}
.cx-line{display:none;font:500 1rem/1.45 'Quicksand',system-ui,sans-serif;color:#f7f3ec;max-width:40ch}
.cx-arr{margin-left:auto;flex:none;display:inline-flex;align-items:center;gap:8px;
  font:700 1.05rem/1 'Quicksand',system-ui,sans-serif;color:#fff;padding-bottom:4px}
.cx-go{display:none;font-size:.86rem;letter-spacing:.02em}

/* tablet and desktop: rice 2x2 on the left, four squares on the right; rice stays square */
@media (min-width:768px){
  .cx-mosaic{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:30px}
  .cx-mosaic>.cx-feature{grid-column:1 / span 2;grid-row:1 / span 2}
  .cx-tile{--fade:48px;border-radius:16px}
  .cx-cap{padding:var(--fade) 18px 16px}
  .cx-feature .cx-tile{--fade:80px;aspect-ratio:auto;height:100%}
  .cx-feature .cx-cap{padding:var(--fade) 28px 26px}
  .cx-feature .cx-go{display:inline}
}
@media (min-width:1024px){
  .cx-feature .cx-line{display:block}
  .cx-feature .cx-cap{padding:var(--fade) 32px 30px}
}

/* states */
.cx-tile:hover .cx-name,.cx-tile:focus-visible .cx-name{background-size:100% 2px}
.cx-tile:focus-visible{outline:3px solid #0f2218;outline-offset:3px}
.cx-tile:active{--s:.80}
@media (hover:hover) and (prefers-reduced-motion:no-preference){
  .cx-tile img{transition:transform .8s cubic-bezier(.16,1,.3,1)}
  .cx-name{transition:background-size .45s cubic-bezier(.16,1,.3,1)}
  .cx-arr{transition:transform .2s ease-out}
  .cx-tile:hover img,.cx-tile:focus-visible img{transform:scale(1.04)}
  .cx-tile:hover .cx-arr,.cx-tile:focus-visible .cx-arr{transform:translateX(4px)}
}
@media (prefers-contrast:more){.cx-tile{--s:.86}}
@media (forced-colors:active){.cx-cap{background:Canvas;color:CanvasText}} /* precaution, untested */
```

The values that matter are these. The gap is 12px on phones and 16px above 768px, between Dawn's 8px and Spark's 20px. The radius is 12px on phones and 16px on desktop, matching the rest of the site rather than the 0 radius of the theme demos. The scrim floor is 0.72 forest green, giving at least 6.2:1 for white text and 5.6:1 for cream. Names are Quicksand 700, at 16.8–22.4px on small tiles and 25.6–41.6px on the feature. The zoom is 1.04 over 0.8s, the arrow nudge 4px over 200ms, and the underline grows over 450ms, all gated on hover capability and reduced motion. Focus is a 3px forest outline at a 3px offset. Delete the old `.cx-grid`/`.cx-media` rules and their tablet and phone overrides, so the two systems don't fight. Before shipping, check three things: the brightest letter on each tile with a colour picker, the 320px wrap of every name, and the LCP element on a 1366×768 screen.

## Conclusion

The bolder version is less of a departure than it looks. It reuses a structure Shopify's own themes have refined, and the single real design decision is the scrim. That decision turns out to be computable rather than a matter of taste: on Nansei's light photography, the worst case under every label is near-white cloth, so one opacity threshold, about 62% forest green, settles legibility for every current and future photo. That changes how the shop should commission new category photography. A new still-life needs no contrast check, provided its label sits on the caption scrim. What it does need is a clear, centred subject that survives the bottom third being darkened.

The hierarchy is also a merchandising lever the old equal row never offered. Swapping which category sits in the feature slot, for a seasonal harvest or a new drink, becomes a one-line HTML change, and the kicker and descriptor give that slot a voice the others don't have. Use the lever deliberately. Size will steer clicks whether or not that was the intent, so per-tile click-through, measured before and after launch, is the only evidence that will settle whether the mosaic beats the even row for this shop.
