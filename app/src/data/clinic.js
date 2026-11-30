// Everything the clinic sells and schedules. Prices in EUR, durations in minutes.

export const clinic = {
  name: "Dermacare",
  address: "Rr. Vlora, Prizren, Kosovo",
  phone: "044 998 877",
  phoneHref: "tel:+38344998877",
  email: "contact@dermacareclinic.com",
  // [weekday 0-6] -> [open, close] in hours, null = closed
  hours: { 0: null, 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 15] },
  hoursLabel: [["Mon – Fri", "09:00 – 19:00"], ["Saturday", "09:00 – 15:00"], ["Sunday", "Closed"]],
  lateCancelHours: 24,
  lateCancelFee: 20,
};

export const FREE_SHIPPING_OVER = 40;
export const SHIPPING_FEE = 3.5;
export const promoCodes = { GLOW10: { percent: 10, label: "10% off skincare" }, FIRSTVISIT: { percent: 15, label: "15% off your first order" } };

export const team = [
  { id: "gashi", name: "Dr. Arbëresha Gashi", role: "Dermatologist · Medical director", initials: "AG", tone: "#F2B48C", days: [1, 2, 3, 4, 5], years: 14, bio: "Leads every consultation plan and oversees all laser and peel protocols. Special interest in pigmentation and adult acne.", skills: ["consultation", "laser", "advanced"] },
  { id: "berisha", name: "Liridona Berisha", role: "Senior aesthetician", initials: "LB", tone: "#C9D6CB", days: [1, 2, 3, 5, 6], years: 9, bio: "Certified HydraFacial trainer. Known for gentle hands and very thorough extractions.", skills: ["facial", "advanced"] },
  { id: "krasniqi", name: "Dren Krasniqi", role: "Laser & light specialist", initials: "DK", tone: "#D8CFE3", days: [2, 3, 4, 6], years: 7, bio: "Runs our IPL and laser room. Patient with first-timers and obsessive about safety settings.", skills: ["laser"] },
  { id: "morina", name: "Vesa Morina", role: "Skin therapist", initials: "VM", tone: "#F4DCC9", days: [1, 3, 4, 5, 6], years: 5, bio: "Acne and sensitive-skin specialist. Builds the home routines that make treatments last.", skills: ["facial", "advanced"] },
];

export const categories = [
  { id: "facial", label: "Facials" },
  { id: "laser", label: "Laser & light" },
  { id: "advanced", label: "Advanced skin" },
  { id: "consultation", label: "Consultations" },
];

export const concerns = [
  { id: "acne", label: "Acne & breakouts" },
  { id: "pigmentation", label: "Pigmentation & spots" },
  { id: "ageing", label: "Fine lines & firmness" },
  { id: "dullness", label: "Dullness & texture" },
  { id: "dryness", label: "Dryness & dehydration" },
  { id: "redness", label: "Redness & sensitivity" },
  { id: "pores", label: "Enlarged pores" },
];

export const treatments = [
  {
    id: "skin-consultation", name: "Skin consultation", category: "consultation", duration: 30, price: 25, image: "./images/consult.webp",
    concerns: ["acne", "pigmentation", "ageing", "dullness", "dryness", "redness", "pores"], sessions: 1, downtime: "None", popular: true,
    short: "A 30-minute assessment with skin analysis and a written treatment plan. Fee is credited to your first treatment.",
    about: "We photograph and analyse your skin under polarised light, talk through your history and goals, and leave you with a written plan: which treatments, in what order, and the home routine to support them. The €25 is deducted from your first treatment booked within 30 days.",
    expect: ["Questionnaire and skin history", "Polarised light skin analysis", "Written plan with costs", "Home routine recommendations"],
    before: ["Come with a clean face if you can", "Bring the products you use now (or photos of them)"],
    after: ["Your plan arrives by email the same day"],
  },
  {
    id: "hydrafacial", name: "HydraFacial", category: "facial", duration: 60, price: 85, image: "./images/hydrafacial.webp",
    concerns: ["dullness", "dryness", "pores"], sessions: 1, downtime: "None", popular: true, course: { 3: 10, 6: 15 },
    short: "Deep cleanse, gentle exfoliation, painless extractions and a serum infusion. Instant glow.",
    about: "The HydraFacial clears congested pores with vortex suction, then saturates the skin with antioxidants and hyaluronic acid. Suitable for all skin types, including sensitive skin, and perfect before an event.",
    expect: ["Cleanse and peel", "Vortex extraction", "Antioxidant and hyaluronic infusion", "LED finish and SPF"],
    before: ["Avoid retinoids for 48 hours", "No waxing or threading on the face for 3 days"],
    after: ["Skip makeup for 6 hours if you can", "Use SPF 30+ daily"],
  },
  {
    id: "signature-facial", name: "Personalised facial", category: "facial", duration: 75, price: 70, image: "./images/facial-massage.webp",
    concerns: ["dryness", "dullness", "redness"], sessions: 1, downtime: "None", course: { 3: 10 },
    short: "A facial built on the day around what your skin needs, with lymphatic massage.",
    about: "Your therapist reads your skin first, then chooses the cleanse, exfoliation, mask and actives to match. Finished with a 15-minute sculpting massage for the face, neck and shoulders.",
    expect: ["Skin reading", "Double cleanse and enzyme exfoliation", "Tailored mask and actives", "Sculpting massage"],
    before: ["Nothing special, just come as you are"],
    after: ["Keep the routine light for 24 hours"],
  },
  {
    id: "acne-clearing", name: "Acne clearing facial", category: "facial", duration: 60, price: 65, image: "./images/routine.webp",
    concerns: ["acne", "pores"], sessions: 4, downtime: "Mild redness for a few hours", course: { 3: 10, 6: 15 },
    short: "Salicylic peel, careful extractions and blue LED to calm active breakouts.",
    about: "Designed for congested and breakout-prone skin. We combine a salicylic acid peel with thorough, hygienic extractions and blue LED light that targets acne bacteria. Best as a course every 2–3 weeks.",
    expect: ["Salicylic cleanse and peel", "Extractions", "High-frequency and blue LED", "Calming mask"],
    before: ["Stop retinoids 3 days before", "Don't pick or squeeze anything"],
    after: ["Avoid makeup for 12 hours", "No gym or sauna the same day"],
  },
  {
    id: "laser-rejuvenation", name: "Laser skin rejuvenation", category: "laser", duration: 45, price: 140, image: "./images/laser.webp",
    concerns: ["ageing", "pigmentation", "pores", "dullness"], sessions: 3, downtime: "1–2 days of redness", popular: true, course: { 3: 12 },
    short: "Non-ablative laser that smooths texture, fades spots and stimulates collagen.",
    about: "Gentle laser energy heats the deeper layers of the skin to trigger new collagen, refining texture, fine lines and sun damage. Quick and comfortable with cooling. A course of three, four weeks apart, gives the best result.",
    expect: ["Numbing cream and eye protection", "Cooling and laser passes", "Soothing mask", "SPF 50"],
    before: ["No sun or self-tan for 2 weeks", "Stop retinoids 5 days before", "Tell us about any medication"],
    after: ["Mineral SPF 50 every day", "Gentle cleanser only for 3 days", "No exfoliants for a week"],
    consultFirst: true,
  },
  {
    id: "ipl-pigmentation", name: "IPL for pigmentation", category: "laser", duration: 45, price: 120, image: "./images/pigmentation.webp",
    concerns: ["pigmentation", "redness"], sessions: 3, downtime: "Spots darken then flake in a week", course: { 3: 12 },
    short: "Intense pulsed light that lifts sun spots, freckles and diffuse redness.",
    about: "IPL targets melanin and haemoglobin, breaking up sun spots and visible capillaries. Spots darken for a few days and then flake away, revealing a more even tone.",
    expect: ["Skin cooling gel", "Light pulses with eye protection", "Calming balm"],
    before: ["No tanning for 4 weeks", "Not suitable on tanned skin"],
    after: ["SPF 50 daily, hat in the sun", "Let darkened spots flake on their own"],
    consultFirst: true,
  },
  {
    id: "microneedling", name: "Microneedling", category: "advanced", duration: 60, price: 110, image: "./images/facial.webp",
    concerns: ["ageing", "pores", "acne", "dullness"], sessions: 3, downtime: "24–48 hours of pinkness", popular: true, course: { 3: 12 },
    short: "Collagen induction for acne scars, fine lines and enlarged pores.",
    about: "Tiny controlled micro-channels trigger the skin's repair response, building collagen and elastin. We pair it with a growth-factor serum. Excellent for acne scarring and texture.",
    expect: ["Numbing cream (20 min)", "Microneedling with serum", "Cooling mask", "Aftercare kit"],
    before: ["No active breakouts on the area", "Stop retinoids 5 days before"],
    after: ["No makeup for 24 hours", "No sweating or swimming for 48 hours"],
  },
  {
    id: "chemical-peel", name: "Chemical peel", category: "advanced", duration: 45, price: 75, image: "./images/peel.webp",
    concerns: ["pigmentation", "dullness", "acne", "ageing"], sessions: 3, downtime: "Light flaking 3–5 days", course: { 3: 10, 6: 15 },
    short: "Medical-grade acids, chosen for your skin, to resurface and brighten.",
    about: "From gentle lactic to stronger mandelic and TCA blends, we pick the peel for your skin type and goal. Results build over a course spaced 2–4 weeks apart.",
    expect: ["Prep and degrease", "Peel layers timed to your skin", "Neutralise and soothe", "SPF"],
    before: ["No retinoids or exfoliants for 5 days", "No waxing for a week"],
    after: ["Don't pick flaking skin", "SPF 50 daily"],
  },
  {
    id: "hydrating-mask", name: "Express glow & LED", category: "facial", duration: 30, price: 40, image: "./images/sheet-mask.webp",
    concerns: ["dryness", "dullness", "redness"], sessions: 1, downtime: "None",
    short: "Half an hour: cleanse, hydrating mask and red LED. Lunch-break friendly.",
    about: "A quick refresh when you need to look rested: a hydrating cleanse, a cooling bio-cellulose mask and 15 minutes of red LED to calm and plump.",
    expect: ["Cleanse", "Bio-cellulose mask", "Red LED", "SPF"],
    before: ["Nothing needed"], after: ["Go straight back to your day"],
  },
];

export const addons = [
  { id: "led", label: "LED light therapy", minutes: 15, price: 20, for: ["facial", "advanced"] },
  { id: "eyes", label: "Under-eye treatment", minutes: 15, price: 15, for: ["facial"] },
  { id: "dermaplaning", label: "Dermaplaning", minutes: 15, price: 25, for: ["facial"] },
  { id: "neck", label: "Neck & décolleté", minutes: 15, price: 30, for: ["laser", "advanced"] },
];

export const products = [
  { id: "naturaglow", name: "NaturaGlow Revitalizing Cream", type: "Moisturiser", size: "50 ml", price: 38, image: "./images/cream.webp", skin: ["dry", "normal", "combination"], concerns: ["dryness", "ageing"], rating: 4.8, reviews: 214, bestseller: true, short: "Grape extract and argan oil for deep hydration and better elasticity.", about: "A rich cream infused with grape extract and argan oil. It hydrates deeply, rejuvenates the skin and improves elasticity. Perfect for daily use, it leaves skin soft, healthy and naturally glowing.", key: ["Grape extract", "Argan oil", "Squalane"], how: "Morning and evening on clean skin, after serum.", routine: "moisturise" },
  { id: "radianceglow", name: "RadianceGlow Brightening Cream", type: "Moisturiser", size: "50 ml", price: 42, image: "./images/jar.webp", skin: ["normal", "combination", "oily"], concerns: ["pigmentation", "dullness"], rating: 4.7, reviews: 168, bestseller: true, short: "Vitamin C and aloe vera to reduce dark spots and restore glow.", about: "Enriched with vitamin C and aloe vera extract, it helps reduce dark spots and bring back a natural glow. Light and hydrating, it leaves skin clear, healthy and refreshed.", key: ["Vitamin C", "Aloe vera", "Niacinamide"], how: "Every morning, followed by SPF.", routine: "moisturise" },
  { id: "c-serum", name: "Vitamin C 15% Serum", type: "Serum", size: "30 ml", price: 34, image: "./images/serum.webp", skin: ["normal", "combination", "oily", "dry"], concerns: ["pigmentation", "dullness", "ageing"], rating: 4.9, reviews: 302, isNew: true, short: "Stable vitamin C with ferulic acid. Brighter in four weeks.", about: "15% ascorbic acid stabilised with ferulic acid and vitamin E. Brightens, evens tone and protects against pollution.", key: ["15% vitamin C", "Ferulic acid", "Vitamin E"], how: "3–4 drops each morning before moisturiser.", routine: "serum" },
  { id: "enzyme-peel", name: "Enzyme Peel Mask", type: "Mask", size: "100 ml", price: 29, image: "./images/enzyme.webp", skin: ["normal", "combination", "oily"], concerns: ["dullness", "pores", "acne"], rating: 4.6, reviews: 97, short: "Fruit enzymes dissolve dead skin without scrubbing.", about: "Papaya and pumpkin enzymes gently digest dead skin cells for smoother, brighter skin. A once-a-week reset.", key: ["Papaya enzyme", "Pumpkin enzyme", "Lactic acid"], how: "Once a week, 10 minutes on clean skin, then rinse.", routine: "weekly" },
  { id: "gentle-cleanser", name: "Gentle Gel Cleanser", type: "Cleanser", size: "200 ml", price: 19, image: "./images/clinic-products.webp", skin: ["oily", "combination", "normal", "sensitive"], concerns: ["acne", "redness", "pores"], rating: 4.7, reviews: 255, short: "pH-balanced gel that cleans without tightness.", about: "A soap-free gel cleanser with panthenol and green tea. Removes oil and daily grime while keeping the barrier calm.", key: ["Green tea", "Panthenol", "Glycerin"], how: "Morning and evening, massage for 60 seconds, rinse.", routine: "cleanse" },
  { id: "spf50", name: "Mineral Shield SPF 50", type: "Sunscreen", size: "50 ml", price: 26, image: "./images/clinic-shelves.webp", skin: ["dry", "normal", "combination", "oily", "sensitive"], concerns: ["pigmentation", "redness", "ageing"], rating: 4.8, reviews: 189, bestseller: true, short: "Zinc-based, no white cast. Required after every laser and peel.", about: "Broad-spectrum SPF 50 with zinc oxide in a sheer, slightly tinted base. Suitable straight after treatments.", key: ["Zinc oxide", "Vitamin E", "Bisabolol"], how: "Last step every morning, reapply every 2–3 hours outdoors.", routine: "protect" },
  { id: "sheet-masks", name: "Hydra Sheet Masks ×5", type: "Mask", size: "5 masks", price: 22, image: "./images/sheet-mask.webp", skin: ["dry", "normal", "sensitive", "combination"], concerns: ["dryness", "redness"], rating: 4.5, reviews: 76, short: "Bio-cellulose masks soaked in hyaluronic acid and centella.", about: "The same masks we use in the Express glow treatment. Cooling, calming and instantly plumping.", key: ["Hyaluronic acid", "Centella asiatica", "Allantoin"], how: "15–20 minutes, then pat in what remains.", routine: "weekly" },
  { id: "eye-patches", name: "Bright Eyes Patches ×15", type: "Eye care", size: "15 pairs", price: 18, image: "./images/eyes.webp", skin: ["dry", "normal", "combination", "oily", "sensitive"], concerns: ["dryness", "dullness"], rating: 4.4, reviews: 58, isNew: true, short: "Caffeine and peptide hydrogel patches for puffy, tired eyes.", about: "Hydrogel patches with caffeine and peptides. Ten minutes in the morning for a fresher look.", key: ["Caffeine", "Peptides", "Hyaluronic acid"], how: "Apply under the eyes for 10–15 minutes.", routine: "weekly" },
  { id: "jade-roller", name: "Jade Roller & Gua Sha Set", type: "Tool", size: "2 pieces", price: 24, image: "./images/roller.webp", skin: ["dry", "normal", "combination", "oily", "sensitive"], concerns: ["ageing", "redness"], rating: 4.6, reviews: 112, short: "Cooling jade for a morning de-puff and lymphatic massage.", about: "A real jade roller and gua sha stone, with a massage guide written by our therapists.", key: ["Natural jade", "Massage guide"], how: "Roll outwards over serum or oil, 3–5 minutes.", routine: "weekly" },
];

export const caseStudies = [
  { id: "acne-journey", title: "Clearing persistent adult acne", treatment: "acne-clearing", image: "./images/client-c.webp", age: "29", weeks: 12, sessions: 4, by: "morina", quote: "I stopped wearing foundation for the first time in years.", steps: ["Consultation and skin analysis: inflamed acne on cheeks and jaw.", "4 acne clearing facials, every 3 weeks, with blue LED.", "Home routine: gentle cleanser, niacinamide, SPF 50.", "Week 12: active breakouts down by around 80%, redness fading."], metrics: [["Active spots", "−80%"], ["Sessions", "4"], ["Downtime", "None"]] },
  { id: "pigment-journey", title: "Fading sun spots and melasma", treatment: "ipl-pigmentation", image: "./images/client-a.webp", age: "41", weeks: 10, sessions: 3, by: "krasniqi", quote: "My skin tone finally looks even, even without makeup.", steps: ["Consultation: sun spots and mild melasma, skin type III.", "Two-week prep with vitamin C and strict SPF.", "3 IPL sessions, 4 weeks apart, then a light peel.", "Week 10: visible spots lighter, tone more even."], metrics: [["Visible spots", "−65%"], ["Sessions", "3"], ["Downtime", "~1 week"]] },
  { id: "texture-journey", title: "Smoothing acne scars and texture", treatment: "microneedling", image: "./images/mirror.webp", age: "34", weeks: 16, sessions: 3, by: "gashi", quote: "The scars I had since my teens are so much softer now.", steps: ["Consultation: rolling and boxcar scars on both cheeks.", "3 microneedling sessions with growth-factor serum.", "One HydraFacial between sessions to keep skin calm.", "Week 16: scar depth visibly reduced, pores smaller."], metrics: [["Texture", "Much smoother"], ["Sessions", "3"], ["Downtime", "2 days each"]] },
];

export const testimonials = [
  { name: "Jane D.", text: "The service was fantastic! After the treatment my skin feels fresher and healthier. I highly recommend the clinic!", treatment: "HydraFacial" },
  { name: "John S.", text: "The staff was very friendly and the skin treatment has given me excellent results. An unforgettable experience.", treatment: "Laser rejuvenation" },
  { name: "Sarah L.", text: "Professional and excellent. I've seen a noticeable improvement in my skin after every visit.", treatment: "Chemical peel course" },
  { name: "Erblina K.", text: "Booking online took a minute and the reminders were great. Vesa explained everything before my first peel.", treatment: "Acne clearing facial" },
];

export const faqs = [
  { q: "Do I need a consultation before my first treatment?", a: "For laser and IPL, yes: we need to check your skin type and history first. For facials, peels and microneedling you can book directly; your therapist will do a short check on the day." },
  { q: "What is your cancellation policy?", a: `You can cancel or move an appointment for free up to ${clinic.lateCancelHours} hours before it starts, online from "My visits". Later changes or no-shows have a €${clinic.lateCancelFee} fee.` },
  { q: "How do treatment courses work?", a: "Many treatments work best as a course. Buying 3 or 6 sessions together gives up to 15% off. The first session is booked right away and the rest stay as credits in My visits, ready to book." },
  { q: "Can I pay by card at the clinic?", a: "Yes. Treatments are paid at the clinic by card or cash. Gift cards can be used for treatments and in the online shop." },
  { q: "Is laser safe for darker skin tones?", a: "Some lasers are, some aren't. That's exactly why we do a consultation and patch test first, and choose settings for your skin type." },
  { q: "How fast is shop delivery?", a: `Orders before 14:00 ship the same day across Kosovo (1–2 days). Delivery is free over €${FREE_SHIPPING_OVER}, or collect from the clinic for free.` },
];

export const gallery = [
  { src: "./images/clinic-shop.webp", alt: "Clinic reception and product bar" },
  { src: "./images/clinic-room.webp", alt: "Treatment room" },
  { src: "./images/ritual.webp", alt: "Spa ritual with salts and candles" },
  { src: "./images/clinic-shelves.webp", alt: "Skincare shelves" },
  { src: "./images/clinic-products.webp", alt: "Products ready for a facial" },
  { src: "./images/roller.webp", alt: "Jade roller and candle" },
];

export const voucherAmounts = [50, 85, 100, 150, 250];
export const voucherDesigns = [
  { id: "peach", label: "Peach", bg: "linear-gradient(135deg,#F2B48C,#F8D9C2)", ink: "#1D2A28" },
  { id: "forest", label: "Forest", bg: "linear-gradient(135deg,#1D2A28,#31443F)", ink: "#FBF7F2" },
  { id: "clay", label: "Clay", bg: "linear-gradient(135deg,#B8613D,#D88A62)", ink: "#FBF7F2" },
];

/* ---------- skin quiz ---------- */

export const quiz = [
  { id: "feel", q: "By midday, how does your skin feel?", options: [
    { id: "tight", label: "Tight or flaky", skin: "dry" },
    { id: "shinyT", label: "Shiny on the nose and forehead only", skin: "combination" },
    { id: "shiny", label: "Shiny all over", skin: "oily" },
    { id: "comfy", label: "Comfortable, nothing special", skin: "normal" },
  ] },
  { id: "react", q: "How does your skin react to new products?", options: [
    { id: "often", label: "Often stings or goes red", sensitive: true },
    { id: "sometimes", label: "Sometimes" },
    { id: "never", label: "Hardly ever" },
  ] },
  { id: "concerns", q: "What would you most like to change?", multi: true, max: 3, options: concerns.map((c) => ({ id: c.id, label: c.label, concern: c.id })) },
  { id: "sun", q: "How much sun do you get?", options: [
    { id: "lots", label: "Lots: outdoors most days", sun: 2 },
    { id: "some", label: "Some: weekends and summer", sun: 1 },
    { id: "little", label: "Very little", sun: 0 },
  ] },
  { id: "age", q: "Your age range", options: [
    { id: "u25", label: "Under 25", age: 0 }, { id: "25-34", label: "25 – 34", age: 1 }, { id: "35-44", label: "35 – 44", age: 2 }, { id: "45+", label: "45+", age: 3 },
  ] },
  { id: "time", q: "How much time for skincare do you have?", options: [
    { id: "min", label: "As little as possible", steps: 3 }, { id: "mid", label: "5 minutes, morning and night", steps: 4 }, { id: "max", label: "I love a ritual", steps: 6 },
  ] },
];

export const skinTypes = {
  dry: { label: "Dry", text: "Your skin makes less oil and loses water easily. Focus on barrier repair and rich hydration." },
  oily: { label: "Oily", text: "Your skin makes plenty of oil. Keep it clean and light, with ingredients that regulate sebum." },
  combination: { label: "Combination", text: "Oily in the T-zone, normal to dry elsewhere. Balance is the goal: light textures, targeted actives." },
  normal: { label: "Normal", text: "Balanced and comfortable. Protect what you have and target specific concerns." },
};
