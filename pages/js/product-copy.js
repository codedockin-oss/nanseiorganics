/*
 * Product page text, by product number (product.html?id=N).
 * Sources for the facts: research_notes/Product page redesign/product_facts.md
 * (CIKS "Traditional Rice Varieties of Tamil Nadu", Plant Archives 2024, Scientific Reports 2025, NIFTEM, Nille et al. 2021).
 * House rules: no claims that a food treats, prevents or cures anything (FSSAI Advertising & Claims Regulations 2018);
 * no nutrient claims without the product's own lab values; anything only the label can confirm says so.
 *
 * Fields: tagline, generic, ingredients, highlights [{title,text}], about [paragraphs], stepsTitle, steps [..],
 *         storage, shelfLife (leave out until confirmed; the page then says "printed on the pack")
 */
window.PRODUCT_COPY = {
  1: {
    tagline: 'A dark-brown, bold-grained Tamil rice that cooks firm and separate.',
    generic: 'Rice, Karunguruvai variety',
    ingredients: 'Karunguruvai rice',
    highlights: [
      { title: 'Dark-brown grain', text: 'The husk is black and the rice inside is dark brown and bold.' },
      { title: 'Firm and fluffy', text: 'It holds its shape when cooked and swells more across the grain than most rices.' },
      { title: 'Idli and dosa', text: 'Traditionally ground for idli and dosa batter, and eaten as everyday rice.' },
    ],
    about: [
      'Karunguruvai is an old Tamil Nadu paddy grown in the Kuruvai and Navarai seasons. The name means "dark kuruvai": the grain is black in the husk and dark brown once hulled.',
      'Cooked, it stays firm and fluffy rather than sticky, with a coarse, wholesome bite. Serve it with sambar, rasam or kuzhambu, or soak and grind it for idli and dosa.',
    ],
    steps: [
      'Rinse the rice two or three times in fresh water.',
      'Soak for about 3 hours.',
      'Cook 1 cup of rice with 2½ cups of water in a pressure cooker for about 4 whistles.',
      'Rest for 10 minutes before opening, then fluff with a fork.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from sunlight.',
  },
  2: {
    tagline: 'Black Kavuni rice, the grain behind kavuni arisi payasam.',
    generic: 'Rice, Karuppu Kavuni (black) variety',
    ingredients: 'Karuppu Kavuni rice',
    highlights: [
      { title: 'Black grain', text: 'The bran is deep black from natural pigments; cooked rice turns purple-black.' },
      { title: 'For sweets and festive dishes', text: 'Valued by the Chettiar community, who cook it for special occasions and honoured guests.' },
      { title: 'Takes more water', text: 'It absorbs more water than other Tamil rices, so it needs a longer soak and cook.' },
    ],
    about: [
      'Karuppu Kavuni is a black-pericarp rice from Tamil Nadu. The Chettiar community has long served it on special days, most famously as kavuni arisi, a sweet of black rice, coconut and jaggery.',
      'It cooks firm and fluffy and keeps a slight chew. Besides sweets it can be used for idli and dosa, and it gives the batter a dark colour.',
    ],
    steps: [
      'Rinse well, then soak for several hours or overnight; it softens slowly.',
      'Cook with more water than you would use for white rice, in a pressure cooker or a pot, until the grains are tender.',
      'For a sweet: cook the soaked rice soft, then stir in jaggery and grated coconut or coconut milk, and simmer until thick.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from sunlight.',
  },
  3: {
    tagline: 'A short-season red rice that cooks soft and slightly sticky.',
    generic: 'Rice, Arubatham Kuruvai (red) variety',
    ingredients: 'Arubatham Kuruvai rice',
    highlights: [
      { title: 'Red grain', text: 'A red, medium-sized grain from a very short-duration paddy.' },
      { title: 'Soft when cooked', text: 'Its starch makes it soft and slightly sticky, good for tiffin dishes.' },
      { title: 'Many uses', text: 'Idli, dosa, idiyappam, puttu, kozhukattai, porridge and everyday meals.' },
    ],
    about: [
      'Arubatham Kuruvai, "the sixtieth-day kuruvai", is named for how quickly the crop matures. It is widely grown in Kanyakumari district.',
      'The red grain cooks soft and a little sticky, which suits tiffin: idli and dosa batter, idiyappam, puttu and kozhukattai. It also makes a good rice porridge.',
    ],
    steps: [
      'Rinse two or three times and soak for a few hours.',
      'Cook in a pressure cooker with a little more water than you use for white rice, until soft.',
      'For batter, soak the rice separately from the urad dal and grind as usual.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from sunlight.',
  },
  4: {
    tagline: 'A slender red rice from Tamil Nadu that cooks soft.',
    generic: 'Rice, Poongar (red) variety',
    ingredients: 'Poongar rice',
    highlights: [
      { title: 'Slender red grain', text: 'A long, slim red grain.' },
      { title: 'Soft texture', text: 'Lower in amylose than many rices, so it cooks soft and slightly sticky.' },
      { title: 'Everyday rice', text: 'Eat it with kuzhambu or rasam, or use it for kanji.' },
    ],
    about: [
      'Poongar is a traditional red rice of Tamil Nadu. The grain is slender and red, and in tests it was among the denser grains of the Tamil varieties studied.',
      'It cooks soft and a little sticky. Serve it as everyday rice with kuzhambu, rasam or curd, or cook it thin for kanji.',
    ],
    steps: [
      'Rinse two or three times and soak for a few hours.',
      'Cook in a pressure cooker with a little more water than for white rice, until soft.',
      'Rest for a few minutes before serving.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from sunlight.',
  },
  5: {
    tagline: 'The "bridegroom’s rice": a red, bold grain from a long Samba season.',
    generic: 'Rice, Mappillai Samba (red) variety',
    ingredients: 'Mappillai Samba rice',
    highlights: [
      { title: 'Red, bold grain', text: 'A long-season Samba paddy of about 160 days, with a red, bold grain.' },
      { title: 'A name with a story', text: '"Mappillai" means bridegroom; its kanji was said to be a favourite of young men about to marry.' },
      { title: 'Table rice and more', text: 'Good boiled table rice, and for idli, dosa and aval appam.' },
    ],
    about: [
      'Mappillai Samba is grown in the Samba season and takes about 160 days to mature. The name means "bridegroom", from the old story about young men and its kanji.',
      'The red grain stays coarse and hearty when cooked. Eat it as table rice, cook it into kanji, or use it in idli and dosa batters and aval appam.',
    ],
    steps: [
      'Rinse two or three times.',
      'Soak for about 3 hours.',
      'Cook 1 cup of rice with 3 cups of water in a pressure cooker for about 4 whistles.',
      'Rest for 10 minutes before opening.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from sunlight.',
  },
  6: {
    tagline: 'A fine white rice named for the scent of the iluppai flower.',
    generic: 'Rice, Iluppai Poo Samba (white) variety',
    ingredients: 'Iluppai Poo Samba rice',
    highlights: [
      { title: 'Fine white grain', text: 'A small, fine, white grain from the Samba season.' },
      { title: 'Its own fragrance', text: 'The name comes from a fragrance likened to the iluppai (mahua) flower.' },
      { title: 'For payasam', text: 'Traditionally the rice of choice for kheer and payasam.' },
    ],
    about: [
      'Iluppai Poo Samba is a Samba-season rice with a fine white grain. It is named after the iluppai (mahua) flower, whose scent the grain is said to carry.',
      'It is best known as a payasam and kheer rice, and also makes a light everyday rice.',
    ],
    steps: [
      'Rinse gently two or three times; the grain is fine.',
      'Soak for 30 minutes to an hour.',
      'Cook with less water than the red rices need, until just tender.',
      'For payasam, cook it soft in milk, then add jaggery or sugar and cardamom.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from sunlight.',
  },
  7: {
    tagline: 'A white Kavuni rice, cooked for sweet pongal and festive dishes.',
    generic: 'Rice, Vellai Kavuni (white) variety',
    ingredients: 'Vellai Kavuni rice',
    highlights: [
      { title: 'White Kavuni', text: 'A white form of Kavuni rice, different from the black Karuppu Kavuni.' },
      { title: 'For sweets', text: 'Cooked soft for sweet pongal and payasam.' },
    ],
    about: [
      'Vellai Kavuni is a white Kavuni rice. Unlike Karuppu Kavuni it has no black bran, and it is cooked mainly for sweets such as sweet pongal and payasam.',
    ],
    steps: [
      'Rinse two or three times and soak for an hour or two.',
      'Cook until soft. For sweet pongal, cook with moong dal, then add jaggery, ghee and cardamom.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from sunlight.',
  },
  8: {
    tagline: 'Dried damask rose petals for gulkand, rose tea and rose milk.',
    generic: 'Dried rose petals (panneer rose)',
    ingredients: 'Dried rose petals',
    highlights: [
      { title: 'Shade-dried petals', text: 'Panneer rose petals, dried to keep their colour and scent.' },
      { title: 'In the kitchen', text: 'Gulkand, rose tea, rose milk, and a garnish for sweets and biryani.' },
    ],
    about: [
      'Panneer rose is the fragrant pink rose of South Indian homes and temples. The petals are dried in the shade so they keep their colour and scent.',
      'Steep them for rose tea, cook them with sugar for gulkand, add them to rose milk, or scatter them over kheer, lassi and biryani.',
    ],
    stepsTitle: 'How to use',
    steps: [
      'Rose tea: steep a teaspoon of petals in a cup of just-boiled water for 5 minutes, then strain.',
      'Gulkand: layer petals with sugar in a clean glass jar and keep it in the sun, stirring every few days, until it turns jammy.',
      'Garnish: crush a few petals over sweets, lassi or biryani just before serving.',
    ],
    storage: 'Keep in an airtight jar away from light and moisture.',
  },
  9: {
    tagline: 'Dried hibiscus flowers for a deep-red herbal infusion.',
    generic: 'Dried hibiscus flowers',
    ingredients: 'Dried hibiscus flowers',
    highlights: [
      { title: 'Deep red colour', text: 'The petals give a deep red infusion.' },
      { title: 'For infusions', text: 'Steep it as a tea, or chill it for a summer drink.' },
    ],
    about: [
      'These are whole hibiscus flowers, dried. Steeped in hot water they give a deep red infusion; sweeten it with jaggery or honey, or add lemon.',
      'If you are pregnant or take regular medicines, ask your doctor before drinking herbal infusions.',
    ],
    stepsTitle: 'How to use',
    steps: [
      'Steep 2 or 3 dried flowers in a cup of just-boiled water for 5 to 8 minutes.',
      'Strain, then sweeten to taste. Add lemon if you like it tart.',
      'For a cold drink, brew it stronger and pour over ice.',
    ],
    storage: 'Keep in an airtight jar away from light and moisture.',
  },
  10: {
    tagline: 'Sun-yellow avaram flowers, dried for avarampoo tea.',
    generic: 'Dried avaram flowers (Senna auriculata)',
    ingredients: 'Dried avaram flowers',
    highlights: [
      { title: 'Bright yellow flowers', text: 'The flowers of the avaram shrub, dried whole.' },
      { title: 'A South Indian tea', text: 'Brewed as avarampoo tea, a traditional herbal drink.' },
    ],
    about: [
      'Avaram (Senna auriculata) is a shrub with bright yellow flowers that grows wild across dry parts of South India. The dried flowers are brewed as avarampoo tea, a traditional herbal drink.',
      'If you are pregnant or take regular medicines, ask your doctor before drinking herbal infusions.',
    ],
    stepsTitle: 'How to use',
    steps: [
      'Simmer a teaspoon of dried flowers in a cup of water for a few minutes.',
      'Strain and drink warm, plain or with a little jaggery.',
    ],
    storage: 'Keep in an airtight jar away from light and moisture.',
  },
  11: {
    tagline: 'Blue butterfly pea flowers for a tea that changes colour with lemon.',
    generic: 'Dried butterfly pea flowers (Clitoria ternatea, sangu poo)',
    ingredients: 'Dried butterfly pea flowers',
    highlights: [
      { title: 'Deep blue', text: 'The dried flowers brew a clear, deep blue tea.' },
      { title: 'Turns violet', text: 'Add a squeeze of lemon and it turns violet-pink.' },
      { title: 'Natural colour', text: 'Use the tea to colour rice, lemonade or desserts blue.' },
    ],
    about: [
      'Sangu poo is the blue flower of the butterfly pea vine. Steeped in hot water it gives a deep blue tea that changes to violet when you add lemon or any other acid.',
      'Use it as a tea, in lemonade, or to colour rice and desserts.',
    ],
    stepsTitle: 'How to use',
    steps: [
      'Steep 5 or 6 dried flowers in a cup of hot water for 5 minutes, then strain.',
      'Add lemon juice to turn it violet, and honey to taste.',
      'For blue rice, cook the rice in the strained tea instead of water.',
    ],
    storage: 'Keep in an airtight jar away from light and moisture.',
  },
  12: {
    tagline: 'Rose syrup for making rose milk at home.',
    generic: 'Rose syrup (for rose milk)',
    about: [
      'Rose syrup for rose milk, the pink drink sold at every Tamil Nadu juice shop. Stir it into chilled milk, or use it in falooda and desserts.',
      'Ingredients, serving size and shelf life are printed on the bottle.',
    ],
    stepsTitle: 'How to use',
    steps: [
      'Stir the syrup into chilled milk, using the amount given on the bottle label.',
      'Add ice, or top with soaked basil seeds for falooda.',
      'Refrigerate after opening.',
    ],
    storage: 'Store in a cool, dry place. Refrigerate after opening.',
  },
  13: {
    tagline: 'Hibiscus syrup for a deep-red summer sherbet.',
    generic: 'Hibiscus sherbet (syrup)',
    about: [
      'A hibiscus syrup for sherbet: dilute it with chilled water or soda for a deep red summer drink.',
      'Ingredients, dilution and shelf life are printed on the bottle.',
    ],
    stepsTitle: 'How to use',
    steps: [
      'Dilute with chilled water or soda, using the ratio given on the bottle label.',
      'Add ice and a squeeze of lemon.',
      'Refrigerate after opening.',
    ],
    storage: 'Store in a cool, dry place. Refrigerate after opening.',
  },
  14: {
    tagline: 'Hand-pounded rice flour for soft idiyappam.',
    generic: 'Rice flour (hand-pounded) for idiyappam',
    about: [
      'Rice flour made from hand-pounded rice, for idiyappam (string hoppers), puttu and kozhukattai.',
      'Mix it with hot water and a pinch of salt into a soft dough, press it through an idiyappam mould onto idli plates, and steam. The rice variety used and the shelf life are printed on the pack.',
    ],
    steps: [
      'Put 1 cup of flour and a pinch of salt in a bowl.',
      'Add boiling water a little at a time and mix with a spoon into a soft, smooth dough.',
      'Press the dough through an idiyappam mould onto greased idli plates.',
      'Steam for 8 to 10 minutes. Serve with coconut milk, kurma or stew.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place. Use within the date on the pack; flour keeps less long than whole rice.',
  },
  15: {
    tagline: 'A roasted black urad dal mix, cooked as a warm breakfast porridge.',
    generic: 'Black urad dal porridge mix',
    about: [
      'A roasted, ground mix based on black urad dal (black gram, ulundhu), cooked into a warm porridge for breakfast.',
      'The full ingredient list and shelf life are printed on the pack.',
    ],
    stepsTitle: 'How to cook',
    steps: [
      'Mix 2 tablespoons of the powder with a little water to make a smooth paste with no lumps.',
      'Add a glass of water or milk and bring to a boil, stirring.',
      'Simmer for a few minutes until it thickens. Sweeten with jaggery, or add salt and buttermilk for a savoury version.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place.',
  },
  16: {
    tagline: 'Dried country figs ground to a fine powder.',
    generic: 'Dried fig powder',
    about: [
      'Country figs, dried and ground to a fine powder. Stir it into warm milk or porridge, blend it into smoothies, or use it in baking.',
      'Ingredients and shelf life are printed on the pack.',
    ],
    stepsTitle: 'How to use',
    steps: [
      'Stir a teaspoon or two into a glass of warm milk or into porridge.',
      'Blend into smoothies or milkshakes.',
      'Add to cake, cookie or ladoo mixes.',
    ],
    storage: 'Keep in an airtight container in a cool, dry place, away from moisture.',
  },
};

/*
 * From the farm's "product details new.docx" (December 2026). Prices and pack sizes are in data/catalog.json.
 * Tamil verses are shown as traditional Siddha literature with their source; the "meaning" lines that promise
 * cures are left out (see the house rules at the top of this file).
 */
(function (C) {
  const RICE_STORE = 'Keep in an airtight container in a cool, dry place, away from sunlight.';
  const VERSE_NOTE = 'Shared as part of Tamil Siddha literature and food tradition, not as medical advice.';
  Object.assign(C, {
    1: {
      tagline: 'A dark, short-grained Tamil heritage rice with an earthy, nutty taste.',
      generic: 'Rice, Karunguruvai variety (unpolished)',
      ingredients: 'Karunguruvai rice',
      highlights: [
        { title: 'Deep dark colour', text: 'Dark brown to near-black grains ("karun" means black); reddish-brown once cooked.' },
        { title: 'Short, bold grains', text: 'Medium to short grains with a rustic, hearty look.' },
        { title: 'Earthy, nutty taste', text: 'A rich, hearty flavour that suits traditional meals.' },
        { title: 'Unpolished', text: 'Keeps its natural bran layer.' },
      ],
      about: [
        'Karunguruvai is a traditional Tamil Nadu heritage rice, a native variety grown for generations and known as a "kuruvai" (short-duration) crop.',
        'It is unpolished and keeps its natural bran layer, so it has more fibre and minerals than polished white rice. High in dietary fibre, it supports digestion and keeps you full longer; the bran is a natural source of iron, magnesium and zinc. It digests more slowly than polished rice, so energy lasts longer.',
        'Versatile in the kitchen: good for rice, kanji, porridge and traditional dishes.',
      ],
      verse: { title: 'கருங்குறுவை அரிசி', lines: ['வல்லிடி ரோகமும் வன்பித்த ரோகமும்', 'தொல்லுலகில் உள்ள துட்ட குட்டமும் - மெல்லவே', 'நீக்குங் கருங்குறுவை நிச்சயமாய்த் தின்கின்றோர்', 'ஆக்கமது பொன்மேனி யாம்.'], source: 'Traditional Siddha verse', note: VERSE_NOTE },
      storage: RICE_STORE,
    },
    6: {
      tagline: 'A pale golden, unpolished samba rice named after the iluppai (mahua) flower.',
      generic: 'Rice, Iluppai Poo Samba variety (unpolished)',
      ingredients: 'Iluppai Poo Samba rice',
      highlights: [
        { title: 'Pale golden grain', text: 'Creamy yellow, like the iluppai (mahua) flower it is named after.' },
        { title: 'Natural colour', text: 'From the grain itself, with no polish or artificial colouring.' },
        { title: 'Soft, holds its shape', text: 'Medium, slightly bold grains that do not turn mushy.' },
        { title: 'Mild aroma', text: 'Mild and pleasant, easy to digest and gentle on the stomach.' },
      ],
      about: [
        'Iluppai Poo Samba is a traditional Tamil Nadu heritage rice. Raw, the grain is pale golden to creamy yellow; cooked, it is soft and off-white to light cream, not bright white like polished rice.',
        'It is unpolished and wholesome, keeping its natural bran layer, with more fibre and minerals than regular polished white rice. Simple, tasty and satisfying for everyday meals.',
      ],
      storage: RICE_STORE,
    },
    7: {
      tagline: 'Traditional heirloom sticky rice of Tamil Nadu: ivory-white, chewy and naturally gluten-free.',
      generic: 'Rice, Vellai Kavuni (white) variety (unpolished)',
      ingredients: 'Vellai Kavuni rice',
      highlights: [
        { title: 'Sticky and chewy', text: 'Unpolished ivory-white grains with a naturally sticky (glutinous, yet 100% gluten-free) bite.' },
        { title: 'Mild sweetness', text: 'A mild, earthy aroma with a subtle natural sweetness.' },
        { title: 'Sustained energy', text: 'Slow-digesting complex carbohydrates that keep you full longer.' },
        { title: 'Natural bran', text: 'Retains its bran fibre to aid smooth digestion.' },
      ],
      about: [
        'Vellai Kavuni is a traditional heirloom sticky rice of Tamil Nadu. It provides iron, magnesium and B-vitamins, and keeps its natural bran fibre.',
        'Best served as Chettinad sweet kavuni (mixed warm with palm jaggery, grated coconut, ghee and cardamom), as a coconut milk dessert (molesa) topped with sweetened coconut milk, or ground into flour for puttu and idiyappam, or simmered into a nourishing kanji.',
      ],
      stepsTitle: 'How to cook',
      steps: [
        'Because Vellai Kavuni is a true sticky rice, it absorbs water differently: soak it well and avoid excess water so the grains stay chewy and distinct rather than mushy.',
        'Steaming (best for authentic texture): wash and soak 1 cup rice for 4–6 hours or overnight, then drain completely.',
        'Spread the soaked rice on a clean cotton cloth or perforated steamer plate over boiling water and steam covered for 20–25 minutes, until tender, glossy and chewy.',
        'Pressure cooker: soak 1 cup rice for 6–8 hours and drain. Add 1.5 to 2 cups fresh water (less than for regular rice) and cook on medium flame for 3 to 4 whistles. Let the pressure release naturally.',
      ],
      storage: RICE_STORE,
    },
    16: {
      tagline: 'Sun-ripened native figs from our farm, naturally dried and finely milled.',
      generic: 'Native fig powder',
      ingredients: '100% pure native organic figs (nothing else)',
      highlights: [
        { title: 'Only figs', text: 'Nothing added: zero preservatives and zero added sugar.' },
        { title: 'Rich in dietary fibre', text: 'Supports smooth, healthy digestion and keeps you fuller for longer.' },
        { title: 'Naturally sweet', text: 'Adds rich, earthy sweetness without refined sugar.' },
        { title: 'Dried on our farm', text: 'Small batches, no chemical drying agents or sulfur.' },
      ],
      about: [
        'Crafted from sun-ripened native figs grown on our 20-acre organic farm, this pure, finely milled fruit powder brings natural sweetness and wholesome nourishment from our orchards to your kitchen.',
        'Native figs are a wholesome plant-based source of potassium, calcium and iron, and contain natural polyphenols.',
        'Our natural drying and processing promise: the figs are handpicked at peak ripeness, gently sliced and naturally dried in small batches, without chemical drying agents, sulfur treatments, artificial sweeteners or preservatives. Once dried, they are finely ground and packed on our farm.',
      ],
      stepsTitle: 'How to use',
      steps: [
        'Stir 1–2 teaspoons into warm milk, kanji or porridge.',
        'Blend into smoothies.',
        'Use in homemade sweets and baking in place of refined sugar.',
      ],
      storage: 'Keep in an airtight container in a cool, dry place, away from moisture.',
    },
    17: {
      tagline: 'A small, slender, aromatic Tamil heritage rice, the classic choice for biryani.',
      generic: 'Rice, Seeraga Samba variety',
      ingredients: 'Seeraga Samba rice',
      highlights: [
        { title: 'Small, slender grains', text: 'Short, thin grains that cook up light and fluffy.' },
        { title: 'Made for biryani', text: 'Absorbs masala and flavour well, so every bite is rich and aromatic.' },
        { title: 'Non-sticky', text: 'Grains stay separate after cooking.' },
        { title: 'Easy to digest', text: 'Light on the stomach, for everyday and celebration meals.' },
      ],
      about: [
        'Seeraga Samba is a traditional Tamil Nadu heritage rice, a native aromatic variety grown for generations and the classic choice for biryani.',
        'Its grains absorb masala and flavour and stay separate after cooking, which makes it ideal for biryani, pulao and festive meals.',
      ],
      verse: { title: 'சீரகச் சம்பா அரிசி', lines: ['சீரகச் சம்பா வதுதின்னும் மானிடர்க்கு', 'பேரகத்து வாதமெல்லாம் பேருங்காண் - ஆரணங்கே', 'கண்ணோய் கரப்பான் கடுஞ்சூலை யும்போகும்', 'உண்ணோய் ஒழியு முரை.'], source: 'Traditional Siddha verse', note: VERSE_NOTE },
      storage: RICE_STORE,
    },
    18: {
      tagline: 'Short, round, bead-like samba rice that cooks soft and fluffy.',
      generic: 'Rice, Mani Samba variety',
      ingredients: 'Mani Samba rice',
      highlights: [
        { title: 'Bead-like grains', text: 'Short, round, plump grains, as the name "mani" (bead or pearl) suggests.' },
        { title: 'Soft and fluffy', text: 'Cooks up tender, ideal for everyday meals.' },
        { title: 'Mild taste', text: 'Pairs well with sambar, rasam, kuzhambu and curries.' },
        { title: 'Easy to digest', text: 'Light on the stomach and comfortable for the whole family.' },
      ],
      about: [
        'Mani Samba is a traditional Tamil Nadu heritage rice, a native samba variety grown for generations. The grains are creamy white to pale ivory, slightly golden-cream when unpolished or semi-polished; cooked, it is soft and fluffy with a light cream to white look.',
        'Versatile in the kitchen: good for daily rice, curd rice, pongal, kanji and tiffin items. Naturally wholesome, with more fibre and minerals than regular polished white rice.',
      ],
      verse: { title: 'மணிச்சம்பா அரிசி', lines: ['நல்ல மணிச்சம்பா நாடுகின்ற நீரிழிவைக்', 'கொல்லும் மிகுந்த சுகங்கொண்டளிக்கும் - மெல்லப்', 'பசியளிக்கும் மூத்தோரைப் பாலர்களை நாளும்', 'முசியாமலே வளர்க்கும் முன்.'], source: 'Traditional Siddha verse', note: VERSE_NOTE },
      storage: RICE_STORE,
    },
    19: {
      tagline: 'Small, round, pepper-like samba rice with a gentle aroma.',
      generic: 'Rice, Milagu Samba variety',
      ingredients: 'Milagu Samba rice',
      highlights: [
        { title: 'Pepper-like grains', text: 'Short, bold grains, as the name "milagu" (pepper) suggests.' },
        { title: 'Soft and fluffy', text: 'Cooks up tender, with grains that hold their shape.' },
        { title: 'Gentle aroma', text: 'A mild, pleasant fragrance that suits everyday cooking.' },
        { title: 'For Tamil meals', text: 'Goes nicely with sambar, rasam, kuzhambu and curries.' },
      ],
      about: [
        'Milagu Samba is a traditional Tamil Nadu heritage rice, a native samba variety grown for generations. The grains are creamy white to pale golden-cream, slightly darker when unpolished; cooked, the rice is soft and light with a cream to off-white look.',
        'Easy to digest and versatile: good for daily rice, curd rice, lemon rice, pongal and kanji.',
      ],
      verse: { title: 'மிளகுச் சம்பா அரிசி', lines: ['மிளகுச்சம் பாவரிசி மென்சுகத்தைச் செய்யும்', 'அளவில்பல் நோயை அகற்றுங் - களகளெனத்', 'தீபனத்தைத் தூண்டிவிடுந் தீரா வளிதொலைக்குஞ்', 'சோபனத்தைச் செய்நகையாய்! சொல்.'], source: 'அகத்தியர் குணபாடம் (Agathiyar Gunapadam, a Siddha text)', note: VERSE_NOTE },
      storage: RICE_STORE,
    },
    20: {
      tagline: 'Tiny, aromatic parboiled samba rice from the Attur region, for biryani and daily meals.',
      generic: 'Parboiled rice, Athur Kichili Samba variety',
      ingredients: 'Athur Kichili Samba rice (parboiled)',
      highlights: [
        { title: 'Tiny grains', text: 'Among the smallest of the samba rices, round to slightly oval.' },
        { title: 'Aromatic', text: 'A pleasant natural fragrance, widely used for biryani and festive dishes.' },
        { title: 'Parboiled', text: 'Firm grains that cook separate and are less likely to turn mushy or break.' },
        { title: 'Everyday to festive', text: 'Biryani, pulao, ghee rice, kichadi, lemon rice and daily meals.' },
      ],
      about: [
        'Athur Kichili Samba is a traditional Tamil Nadu heritage rice from the Attur region of Salem district, long valued for its aroma. As parboiled (boiled) rice, it is pale golden to light cream, a little deeper in tone than raw white rice.',
        'Cooked, it is soft, light cream and glossy; the grains stay separate and hold their shape. Easy to digest and comfortable for the whole family.',
      ],
      storage: RICE_STORE,
    },
    21: {
      tagline: 'A rare Tirunelveli heirloom rice, revived from old seeds found in Valliyur.',
      generic: 'Rice, Nellaiappar variety',
      ingredients: 'Nellaiappar rice',
      highlights: [
        { title: 'Rare heirloom', text: 'Revived from about 30-year-old seeds found in Valliyur.' },
        { title: 'Small white grains', text: 'A neat table-rice size, with a yellow husk before milling.' },
        { title: 'Light and soft', text: 'Easy to digest and comfortable for the whole family.' },
      ],
      about: ['Nellaiappar is a rare traditional Tirunelveli rice. Cooked, it is light, soft and white to cream: good for plain rice, sambar rice, curd rice and kanji.'],
      storage: RICE_STORE,
    },
    22: {
      tagline: 'Sun-dried paneer rose petals, finely milled for rose milk. No added sugar or colour.',
      generic: 'Sun-dried paneer rose petal powder',
      ingredients: 'Sun-dried paneer rose petals',
      highlights: [
        { title: 'Rich natural aroma', text: 'A classic floral fragrance without synthetic rose essence.' },
        { title: 'Zero added sugar', text: 'Sweeten your way with jaggery, palm sugar or honey, or not at all.' },
        { title: 'Zero added colour', text: 'A soft natural blush from the petals, with no pink or red dyes.' },
        { title: 'Sun-dried', text: 'Dried until crisp, without chemical drying agents or preservatives.' },
      ],
      about: [
        'Traditional fragrant paneer rose petals are prized in home kitchens for their rich, comforting scent and cooling, refreshing character in milk and summer drinks.',
        'Freshly harvested petals are sun-dried carefully until crisp and moisture-free, then finely milled on our farm.',
      ],
      stepsTitle: 'How to make rose milk',
      steps: [
        'Whisk 1 to 1.5 teaspoons of rose powder into a splash of warm or room-temperature milk (or steep briefly and strain for a completely smooth drink).',
        'Add chilled or warm milk and sweeten to taste with unrefined sugar, jaggery or honey.',
        'Optional: stir in soaked sabja (basil) seeds or crushed cardamom.',
      ],
      storage: 'Keep in an airtight container in a cool, dry place, away from moisture.',
    },
  });
})(window.PRODUCT_COPY);
