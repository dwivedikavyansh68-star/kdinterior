import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SITE_CONFIG } from "../src/config/site";

const prisma = new PrismaClient();

const SERVICES_SEED = [
  {
    slug: "living-room",
    title: "Living Room",
    titleHi: "लिविंग रूम",
    category: "Residential Rooms",
    shortDescription: "Warm, welcoming living spaces tailored for family gatherings and timeless elegance.",
    shortDescHi: "परिवार के मिलने-जुलने और शाश्वत सुंदरता के लिए आरामदायक और भव्य लिविंग रूम।",
    description:
      "Your living room sets the tone for your entire home. We design cohesive spaces balancing comfortable seating, bespoke TV & media walls, balanced layered lighting, and tactile natural finishes so the room feels effortlessly refined for everyday living and hosting.",
    descriptionHi:
      "आपका लिविंग रूम पूरे घर का एहसास तय करता है। हम आरामदायक सीटिंग, कस्टम टीवी यूनिट, लेयर्ड लाइटिंग और प्राकृतिक फ़िनिश के साथ संतुलित और सुंदर स्पेस डिज़ाइन करते हैं।",
    heroImage: "/images/hero-living.jpg",
    gallery: ["/images/hero-living.jpg", "/images/wall-ceiling.jpg", "/images/hero-penthouse.jpg"],
    styles: ["Modern Warm", "Contemporary", "Traditional Indian", "Minimal Luxury"],
    materials: ["Walnut veneer / fluted panelling", "Matte PU / laminate finishes", "Travertine & marble accents", "Bouclé & linen upholstery"],
    process: ["Space & circulation planning", "3D concept & mood board", "Material & fabric approval", "Joinery, ceiling & lighting execution", "Styling & handover"],
    timeline: "4–6 weeks (standalone)",
    timelineHi: "4–6 सप्ताह (एकल सेवा)",
    estimatorRoomKey: "living",
    isFeatured: true,
    sortOrder: 1,
  },
  {
    slug: "bedroom",
    title: "Bedroom",
    titleHi: "बेडरूम",
    category: "Residential Rooms",
    shortDescription: "Calm sanctuary bedrooms crafted with warm lighting, custom headboards, and smart storage.",
    shortDescHi: "सुकून भरी रोशनी, कस्टम हेडबोर्ड और स्मार्ट स्टोरेज से सजे शांत बेडरूम।",
    description:
      "We turn bedrooms into restful retreats with well-proportioned bed walls, integrated side tables, warm bedside lighting, clutter-free wardrobe zoning, and soothing colour palettes that age gracefully.",
    descriptionHi:
      "हम बेडरूम को सुकून भरे विश्राम स्थल में बदलते हैं — सुंदर हेडबोर्ड वॉल, साइड टेबल, वॉर्म लाइटिंग और बिना अव्यवस्था वाली स्टोरेज प्लानिंग के साथ।",
    heroImage: "/images/master-bedroom.jpg",
    gallery: ["/images/master-bedroom.jpg", "/images/wardrobe-dressing.jpg"],
    styles: ["Calm Contemporary", "Hotel Warm Luxury", "Minimal Zen", "Classic Walnut"],
    materials: ["Upholstered fabric / fluted timber headboard", "HDHMR & BWR plywood cabinetry", "Sheer + blackout layered drapery", "Brushed brass sconces"],
    process: ["Ergonomic layout & storage study", "3D bedroom views", "Fabric, veneer & lighting curation", "Carpentry & soft furnishing installation", "Final snag check"],
    timeline: "3–5 weeks",
    timelineHi: "3–5 सप्ताह",
    estimatorRoomKey: "bedroom",
    isFeatured: true,
    sortOrder: 2,
  },
  {
    slug: "kids-room",
    title: "Kids Room",
    titleHi: "किड्स रूम",
    category: "Residential Rooms",
    shortDescription: "Playful yet timeless kids bedrooms built to grow alongside your children.",
    shortDescHi: "बच्चों के बढ़ने के साथ-साथ काम आने वाले सुरक्षित और रचनात्मक किड्स रूम।",
    description:
      "Designed with child safety, rounded edges, low-VOC paints, generous study desks, and modular storage so the room feels joyful today and adapts gracefully through school and teenage years.",
    descriptionHi:
      "सुरक्षित गोल किनारों, लो-VOC पेंट, आरामदायक स्टडी डेस्क और भरपूर स्टोरेज के साथ ऐसे रूम जो आज भी खुशहाल लगें और भविष्य में भी उपयोगी रहें।",
    heroImage: "/images/kids-room.jpg",
    gallery: ["/images/kids-room.jpg", "/images/master-bedroom.jpg"],
    styles: ["Soft Sage Scandinavian", "Playful Warm Minimal", "Flexible Twin / Bunk"],
    materials: ["Zero/Low-VOC washable paints", "Rounded-edge solid wood & laminates", "Scratch-resistant study surfaces", "Soft woven cotton rugs"],
    process: ["Age & growth planning", "Zone mapping (sleep, study, play)", "Safety & finish selection", "Factory build & assembly"],
    timeline: "3–5 weeks",
    timelineHi: "3–5 सप्ताह",
    estimatorRoomKey: "kids",
    isFeatured: false,
    sortOrder: 3,
  },
  {
    slug: "modular-kitchen",
    title: "Modular Kitchen",
    titleHi: "मॉड्यूलर किचन",
    category: "Residential Rooms",
    shortDescription: "Ergonomic, durable Indian kitchens engineered for heavy daily cooking and clean lines.",
    shortDescHi: "रोज़ाना की भारतीय कुकिंग के लिए मज़बूत, सुविधाजनक और स्टाइलिश मॉड्यूलर किचन।",
    description:
      "From L-shape and U-shape layouts to island kitchens, we engineer work triangles, moisture-resistant BWP marine ply carcasses, soft-close hardware, quartz/granite counters, chimney routing, and tall pantry units designed for real Indian kitchens.",
    descriptionHi:
      "L-शेप, U-शेप या आइलैंड किचन — BWP मरीन प्लाई, सॉफ्ट-क्लोज़ हार्डवेयर, क्वार्ट्ज़/ग्रेनाइट काउंटरटॉप और स्मार्ट पेंट्री यूनिट के साथ।",
    heroImage: "/images/modular-kitchen.jpg",
    gallery: ["/images/modular-kitchen.jpg", "/images/dining-room.jpg"],
    styles: ["Handleless Modern", "Warm Wood & Ivory", "Acrylic Gloss Luxury", "Neoclassical"],
    materials: ["BWP 710 Marine Plywood carcass", "Acrylic / PU / Laminate shutters", "Quartz / Granite countertop", "Soft-close tandem baskets & channels"],
    process: ["Plumbing & electrical layout", "Work-triangle & appliance zoning", "Finish & hardware sign-off", "Factory fabrication & install"],
    timeline: "4–6 weeks",
    timelineHi: "4–6 सप्ताह",
    estimatorRoomKey: "kitchen",
    isFeatured: true,
    sortOrder: 4,
  },
  {
    slug: "bathroom",
    title: "Bathroom",
    titleHi: "बाथरूम",
    category: "Residential Rooms",
    shortDescription: "Spa-inspired bathrooms combining waterproofing discipline with stone and warm brass.",
    shortDescHi: "वॉटरप्रूफिंग, प्राकृतिक स्टोन और वॉर्म ब्रास फ़िनिश के साथ स्पा-जैसा बाथरूम।",
    description:
      "Every bathroom begins with proper slope, plumbing testing, and waterproofing. Above the surface, we pair floating vanities, backlit mirrors, glass shower partitions, and tactile anti-skid tiles for hotel-grade calm.",
    descriptionHi:
      "हर बाथरूम की शुरुआत सही ढलान, प्लंबिंग टेस्ट और वॉटरप्रूफिंग से होती है। ऊपर से फ़्लोटिंग वैनिटी, ग्लास शॉवर और बैकलिट मिरर इसे शांत स्पा जैसा बनाते हैं।",
    heroImage: "/images/bathroom-luxury.jpg",
    gallery: ["/images/bathroom-luxury.jpg", "/images/wall-ceiling.jpg"],
    styles: ["Travertine Spa", "Minimal Warm Stone", "Modern Charcoal & Brass"],
    materials: ["Waterproof HDHMR / marine vanity", "Anti-skid porcelain & travertine tiles", "Toughened glass shower partition", "Brushed brass / matte fittings"],
    process: ["Civil & waterproofing prep", "Plumbing & niche planning", "Tile & vanity installation", "Glass, fixtures & silicone sealing"],
    timeline: "3–5 weeks",
    timelineHi: "3–5 सप्ताह",
    estimatorRoomKey: "bathroom",
    isFeatured: false,
    sortOrder: 5,
  },
  {
    slug: "dining",
    title: "Dining",
    titleHi: "डाइनिंग रूम",
    category: "Residential Rooms",
    shortDescription: "Intimate, refined dining rooms designed around natural wood, crockery storage, and warm glow.",
    shortDescHi: "प्राकृतिक लकड़ी, क्रॉकरी यूनिट और वॉर्म लाइटिंग के साथ शानदार डाइनिंग स्पेस।",
    description:
      "We shape dining rooms that feel special both on quiet weeknights and festive family dinners — combining ergonomic table clearances, sculptural chandeliers, crockery consoles, and cohesive wall detailing.",
    descriptionHi:
      "हम ऐसे डाइनिंग रूम बनाते हैं जो रोज़ के खाने और त्योहारों — दोनों में ख़ास लगें।",
    heroImage: "/images/dining-room.jpg",
    gallery: ["/images/dining-room.jpg", "/images/hero-penthouse.jpg"],
    styles: ["Warm Walnut Editorial", "Open-Plan Contemporary", "Classic Brass & Ivory"],
    materials: ["Solid wood / marble-top dining tables", "Crockery console with fluted glass", "Linear pendant lighting", "Stain-resistant upholstery"],
    process: ["Table size & seating clearance check", "Crockery & serving counter layout", "Lighting focal point selection", "Installation & styling"],
    timeline: "3–4 weeks",
    timelineHi: "3–4 सप्ताह",
    estimatorRoomKey: "dining",
    isFeatured: true,
    sortOrder: 6,
  },
  {
    slug: "pooja-room",
    title: "Pooja Room",
    titleHi: "पूजा रूम",
    category: "Residential Rooms",
    shortDescription: "Serene, Vastu-considerate mandirs blending teakwood jali, marble, and gentle cove light.",
    shortDescHi: "टीकवुड जाली, मार्बल और शांत कोव लाइट के साथ वास्तु-अनुकूल पूजा रूम।",
    description:
      "Whether a dedicated sanctuary room or a compact wall alcove, we craft respectful, uncluttered mandirs with ventilated jali doors, marble platforms, brass bells or lotus motifs, and concealed storage for pooja essentials.",
    descriptionHi:
      "चाहे अलग पूजा कक्ष हो या छोटा वॉल मंदिर — मार्बल, जाली डोर और छिपे स्टोरेज के साथ पवित्र और शांत डिज़ाइन।",
    heroImage: "/images/pooja-room.jpg",
    gallery: ["/images/pooja-room.jpg"],
    styles: ["Modern Marble & Brass", "Carved Teak Traditional", "Compact Alcove Mandir"],
    materials: ["Carved / CNC teakwood jali", "Makrana / ivory composite marble", "Brushed brass inlays & diyas ledge", "Warm dimmable backlit panel"],
    process: ["Direction & placement discussion", "Dimension & storage detailing", "Carving / marble fabrication", "Gentle lighting & installation"],
    timeline: "2–4 weeks",
    timelineHi: "2–4 सप्ताह",
    estimatorRoomKey: "pooja",
    isFeatured: false,
    sortOrder: 7,
  },
  {
    slug: "study-home-office",
    title: "Study / Home Office",
    titleHi: "स्टडी / होम ऑफिस",
    category: "Residential Rooms",
    shortDescription: "Focused, clutter-free home offices with hidden wiring, smart bookshelves, and good light.",
    shortDescHi: "साफ़ वायरिंग, स्मार्ट बुकशेल्फ़ और अच्छी रोशनी के साथ शांत होम ऑफिस।",
    description:
      "We design calm workspaces tailored for long working hours, video calls, and study routines — integrating cable management, ergonomic desk depths, acoustic textures, and attractive backdrops.",
    descriptionHi:
      "लंबे कामकाज और वीडियो कॉल के लिए सुव्यवस्थित डेस्क, केबल मैनेजमेंट और आकर्षक बुकशेल्फ़ बैकड्रॉप।",
    heroImage: "/images/study-office.jpg",
    gallery: ["/images/study-office.jpg"],
    styles: ["Executive Walnut", "Minimal Daylight Study", "Compact Bedroom Nook"],
    materials: ["Veneer / laminate desking", "Concealed raceways & power grommets", "Open-and-closed shelving", "Warm task + ambient lights"],
    process: ["Workflow & equipment checklist", "Desk & backdrop elevation", "Electrical & data routing", "Carpentry & lighting fit-out"],
    timeline: "2–4 weeks",
    timelineHi: "2–4 सप्ताह",
    estimatorRoomKey: "study",
    isFeatured: false,
    sortOrder: 8,
  },
  {
    slug: "wardrobes",
    title: "Wardrobes",
    titleHi: "वॉर्डरोब",
    category: "Storage & Millwork",
    shortDescription: "Floor-to-ceiling hinged, sliding, and walk-in wardrobes maximised for every inch.",
    shortDescHi: "हर इंच का सही उपयोग करने वाले हिंग्ड, स्लाइडिंग और वॉक-इन वॉर्डरोब।",
    description:
      "Custom internal layouts planned around your exact sarees, suits, luggage, and accessories — finished in matte laminates, fluted glass, veneer, or PU with smooth soft-close hardware and interior LED strips.",
    descriptionHi:
      "साड़ी, सूट, लगेज और एक्सेसरीज़ के लिए कस्टम अंदरूनी लेआउट, सॉफ्ट-क्लोज़ हार्डवेयर और अंदरूनी LED लाइटिंग के साथ।",
    heroImage: "/images/wardrobe-dressing.jpg",
    gallery: ["/images/wardrobe-dressing.jpg", "/images/master-bedroom.jpg"],
    styles: ["Sliding Smoked Glass", "Flush Matte Laminate", "Walk-In Luxury Dressing", "Loft-Integrated Classic"],
    materials: ["BWR Ply / HDHMR body", "Fluted tinted glass + slim metal profile", "PU / Acrylic / Laminate shutters", "Soft-close hinges & drawer organisers"],
    process: ["User storage audit", "Internal compartment drawing", "Shutter finish selection", "Factory build & precision alignment"],
    timeline: "3–4 weeks",
    timelineHi: "3–4 सप्ताह",
    estimatorRoomKey: "wardrobe",
    isFeatured: false,
    sortOrder: 9,
  },
  {
    slug: "false-ceiling",
    title: "False Ceiling",
    titleHi: "फ़ॉल्स सीलिंग",
    category: "Finishes & Systems",
    shortDescription: "Clean gypsum and wooden ceilings with concealed cove glow and crisp shadow grooves.",
    shortDescHi: "कन्सील्ड कोव लाइटिंग और साफ़-सुथरे डिज़ाइन वाली जिप्सम और वुडन फ़ॉल्स सीलिंग।",
    description:
      "A thoughtfully proportioned false ceiling hides wiring and AC ducts, improves acoustics, and introduces warm indirect lighting without cluttering the room height.",
    descriptionHi:
      "अच्छे अनुपात वाली फ़ॉल्स सीलिंग वायरिंग छिपाती है और बिना ऊँचाई घटाए वॉर्म इनडायरेक्ट लाइटिंग देती है।",
    heroImage: "/images/wall-ceiling.jpg",
    gallery: ["/images/wall-ceiling.jpg", "/images/hero-penthouse.jpg"],
    styles: ["Minimal Perimeter Cove", "Wooden Slat Feature", "Layered Dining Ceiling", "Shadow-Gap Flush"],
    materials: ["Saint-Gobain / equivalent gypsum board", "GI framing channels", "Moisture-resistant calcium silicate (wet areas)", "Wooden rafters / acoustic louvers"],
    process: ["Ceiling height & beam survey", "Lighting & AC cutout mapping", "GI framing & boarding", "Putty finish & paint"],
    timeline: "1–3 weeks",
    timelineHi: "1–3 सप्ताह",
    estimatorRoomKey: "ceiling",
    isFeatured: false,
    sortOrder: 10,
  },
  {
    slug: "wall-design",
    title: "Wall Design",
    titleHi: "वॉल डिज़ाइन",
    category: "Finishes & Systems",
    shortDescription: "Paint, limewash textures, wallpapers, fluted panelling, and architectural mouldings.",
    shortDescHi: "पेंट, टेक्सचर, वॉलपेपर, फ़्लूटेड पैनलिंग और स्टाइलिश वॉल मोल्डिंग।",
    description:
      "Elevate plain walls with calm architectural depth — using washable emulsions, subtle limewash plaster, curated wallpapers, timber slats, or classic wall trims tailored to natural light.",
    descriptionHi:
      "साधारण दीवारों को वॉशेबल पेंट, लाइमवॉश टेक्सचर, वॉलपेपर या वुडन स्लैट्स से खास बनाएँ।",
    heroImage: "/images/wall-ceiling.jpg",
    gallery: ["/images/wall-ceiling.jpg", "/images/hero-living.jpg"],
    styles: ["Limewash Texture", "Fluted Wood Panelling", "Classic Moulding Trim", "Botanical / Woven Wallpaper"],
    materials: ["Premium low-VOC interior emulsions", "WPC / MDF / veneer fluted louvers", "Imported non-woven wallpapers", "Mineral limewash finishes"],
    process: ["Dampness & surface inspection", "Swatch testing under room light", "Prep, putty & sanding", "Final application & inspection"],
    timeline: "1–2 weeks",
    timelineHi: "1–2 सप्ताह",
    estimatorRoomKey: "walls",
    isFeatured: false,
    sortOrder: 11,
  },
  {
    slug: "flooring",
    title: "Flooring",
    titleHi: "फ़्लोरिंग",
    category: "Finishes & Systems",
    shortDescription: "Large-format vitrified tiles, Italian/Indian marble, and warm engineered wooden floors.",
    shortDescHi: "विट्रिफ़ाइड टाइल्स, मार्बल और वॉर्म वुडन फ़्लोरिंग की टिकाऊ और सुंदर कारीगरी।",
    description:
      "We coordinate substrate levelling, pattern alignment, spacer grouting, and protective covering during ongoing site work so your floors look seamless on handover day.",
    descriptionHi:
      "सही लेवलिंग, पैटर्न अलाइनमेंट और हैंडओवर तक सुरक्षा के साथ बेदाग फ़्लोरिंग।",
    heroImage: "/images/hero-penthouse.jpg",
    gallery: ["/images/hero-penthouse.jpg", "/images/bathroom-luxury.jpg"],
    styles: ["Warm Travertine Tile", "Oak Herringbone Wood", "Italian / Makrana Marble", "Matte Seamless Terrazzo"],
    materials: ["Large-format GVT / porcelain tiles", "Natural stone & marble slabs", "Engineered wood / SPC click planks", "Epoxy stain-resistant grouts"],
    process: ["Level & moisture check", "Dry-lay pattern preview", "Adhesive laying & grouting", "Protective floor guard until handover"],
    timeline: "2–4 weeks",
    timelineHi: "2–4 सप्ताह",
    estimatorRoomKey: "flooring",
    isFeatured: false,
    sortOrder: 12,
  },
  {
    slug: "lighting",
    title: "Lighting",
    titleHi: "लाइटिंग",
    category: "Finishes & Systems",
    shortDescription: "Layered warm ambient, task, and accent lighting plans that bring every room alive.",
    shortDescHi: "वॉर्म एम्बिएंट, टास्क और एक्सेंट लाइटिंग जो हर कमरे में जान डाल दे।",
    description:
      "Great lighting transforms even simple materials. We map kelvin temperatures (2700K–4000K), glare-free downlights, linear profiles, chandeliers, and bedside dimmers to suit mood and time of day.",
    descriptionHi:
      "सही लाइटिंग साधारण सामग्री को भी भव्य बनाती है। हम हर कमरे के हिसाब से कोव, डाउनलाइट, पेंडेंट और डिमर प्लान करते हैं।",
    heroImage: "/images/dining-room.jpg",
    gallery: ["/images/dining-room.jpg", "/images/wall-ceiling.jpg"],
    styles: ["Warm Architectural", "Soft Cove & Profile", "Statement Brass Fixtures"],
    materials: ["CRI 90+ warm LED spotlights", "Recessed aluminum profile strips", "Decorative pendants & wall sconces", "Smart dimming drivers"],
    process: ["Lux & mood planning", "Ceiling & wall point map", "Fixture & temperature curation", "Aiming & night-mode testing"],
    timeline: "1–2 weeks",
    timelineHi: "1–2 सप्ताह",
    estimatorRoomKey: "lighting",
    isFeatured: false,
    sortOrder: 13,
  },
  {
    slug: "electrical",
    title: "Electrical",
    titleHi: "इलेक्ट्रिकल",
    category: "Finishes & Systems",
    shortDescription: "Safe, well-organised concealed wiring, modular switches, and future-ready outlets.",
    shortDescHi: "सुरक्षित कन्सील्ड वायरिंग, मॉड्यूलर स्विच और भविष्य के लिए तैयार पावर पॉइंट्स।",
    description:
      "We plan practical switchboard heights, two-way bedroom controls, kitchen appliance loads, inverter/UPS lines, TV conduits, and Wi-Fi mesh points cleanly before finishing work starts.",
    descriptionHi:
      "सही ऊँचाई पर स्विचबोर्ड, टू-वे बेडरूम स्विच, किचन लोड और Wi-Fi/TV के लिए सुरक्षित और साफ़ वायरिंग।",
    heroImage: "/images/hero-living.jpg",
    gallery: ["/images/hero-living.jpg", "/images/wall-ceiling.jpg"],
    styles: ["Hidden Minimal Switch Plates", "Brushed Brass / Matte Plates", "Smart-Ready Wiring"],
    materials: ["FRLS copper wiring", "ISI-marked MCBs & RCCBs", "Premium modular switch plates", "Concealed PVC conduits & boxes"],
    process: ["Load & appliance audit", "Wall chasing & conduit laying", "Pulling wires & testing", "Modular plate fit-off & labelling"],
    timeline: "1–3 weeks",
    timelineHi: "1–3 सप्ताह",
    estimatorRoomKey: "electrical",
    isFeatured: false,
    sortOrder: 14,
  },
  {
    slug: "furniture",
    title: "Furniture",
    titleHi: "फ़र्निचर",
    category: "Furnishing & Decor",
    shortDescription: "Custom sofas, beds, dining tables, and consoles built to exact room proportions.",
    shortDescHi: "आपके कमरे के सही नाप के अनुसार बने कस्टम सोफ़े, बेड, डाइनिंग और कंसोल।",
    description:
      "No awkward gaps or mismatched wood tones. We design and fabricate loose and built-in furniture in coordinated timbers, high-resilience foams, and easy-care luxury fabrics.",
    descriptionHi:
      "कमरे के नाप के बिल्कुल अनुकूल, एक जैसे वुड टोन और टिकाऊ फ़ैब्रिक से बने कस्टम फ़र्निचर।",
    heroImage: "/images/hero-living.jpg",
    gallery: ["/images/hero-living.jpg", "/images/dining-room.jpg"],
    styles: ["Curved Contemporary", "Solid Walnut Craft", "Minimal Upholstered"],
    materials: ["Seasoned teak / ash / engineered wood", "High-density feather-wrapped foam", "Performance bouclé, linen & leatherette", "Stone / travertine table tops"],
    process: ["Dimension & ergonomics check", "Wood & fabric swatch approval", "Workshop fabrication & polish", "White-glove delivery & placement"],
    timeline: "3–6 weeks",
    timelineHi: "3–6 सप्ताह",
    estimatorRoomKey: "furniture",
    isFeatured: false,
    sortOrder: 15,
  },
  {
    slug: "curtains-soft-furnishing",
    title: "Curtains & Soft Furnishing",
    titleHi: "पर्दे और सॉफ्ट फ़र्निशिंग",
    category: "Furnishing & Decor",
    shortDescription: "Tailored sheer & blackout curtains, cushions, blinds, rugs, and finishing textiles.",
    shortDescHi: "फ़ाइन शियर और ब्लैकआउट पर्दे, कुशन, ब्लाइंड्स और रग्स की पूरी स्टाइलिंग।",
    description:
      "Textiles bring warmth, privacy, and acoustic softness to any room. We measure, stitch, steam, and install double-layer drapery, Roman blinds, bespoke cushions, and rugs for a finished magazine look.",
    descriptionHi:
      "पर्दे, ब्लाइंड्स, कुशन और रग्स हर कमरे को गर्माहट और निजता देते हैं। नाप से लेकर इंस्टॉलेशन तक पूरी सुविधा।",
    heroImage: "/images/master-bedroom.jpg",
    gallery: ["/images/master-bedroom.jpg", "/images/wardrobe-dressing.jpg"],
    styles: ["Ripple-Fold Sheer + Linen", "Classic Pinch Pleat", "Roman & Roller Blinds"],
    materials: ["Textured linen & cotton sheers", "Triple-weave blackout linings", "Concealed ceiling tracks / motorized rails", "Hand-tufted wool & jute rugs"],
    process: ["Window measurement", "Fabric sampling in natural light", "Custom tailoring", "Track mounting, hanging & steaming"],
    timeline: "2–3 weeks",
    timelineHi: "2–3 सप्ताह",
    estimatorRoomKey: "soft_furnishing",
    isFeatured: false,
    sortOrder: 16,
  },
  {
    slug: "office-interiors",
    title: "Office Interiors",
    titleHi: "ऑफिस इंटीरियर",
    category: "Commercial",
    shortDescription: "Calm, brand-aligned offices built for focus, client confidence, and smooth workflows.",
    shortDescHi: "बेहतर कार्यक्षमता और शानदार क्लाइंट इम्प्रेशन के लिए आधुनिक ऑफिस इंटीरियर।",
    description:
      "From founder cabins and conference rooms to collaborative workstations and receptions, we execute commercial offices with disciplined scheduling, clean acoustics, and reliable wiring.",
    descriptionHi:
      "रिसेप्शन, केबिन, कॉन्फ़्रेंस रूम और वर्कस्टेशन तक — समयबद्ध और व्यवस्थित ऑफिस इंटीरियर।",
    heroImage: "/images/hero-penthouse.jpg",
    gallery: ["/images/hero-penthouse.jpg", "/images/dining-room.jpg"],
    styles: ["Warm Executive", "Minimal Studio", "Brand-Forward Workspace"],
    materials: ["Acoustic glass partitions & ceiling baffles", "Durable commercial laminates", "Structured data & floor-box wiring", "Ergonomic workstations"],
    process: ["Seat count & workflow study", "Zoning & brand palette", "MEP & compliance drawings", "Fast-track turnkey fit-out"],
    timeline: "5–10 weeks",
    timelineHi: "5–10 सप्ताह",
    estimatorRoomKey: "office",
    isFeatured: false,
    sortOrder: 17,
  },
  {
    slug: "shop-showroom",
    title: "Shop / Showroom",
    titleHi: "शॉप / शोरूम",
    category: "Commercial",
    shortDescription: "Inviting retail showrooms engineered to highlight merchandise and guide customer flow.",
    shortDescHi: "ग्राहकों को आकर्षित करने और प्रोडक्ट्स को उभारने वाले शानदार शोरूम।",
    description:
      "We combine striking storefront appeal, product-focused CRI 90+ lighting, custom display joinery, comfortable trial/waiting areas, and durable high-traffic flooring.",
    descriptionHi:
      "आकर्षक फ़्रंट, शानदार डिस्प्ले लाइटिंग, कस्टम रैक्स और टिकाऊ फ़्लोरिंग के साथ शोरूम डिज़ाइन।",
    heroImage: "/images/hero-penthouse.jpg",
    gallery: ["/images/hero-penthouse.jpg", "/images/wall-ceiling.jpg"],
    styles: ["Boutique Warm Luxury", "Gallery Minimal Retail", "High-Traffic Contemporary"],
    materials: ["High-pressure display joinery", "Track spotlight systems", "Terrazzo / high-grade vitrified tiles", "Brass & backlit signage accents"],
    process: ["Merchandising flow mapping", "Facade & counter design", "Lighting & display build", "Fast installation for launch"],
    timeline: "4–8 weeks",
    timelineHi: "4–8 सप्ताह",
    estimatorRoomKey: "showroom",
    isFeatured: false,
    sortOrder: 18,
  },
  {
    slug: "full-home-turnkey",
    title: "Full Home Turnkey",
    titleHi: "पूर्ण होम टर्नकी",
    category: "Turnkey Packages",
    shortDescription: "One team, one timeline, one roof — from bare shell to move-in ready furnished home.",
    shortDescHi: "एक टीम, एक समयसीमा, एक छत — खाली घर से पूरी तरह सजे हुए तैयार घर तक।",
    description:
      "Leave the stress of chasing carpenters, electricians, painters, and vendors behind. Under our turnkey contract, KD Interior manages 2D/3D design, material procurement, site supervision, execution, furniture, curtains, and final cleaning until key handover.",
    descriptionHi:
      "कारपेंटर, इलेक्ट्रीशियन और पेंटर के पीछे भागने की चिंता छोड़ दें। डिज़ाइन से लेकर पूरी फ़र्निशिंग और सफ़ाई तक सब कुछ हमारी जिम्मेदारी।",
    heroImage: "/images/hero-penthouse.jpg",
    gallery: ["/images/hero-penthouse.jpg", "/images/hero-living.jpg", "/images/modular-kitchen.jpg", "/images/master-bedroom.jpg"],
    styles: ["Cohesive Warm Luxury", "Modern Contemporary", "Traditional Refined", "Minimal Calm"],
    materials: ["Complete BOQ across Basic / Premium / Luxury", "Single consolidated quotation", "Transparent milestone schedule", "Site progress photo updates"],
    process: ["Site visit & brief", "Concept & 3D approval", "Detailed BOQ & milestone contract", "Design-to-finish execution", "Deep clean & key handover"],
    timeline: "10–18 weeks (depends on size)",
    timelineHi: "10–18 सप्ताह (क्षेत्रफल अनुसार)",
    estimatorRoomKey: "living",
    isFeatured: true,
    sortOrder: 19,
  },
];

// ALL RATES MARKED `isSample: true` — placeholder illustrative values hidden from public
// until the owner reviews & edits them in /admin/rates and enables `showPublicPrices`.
const RATE_ITEMS_SEED = [
  // Living Room
  { roomKey: "living", roomLabel: "Living Room", code: "LIV_TV_UNIT", name: "TV & Media Wall Unit", nameHi: "टीवी यूनिट", unit: "sqft", defaultQty: 40, minQty: 15, maxQty: 200, basicRate: 1200, premiumRate: 1750, luxuryRate: 2600, isOptional: false, savingsTip: "Keep the TV panel sleek without extra side tall towers to save cost.", sortOrder: 1 },
  { roomKey: "living", roomLabel: "Living Room", code: "LIV_WALL_PANEL", name: "Decorative Wall Panelling / Fluted Louvers", nameHi: "डेकोरेटिव वॉल पैनलिंग", unit: "sqft", defaultQty: 60, minQty: 20, maxQty: 300, basicRate: 320, premiumRate: 550, luxuryRate: 950, isOptional: true, savingsTip: "Use textured limewash paint instead of full fluted panelling.", sortOrder: 2 },
  { roomKey: "living", roomLabel: "Living Room", code: "LIV_CEILING", name: "False Ceiling with Cove Groove", nameHi: "फ़ॉल्स सीलिंग", unit: "sqft", defaultQty: 220, minQty: 80, maxQty: 800, basicRate: 95, premiumRate: 135, luxuryRate: 210, isOptional: true, savingsTip: "Limit false ceiling to the perimeter border instead of the full slab.", sortOrder: 3 },
  { roomKey: "living", roomLabel: "Living Room", code: "LIV_SOFA", name: "Custom 3+2 Sofa Seating Set", nameHi: "कस्टम सोफ़ा सेट", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 4, basicRate: 52000, premiumRate: 85000, luxuryRate: 145000, isOptional: true, savingsTip: "Choose performance suede/linen fabric instead of bouclé or top-grain leather.", sortOrder: 4 },
  { roomKey: "living", roomLabel: "Living Room", code: "LIV_SHOE", name: "Foyer Console / Shoe Cabinet", nameHi: "शू कैबिनेट / कंसोल", unit: "sqft", defaultQty: 24, minQty: 8, maxQty: 80, basicRate: 1150, premiumRate: 1650, luxuryRate: 2400, isOptional: true, savingsTip: "Opt for a slim floating shoe bench to reduce carpentry area.", sortOrder: 5 },

  // Modular Kitchen
  { roomKey: "kitchen", roomLabel: "Modular Kitchen", code: "KIT_BASE", name: "Base Cabinets (BWP Marine Ply)", nameHi: "बेस कैबिनेट", unit: "sqft", defaultQty: 42, minQty: 15, maxQty: 150, basicRate: 1650, premiumRate: 2250, luxuryRate: 3200, isOptional: false, savingsTip: "Matte laminate shutters cost significantly less than acrylic or PU.", sortOrder: 10 },
  { roomKey: "kitchen", roomLabel: "Modular Kitchen", code: "KIT_WALL", name: "Overhead Wall Cabinets", nameHi: "वॉल कैबिनेट", unit: "sqft", defaultQty: 32, minQty: 10, maxQty: 120, basicRate: 1450, premiumRate: 1950, luxuryRate: 2800, isOptional: false, savingsTip: "Replace one run of upper cabinets with open shelves.", sortOrder: 11 },
  { roomKey: "kitchen", roomLabel: "Modular Kitchen", code: "KIT_COUNTER", name: "Countertop (Granite / Quartz)", nameHi: "काउंटरटॉप", unit: "rft", defaultQty: 14, minQty: 6, maxQty: 40, basicRate: 1400, premiumRate: 2600, luxuryRate: 4200, isOptional: false, savingsTip: "Indian dark granite is durable and much more economical than imported quartz.", sortOrder: 12 },
  { roomKey: "kitchen", roomLabel: "Modular Kitchen", code: "KIT_TALL", name: "Tall Pantry Unit", nameHi: "टॉल पेंट्री यूनिट", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 3, basicRate: 28000, premiumRate: 42000, luxuryRate: 68000, isOptional: true, savingsTip: "Use deep drawer organizers instead of a full metal pantry pull-out.", sortOrder: 13 },
  { roomKey: "kitchen", roomLabel: "Modular Kitchen", code: "KIT_CHIMNEY_PREP", name: "Chimney Housing, Loft & Backsplash Prep", nameHi: "चिमनी स्पेस और लॉफ्ट", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 2, basicRate: 18000, premiumRate: 28000, luxuryRate: 42000, isOptional: false, savingsTip: "", sortOrder: 14 },

  // Bedroom
  { roomKey: "bedroom", roomLabel: "Bedroom", code: "BED_WARDROBE", name: "Full-Height Wardrobe", nameHi: "वॉर्डरोब", unit: "sqft", defaultQty: 70, minQty: 24, maxQty: 200, basicRate: 1450, premiumRate: 1950, luxuryRate: 2950, isOptional: false, savingsTip: "Hinged laminate wardrobes cost less than aluminium-framed fluted glass sliding ones.", sortOrder: 20 },
  { roomKey: "bedroom", roomLabel: "Bedroom", code: "BED_UNIT", name: "King/Queen Bed with Storage & Headboard", nameHi: "बेड और हेडबोर्ड", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 4, basicRate: 36000, premiumRate: 58000, luxuryRate: 98000, isOptional: false, savingsTip: "Use a fabric headboard panel mounted to the wall instead of full fluted timber cladding.", sortOrder: 21 },
  { roomKey: "bedroom", roomLabel: "Bedroom", code: "BED_DRESSER", name: "Dressing Table & Mirror Unit", nameHi: "ड्रेसिंग टेबल", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 3, basicRate: 14000, premiumRate: 22000, luxuryRate: 36000, isOptional: true, savingsTip: "Integrate a slim mirror inside or beside the wardrobe.", sortOrder: 22 },
  { roomKey: "bedroom", roomLabel: "Bedroom", code: "BED_CEILING", name: "Bedroom False Ceiling", nameHi: "बेडरूम फ़ॉल्स सीलिंग", unit: "sqft", defaultQty: 150, minQty: 60, maxQty: 500, basicRate: 90, premiumRate: 130, luxuryRate: 195, isOptional: true, savingsTip: "Use clean wall sconces and surface spotlights instead of a full false ceiling.", sortOrder: 23 },

  // Kids Room
  { roomKey: "kids", roomLabel: "Kids Room", code: "KID_BED", name: "Single / Bunk Bed with Storage", nameHi: "किड्स बेड", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 3, basicRate: 32000, premiumRate: 52000, luxuryRate: 84000, isOptional: false, savingsTip: "", sortOrder: 30 },
  { roomKey: "kids", roomLabel: "Kids Room", code: "KID_STUDY", name: "Study Desk & Bookshelf Unit", nameHi: "स्टडी डेस्क और बुकशेल्फ़", unit: "rft", defaultQty: 6, minQty: 3, maxQty: 16, basicRate: 2800, premiumRate: 3900, luxuryRate: 5600, isOptional: false, savingsTip: "", sortOrder: 31 },
  { roomKey: "kids", roomLabel: "Kids Room", code: "KID_WARDROBE", name: "Kids Wardrobe", nameHi: "किड्स वॉर्डरोब", unit: "sqft", defaultQty: 48, minQty: 20, maxQty: 120, basicRate: 1400, premiumRate: 1850, luxuryRate: 2700, isOptional: false, savingsTip: "", sortOrder: 32 },

  // Dining
  { roomKey: "dining", roomLabel: "Dining", code: "DIN_CROCKERY", name: "Crockery / Bar Console Unit", nameHi: "क्रॉकरी यूनिट", unit: "sqft", defaultQty: 32, minQty: 10, maxQty: 100, basicRate: 1350, premiumRate: 1900, luxuryRate: 2850, isOptional: true, savingsTip: "Keep the lower sideboard only without upper glass wall cabinets.", sortOrder: 40 },
  { roomKey: "dining", roomLabel: "Dining", code: "DIN_TABLE", name: "6-Seater Dining Table & Chairs", nameHi: "डाइनिंग टेबल सेट", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 2, basicRate: 48000, premiumRate: 78000, luxuryRate: 135000, isOptional: true, savingsTip: "Choose solid wood top instead of Italian marble.", sortOrder: 41 },

  // Bathroom
  { roomKey: "bathroom", roomLabel: "Bathroom", code: "BATH_VANITY", name: "Floating Vanity & Backlit Mirror", nameHi: "वैनिटी और मिरर", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 5, basicRate: 18000, premiumRate: 29000, luxuryRate: 48000, isOptional: false, savingsTip: "", sortOrder: 50 },
  { roomKey: "bathroom", roomLabel: "Bathroom", code: "BATH_GLASS", name: "Toughened Glass Shower Partition", nameHi: "ग्लास शॉवर पार्टिशन", unit: "sqft", defaultQty: 28, minQty: 14, maxQty: 80, basicRate: 520, premiumRate: 720, luxuryRate: 1050, isOptional: true, savingsTip: "Use a sleek shower curtain rod temporarily and upgrade to glass later.", sortOrder: 51 },
  { roomKey: "bathroom", roomLabel: "Bathroom", code: "BATH_TILE", name: "Tile Supply & Installation Allowance", nameHi: "टाइल्स और फ़िटिंग", unit: "sqft", defaultQty: 180, minQty: 60, maxQty: 600, basicRate: 135, premiumRate: 210, luxuryRate: 360, isOptional: false, savingsTip: "", sortOrder: 52 },

  // Pooja Room
  { roomKey: "pooja", roomLabel: "Pooja Room", code: "POOJA_MANDIR", name: "Custom Mandir Unit with Jali & Drawers", nameHi: "कस्टम मंदिर यूनिट", unit: "piece", defaultQty: 1, minQty: 1, maxQty: 2, basicRate: 26000, premiumRate: 48000, luxuryRate: 88000, isOptional: false, savingsTip: "Choose CNC MDF jali finish instead of carved solid teak.", sortOrder: 60 },

  // Study / Home Office
  { roomKey: "study", roomLabel: "Study / Home Office", code: "STU_DESK", name: "Executive Desk & Overhead Shelving", nameHi: "वर्क डेस्क और शेल्फ़", unit: "rft", defaultQty: 7, minQty: 3, maxQty: 20, basicRate: 2600, premiumRate: 3800, luxuryRate: 5800, isOptional: false, savingsTip: "", sortOrder: 70 },

  // Wardrobes (standalone)
  { roomKey: "wardrobe", roomLabel: "Wardrobes", code: "WRD_STANDALONE", name: "Custom Wardrobe / Walk-In Storage", nameHi: "कस्टम वॉर्डरोब", unit: "sqft", defaultQty: 80, minQty: 20, maxQty: 300, basicRate: 1450, premiumRate: 1950, luxuryRate: 3000, isOptional: false, savingsTip: "", sortOrder: 80 },

  // Finishes & Systems
  { roomKey: "ceiling", roomLabel: "False Ceiling", code: "CLG_FULL", name: "Gypsum False Ceiling (All Areas)", nameHi: "फ़ॉल्स सीलिंग", unit: "sqft", defaultQty: 600, minQty: 100, maxQty: 5000, basicRate: 92, premiumRate: 132, luxuryRate: 205, isOptional: true, savingsTip: "Restrict false ceiling to main living, dining, and master bedroom.", sortOrder: 90 },
  { roomKey: "walls", roomLabel: "Wall Design & Paint", code: "WAL_PAINT", name: "Putty, Primer & Interior Paint", nameHi: "पेंट और पुट्टी", unit: "sqft", defaultQty: 1800, minQty: 200, maxQty: 12000, basicRate: 28, premiumRate: 42, luxuryRate: 68, isOptional: false, savingsTip: "Stick to clean matte emulsion instead of specialty limewash across all walls.", sortOrder: 91 },
  { roomKey: "flooring", roomLabel: "Flooring", code: "FLR_WORK", name: "Tile / Wood Flooring Allowance", nameHi: "फ़्लोरिंग कार्य", unit: "sqft", defaultQty: 900, minQty: 100, maxQty: 6000, basicRate: 110, premiumRate: 185, luxuryRate: 340, isOptional: false, savingsTip: "", sortOrder: 92 },
  { roomKey: "lighting", roomLabel: "Lighting", code: "LGT_FIXTURES", name: "LED Downlights, Profiles & Decorative Fixtures", nameHi: "लाइटिंग फ़िक्स्चर", unit: "piece", defaultQty: 24, minQty: 6, maxQty: 200, basicRate: 850, premiumRate: 1450, luxuryRate: 2650, isOptional: false, savingsTip: "Defer statement chandeliers while keeping architectural base lights.", sortOrder: 93 },
  { roomKey: "electrical", roomLabel: "Electrical", code: "ELC_POINTS", name: "Concealed Wiring & Modular Switch Points", nameHi: "इलेक्ट्रिकल पॉइंट्स", unit: "piece", defaultQty: 30, minQty: 5, maxQty: 250, basicRate: 950, premiumRate: 1350, luxuryRate: 1950, isOptional: false, savingsTip: "", sortOrder: 94 },
  { roomKey: "furniture", roomLabel: "Loose Furniture", code: "FRN_PACKAGE", name: "Custom Accent Chair / Side Table Piece", nameHi: "कस्टम फ़र्निचर पीस", unit: "piece", defaultQty: 2, minQty: 1, maxQty: 20, basicRate: 14000, premiumRate: 24000, luxuryRate: 42000, isOptional: true, savingsTip: "Add accent chairs and side tables gradually after move-in.", sortOrder: 95 },
  { roomKey: "soft_furnishing", roomLabel: "Curtains & Soft Furnishing", code: "SFT_CURTAINS", name: "Double-Layer Curtains & Tracks (per window)", nameHi: "पर्दे और ट्रैक", unit: "piece", defaultQty: 4, minQty: 1, maxQty: 25, basicRate: 8500, premiumRate: 14500, luxuryRate: 24000, isOptional: true, savingsTip: "Start with main living and bedroom curtains first.", sortOrder: 96 },

  // Commercial
  { roomKey: "office", roomLabel: "Office Interiors", code: "OFF_TURNKEY", name: "Office Interior Fit-Out Allowance", nameHi: "ऑफिस इंटीरियर", unit: "sqft", defaultQty: 600, minQty: 150, maxQty: 10000, basicRate: 1150, premiumRate: 1650, luxuryRate: 2450, isOptional: false, savingsTip: "", sortOrder: 100 },
  { roomKey: "showroom", roomLabel: "Shop / Showroom", code: "SHP_TURNKEY", name: "Showroom Display & Fit-Out Allowance", nameHi: "शोरूम फ़िट-आउट", unit: "sqft", defaultQty: 500, minQty: 150, maxQty: 10000, basicRate: 1250, premiumRate: 1850, luxuryRate: 2800, isOptional: false, savingsTip: "", sortOrder: 101 },
];

const GALLERY_SEED = [
  { title: "Warm Ivory Double-Height Lounge", titleHi: "वॉर्म आइवरी लिविंग लाउंज", room: "Living Room", style: "Contemporary", budgetTier: "Luxury", imageUrl: "/images/hero-living.jpg", altText: "Warm luxury living room with walnut slats, cream sofa, and travertine coffee table", isFeatured: true, sortOrder: 1 },
  { title: "Walnut & Marble Island Kitchen", titleHi: "वॉलनट और मार्बल किचन", room: "Modular Kitchen", style: "Modern", budgetTier: "Luxury", imageUrl: "/images/modular-kitchen.jpg", altText: "Matte ivory and walnut modular kitchen with Calacatta marble island", isFeatured: true, sortOrder: 2 },
  { title: "Fluted Timber Master Sanctuary", titleHi: "फ़्लूटेड टिम्बर मास्टर बेडरूम", room: "Bedroom", style: "Contemporary", budgetTier: "Premium", imageUrl: "/images/master-bedroom.jpg", altText: "Serene master bedroom with fluted walnut headboard and soft linen bedding", isFeatured: true, sortOrder: 3 },
  { title: "Travertine & Brass Spa Bath", titleHi: "ट्रैवर्टाइन और ब्रास बाथरूम", room: "Bathroom", style: "Minimal", budgetTier: "Luxury", imageUrl: "/images/bathroom-luxury.jpg", altText: "Spa bathroom with beige travertine walls and backlit arched mirror", isFeatured: false, sortOrder: 4 },
  { title: "Sculpted Walnut Dining Salon", titleHi: "वॉलनट डाइनिंग रूम", room: "Dining", style: "Contemporary", budgetTier: "Premium", imageUrl: "/images/dining-room.jpg", altText: "Solid walnut dining table with cream and sage chairs and brass chandelier", isFeatured: true, sortOrder: 5 },
  { title: "Teak Jali & Marble Mandir Alcove", titleHi: "टीक जाली और मार्बल मंदिर", room: "Pooja Room", style: "Traditional", budgetTier: "Premium", imageUrl: "/images/pooja-room.jpg", altText: "Peaceful Indian pooja room with carved marble backdrop and backlit lotus accent", isFeatured: true, sortOrder: 6 },
  { title: "Smoked Glass Walk-In Dressing", titleHi: "स्मोक्ड ग्लास वॉर्डरोब", room: "Wardrobes", style: "Modern", budgetTier: "Luxury", imageUrl: "/images/wardrobe-dressing.jpg", altText: "Walk-in wardrobe with fluted smoked-glass sliding shutters framed in brass", isFeatured: false, sortOrder: 7 },
  { title: "Calm Sage Kids Room & Study", titleHi: "सेज ग्रीन किड्स रूम", room: "Kids Room", style: "Minimal", budgetTier: "Basic", imageUrl: "/images/kids-room.jpg", altText: "Warm ivory and soft sage kids bedroom with oak bunk bed and study desk", isFeatured: false, sortOrder: 8 },
  { title: "Architectural Cove Ceiling Wall", titleHi: "कोव सीलिंग और वॉल पैनलिंग", room: "Wall Design", style: "Modern", budgetTier: "Premium", imageUrl: "/images/wall-ceiling.jpg", altText: "Ivory plaster false ceiling with indirect LED cove light and walnut panelling", isFeatured: false, sortOrder: 9 },
  { title: "Open-Plan Warm Villa Living", titleHi: "ओपन-प्लान विला इंटीरियर", room: "Full Home Turnkey", style: "Contemporary", budgetTier: "Luxury", imageUrl: "/images/hero-penthouse.jpg", altText: "Open-plan warm luxury villa connecting living lounge and dining space", isFeatured: true, sortOrder: 10 },
  { title: "Walnut & Cream Hosting Lounge", titleHi: "होस्टिंग लाउंज", room: "Living Room", style: "Modern", budgetTier: "Premium", imageUrl: "/images/hero-living.jpg", altText: "Warm contemporary lounge with brass chandelier and sheer linen curtains", isFeatured: false, sortOrder: 11 },
  { title: "Marble Vanity & Warm Lighting", titleHi: "मार्बल वैनिटी", room: "Bathroom", style: "Contemporary", budgetTier: "Premium", imageUrl: "/images/bathroom-luxury.jpg", altText: "Warm backlit mirror above fluted walnut bathroom vanity", isFeatured: false, sortOrder: 12 },
];

const PROJECTS_SEED = [
  {
    slug: "warm-luxury-3bhk-concept",
    title: "Warm Luxury 3BHK Residence (Sample Concept)",
    titleHi: "वॉर्म लग्ज़री 3BHK कॉन्सेप्ट (सैंपल)",
    summary: "An editorial sample concept showcasing how a cohesive ivory, walnut, and brushed brass palette transforms a full family home.",
    description:
      "This is a clearly labelled sample design concept illustrating KD Interior's warm luxury approach — from concept through a calm, move-in ready 3BHK residence. Replace this with real photographed client handovers anytime from Admin → Projects.",
    location: "Sample Concept — Not a client address",
    propertyType: "3BHK Flat (Sample)",
    scope: "Full Home Turnkey — Living, Dining, Modular Kitchen, 3 Bedrooms, False Ceiling, Lighting & Drapery",
    areaSqft: 1650,
    duration: "Typical estimate: 12–16 weeks",
    style: "Warm Contemporary",
    heroImage: "/images/hero-penthouse.jpg",
    beforeImage: "/images/wall-ceiling.jpg",
    afterImage: "/images/hero-living.jpg",
    gallery: ["/images/hero-penthouse.jpg", "/images/hero-living.jpg", "/images/modular-kitchen.jpg", "/images/master-bedroom.jpg"],
    isSample: true,
    isFeatured: true,
    sortOrder: 1,
  },
  {
    slug: "walnut-kitchen-dining-concept",
    title: "Open Kitchen & Dining Suite (Sample Concept)",
    titleHi: "ओपन किचन और डाइनिंग (सैंपल)",
    summary: "Balanced culinary ergonomics and graceful hosting space unified with BWP walnut cabinetry and Calacatta quartz tones.",
    description:
      "Sample showcase demonstrating how an open-plan kitchen and dining zone can feel bright, clutter-free, and warm under one unified material palette. Editable and replaceable in Admin → Projects.",
    location: "Sample Concept — Not a client address",
    propertyType: "Family Home (Sample)",
    scope: "Modular Kitchen, Island Counter, Crockery Console, Linear Chandelier & Flooring",
    areaSqft: 520,
    duration: "Typical estimate: 5–7 weeks",
    style: "Modern Warm",
    heroImage: "/images/modular-kitchen.jpg",
    beforeImage: "/images/wall-ceiling.jpg",
    afterImage: "/images/dining-room.jpg",
    gallery: ["/images/modular-kitchen.jpg", "/images/dining-room.jpg", "/images/hero-penthouse.jpg"],
    isSample: true,
    isFeatured: true,
    sortOrder: 2,
  },
  {
    slug: "serene-suite-pooja-concept",
    title: "Master Suite, Wardrobe & Pooja Sanctuary (Sample Concept)",
    titleHi: "मास्टर सुइट और पूजा रूम (सैंपल)",
    summary: "Warm fluted walnut bedrooms connected to a calm smoked-glass walk-in wardrobe and carved marble mandir alcove.",
    description:
      "Sample residential concept focusing on private family sanctuaries — soft lighting, tactile timber, serene bathrooms, and dedicated spiritual space.",
    location: "Sample Concept — Not a client address",
    propertyType: "Residential Suite (Sample)",
    scope: "Master Bedroom, Walk-In Wardrobe, Spa Bathroom & Teak Jali Pooja Room",
    areaSqft: 720,
    duration: "Typical estimate: 6–8 weeks",
    style: "Refined Contemporary",
    heroImage: "/images/master-bedroom.jpg",
    beforeImage: "",
    afterImage: "",
    gallery: ["/images/master-bedroom.jpg", "/images/wardrobe-dressing.jpg", "/images/bathroom-luxury.jpg", "/images/pooja-room.jpg"],
    isSample: true,
    isFeatured: true,
    sortOrder: 3,
  },
];

const BLOG_SEED = [
  {
    slug: "how-turnkey-interior-contracts-work",
    title: "How Turnkey Interior Contracts Work in India (Simple Guide)",
    titleHi: "भारत में टर्नकी इंटीरियर कॉन्ट्रैक्ट कैसे काम करता है?",
    excerpt: "What turnkey really means, what is included under one roof, and how payment milestones protect both the homeowner and the studio.",
    category: "Planning Guide",
    coverImage: "/images/hero-living.jpg",
    readTime: "4 min read",
    content: `## One Roof, Zero Vendor Chaos

In a traditional renovation, homeowners end up coordinating separately with a designer, carpenter, electrician, plumber, painter, and curtain vendor. When something shifts by even two inches, everyone blames someone else.

With a **turnkey interior contract**, a single team — **KD Interior** — owns the journey from concept design and site measurements all the way through custom furnishing, lighting, curtains, deep cleaning, and handover.

## The 6 Typical Stages
1. **Site Visit & Brief:** Understanding how your family lives, cooks, works, and stores belongings.
2. **2D Layout & 3D Design:** Seeing exact proportions, lighting moods, and colours before spending on carpentry.
3. **Transparent BOQ & Material Approval:** Approving exact plywood grades, laminates, veneers, hardware, and milestone payments.
4. **Factory & Site Execution:** Plumbing, electrical, ceiling, modular kitchens, wardrobes, and panelling run in a disciplined sequence.
5. **Finishing & Soft Furnishings:** Paint coats, lights, mirrors, sofas, beds, curtains, and rugs come together.
6. **Snag Check & Handover:** Every drawer, hinge, switch, and corner is inspected before you step in.

## Why Milestone Payments Matter
Instead of paying everything upfront, turnkey contracts divide payments into clear stages linked to completed progress. Always review the milestone schedule inside your final quotation before booking.`,
  },
  {
    slug: "choosing-plywood-for-indian-kitchens",
    title: "BWP Marine Ply vs BWR vs HDHMR: Choosing the Right Board",
    titleHi: "BWP मरीन प्लाई, BWR या HDHMR — कौन सा बोर्ड सही है?",
    excerpt: "A plain-English breakdown of the core boards used in Indian kitchens, wardrobes, and TV units so you invest where durability matters most.",
    category: "Materials",
    coverImage: "/images/modular-kitchen.jpg",
    readTime: "5 min read",
    content: `## Not Every Room Needs the Same Core Material

Smart budgeting is not about buying the cheapest material — it is about matching moisture resistance and strength to each room.

### BWP (Boiling Water Proof) Marine Plywood
Ideal for **kitchen sink bases, under-counter cabinets, and bathroom vanities**. Built to handle humidity and occasional water exposure reliably.

### BWR (Boiling Water Resistant) Plywood
A dependable choice for **bedrooms, dry kitchen units, wardrobes, and study desks** where direct standing water is unlikely.

### HDHMR (High Density High Moisture Resistance)
A dense, smooth engineered board great for **fluted shutters, painted PU finishes, CNC jali panels, and sleek wardrobe doors** because it holds paint cleanly without warping easily.

### Our Honest Recommendation
Spend slightly more on **carcass grade + branded soft-close hardware** inside kitchens and everyday wardrobes. You can always refresh paint colours or cushions later, but sturdy bones serve your family for decades.`,
  },
  {
    slug: "warm-lighting-tips-luxury-home",
    title: "5 Warm Lighting Mistakes That Make Expensive Interiors Feel Flat",
    titleHi: "वॉर्म लाइटिंग की 5 गलतियाँ जो सुंदर इंटीरियर को फीका बनाती हैं",
    excerpt: "Why 6500K cool white tube lights flatten wood tones — and how simple layered 2700K–3000K lighting instantly elevates any home.",
    category: "Design Ideas",
    coverImage: "/images/wall-ceiling.jpg",
    readTime: "3 min read",
    content: `## Colour Temperature Changes Everything

Even natural walnut wood and ivory linen can look harsh and sterile under bright 6500K white lights. Warm lighting brings out texture, calm, and depth.

1. **Choose 2700K–3000K for living & bedrooms:** Soft golden-white tones feel restful at night.
2. **Use 3500K–4000K in kitchens & study desks:** Neutral warm light keeps chopping and reading sharp without clinical glare.
3. **Avoid one bright centre light:** Combine ceiling cove glow, recessed spotlights, bedside sconces, and floor lamps.
4. **Add under-cabinet strips in the kitchen:** Eliminates shadows on your chopping board immediately.
5. **Put key areas on dimmers or separate switches:** One room can feel bright for cleaning and serene for evening tea.`,
  },
];

const FAQS_SEED = [
  { category: "Turnkey Process", question: "What does a turnkey interior contract include?", questionHi: "टर्नकी इंटीरियर कॉन्ट्रैक्ट में क्या शामिल होता है?", answer: "A turnkey contract covers design, 2D/3D planning, material procurement, site supervision, carpentry, modular kitchen, wardrobes, false ceiling, electrical, painting, lighting, custom furniture, curtains, and final cleaning — managed by one single team.", answerHi: "इसमें डिज़ाइन, 2D/3D प्लानिंग, सामग्री, साइट सुपरविज़न, कारपेंटरी, मॉड्यूलर किचन, वॉर्डरोब, फ़ॉल्स सीलिंग, इलेक्ट्रिकल, पेंटिंग, लाइटिंग, फ़र्निचर, पर्दे और अंतिम सफ़ाई शामिल होती है।", sortOrder: 1 },
  { category: "Pricing & Estimates", question: "Is the online Cost Estimator the final price?", questionHi: "क्या ऑनलाइन कॉस्ट एस्टीमेटर की कीमत अंतिम होती है?", answer: "No. The Cost Estimator gives an approximate planning range based on our rate card settings. The final quotation is always issued only after a physical site measurement, approved materials, and detailed BOQ.", answerHi: "नहीं। ऑनलाइन एस्टीमेटर केवल अनुमानित बजट रेंज दिखाता है। अंतिम कोटेशन साइट माप और सामग्री तय होने के बाद ही दिया जाता है।", sortOrder: 2 },
  { category: "Pricing & Estimates", question: "Why are online estimate prices currently hidden?", questionHi: "ऑनलाइन कीमतें अभी क्यों नहीं दिख रही हैं?", answer: "We only publish estimates publicly after reviewing our exact local material and labour rates. Until then, you can still submit your room requirements through the estimator and our team will share a personalised estimate directly.", answerHi: "हम केवल सटीक स्थानीय दरों की समीक्षा के बाद ही कीमतें सार्वजनिक करते हैं। तब तक आप अपनी ज़रूरतें भेज सकते हैं और हमारी टीम व्यक्तिगत अनुमान साझा करेगी।", sortOrder: 3 },
  { category: "Timeline", question: "How long does a full home interior usually take?", questionHi: "पूरे घर के इंटीरियर में कितना समय लगता है?", answer: "Depending on the home size, design complexity, and civil work involved, a single room typically takes 3–6 weeks, while a full home turnkey project generally ranges from 10–18 weeks after final design approval.", answerHi: "घर के आकार और काम के अनुसार एक कमरे में 3–6 सप्ताह और पूरे घर के टर्नकी प्रोजेक्ट में डिज़ाइन अप्रूवल के बाद 10–18 सप्ताह लगते हैं।", sortOrder: 4 },
  { category: "Process & Visits", question: "How do I book a site visit?", questionHi: "साइट विज़िट कैसे बुक करें?", answer: "Use our Book a Site Visit page to pick a convenient date and time slot, or call/WhatsApp us on +91 94150 74686. Our team will confirm the visit with you.", answerHi: "साइट विज़िट पेज से अपनी सुविधा अनुसार तारीख और समय चुनें या +91 94150 74686 पर कॉल/व्हाट्सएप करें।", sortOrder: 5 },
  { category: "Materials", question: "Can I choose between Basic, Premium, and Luxury finishes?", questionHi: "क्या मैं Basic, Premium और Luxury फ़िनिश चुन सकता/सकती हूँ?", answer: "Yes. Every project can be tailored to your budget — even mixing tiers smartly (for example, marine-grade carcasses in the kitchen with economical matte laminates in guest rooms).", answerHi: "हाँ। हर प्रोजेक्ट को आपके बजट के अनुसार तैयार किया जा सकता है।", sortOrder: 6 },
  { category: "Tracking", question: "How can I track my enquiry or ongoing project?", questionHi: "मैं अपने अनुरोध या चल रहे प्रोजेक्ट को कैसे ट्रैक करूँ?", answer: "Enter your Request ID and phone number on the Track My Request page for live status updates. Confirmed turnkey clients also receive a private progress link showing stage updates and site photos.", answerHi: "Track My Request पेज पर अपना रिक्वेस्ट आईडी और फ़ोन नंबर डालें। कन्फ़र्म प्रोजेक्ट के लिए एक प्राइवेट प्रोग्रेस लिंक भी दिया जाता है।", sortOrder: 7 },
];

async function main() {
  console.log("Seeding KD Interior database...");

  // 1. Default SiteSettings (showPublicPrices: false, publicStatsJson: "[]" per honesty rules)
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: SITE_CONFIG.brandName,
      tagline: SITE_CONFIG.tagline,
      phone: SITE_CONFIG.phone,
      phoneRaw: SITE_CONFIG.phoneRaw,
      whatsappNumber: SITE_CONFIG.whatsappNumber,
      whatsappMessage: SITE_CONFIG.whatsappDefaultMessage,
      email: SITE_CONFIG.email,
      city: SITE_CONFIG.city,
      serviceArea: SITE_CONFIG.serviceArea,
      address: SITE_CONFIG.address,
      workingHours: SITE_CONFIG.workingHours,
      showPublicPrices: false,
      designFeePct: 10,
      labourPct: 12,
      gstEnabled: true,
      gstPct: 18,
      rangePct: 10,
      paymentMilestonesJson: JSON.stringify(SITE_CONFIG.defaultMilestones),
      publicStatsJson: JSON.stringify([]),
      teamMembersJson: JSON.stringify([]),
      aboutStory: "",
    },
  });

  // 2. Admin user from .env
  const adminEmail = process.env.ADMIN_EMAIL || SITE_CONFIG.email;
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMeNow!2026";
  const adminName = process.env.ADMIN_NAME || "KD Interior Owner";
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash: hash,
        name: adminName,
        role: "OWNER",
      },
    });
    console.log(`Created admin account for ${adminEmail}`);
  }

  // 3. Seed all 19 services
  const serviceIdByRoomKey = new Map<string, string>();
  for (const s of SERVICES_SEED) {
    const rec = await prisma.service.upsert({
      where: { slug: s.slug },
      update: {
        title: s.title,
        titleHi: s.titleHi,
        category: s.category,
        shortDescription: s.shortDescription,
        shortDescHi: s.shortDescHi,
        description: s.description,
        descriptionHi: s.descriptionHi,
        heroImage: s.heroImage,
        galleryJson: JSON.stringify(s.gallery),
        stylesJson: JSON.stringify(s.styles),
        materialsJson: JSON.stringify(s.materials),
        processJson: JSON.stringify(s.process),
        timeline: s.timeline,
        timelineHi: s.timelineHi,
        estimatorRoomKey: s.estimatorRoomKey,
        isFeatured: s.isFeatured,
        sortOrder: s.sortOrder,
      },
      create: {
        slug: s.slug,
        title: s.title,
        titleHi: s.titleHi,
        category: s.category,
        shortDescription: s.shortDescription,
        shortDescHi: s.shortDescHi,
        description: s.description,
        descriptionHi: s.descriptionHi,
        heroImage: s.heroImage,
        galleryJson: JSON.stringify(s.gallery),
        stylesJson: JSON.stringify(s.styles),
        materialsJson: JSON.stringify(s.materials),
        processJson: JSON.stringify(s.process),
        timeline: s.timeline,
        timelineHi: s.timelineHi,
        estimatorRoomKey: s.estimatorRoomKey,
        isFeatured: s.isFeatured,
        sortOrder: s.sortOrder,
        seoTitle: `${s.title} Interior Design | ${SITE_CONFIG.brandName}`,
        seoDescription: s.shortDescription,
      },
    });
    if (s.estimatorRoomKey && !serviceIdByRoomKey.has(s.estimatorRoomKey)) {
      serviceIdByRoomKey.set(s.estimatorRoomKey, rec.id);
    }
  }

  // 4. Seed SAMPLE Rate Items
  for (const r of RATE_ITEMS_SEED) {
    await prisma.rateItem.upsert({
      where: { code: r.code },
      update: {}, // Do not overwrite owner edits on re-seed!
      create: {
        serviceId: serviceIdByRoomKey.get(r.roomKey) ?? null,
        roomKey: r.roomKey,
        roomLabel: r.roomLabel,
        code: r.code,
        name: r.name,
        nameHi: r.nameHi,
        unit: r.unit,
        defaultQty: r.defaultQty,
        minQty: r.minQty,
        maxQty: r.maxQty,
        basicRate: r.basicRate,
        premiumRate: r.premiumRate,
        luxuryRate: r.luxuryRate,
        isOptional: r.isOptional,
        savingsTip: r.savingsTip,
        isSample: true,
        isActive: true,
        sortOrder: r.sortOrder,
      },
    });
  }

  // 5. Seed Sample Gallery Images
  const galleryCount = await prisma.galleryImage.count();
  if (galleryCount === 0) {
    for (const g of GALLERY_SEED) {
      await prisma.galleryImage.create({
        data: {
          ...g,
          isSample: true,
          caption: "Sample design — replaceable from the KD Interior admin panel.",
        },
      });
    }
  }

  // 6. Seed Sample Projects
  for (const p of PROJECTS_SEED) {
    await prisma.project.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        title: p.title,
        titleHi: p.titleHi,
        summary: p.summary,
        description: p.description,
        location: p.location,
        propertyType: p.propertyType,
        scope: p.scope,
        areaSqft: p.areaSqft,
        duration: p.duration,
        style: p.style,
        heroImage: p.heroImage,
        beforeImage: p.beforeImage,
        afterImage: p.afterImage,
        galleryJson: JSON.stringify(p.gallery),
        isSample: p.isSample,
        isFeatured: p.isFeatured,
        isPublished: true,
        sortOrder: p.sortOrder,
      },
    });
  }

  // 7. Seed Blog Posts
  for (const b of BLOG_SEED) {
    await prisma.blogPost.upsert({
      where: { slug: b.slug },
      update: {},
      create: {
        slug: b.slug,
        title: b.title,
        titleHi: b.titleHi,
        excerpt: b.excerpt,
        content: b.content,
        category: b.category,
        coverImage: b.coverImage,
        readTime: b.readTime,
        isPublished: true,
        publishedAt: new Date(),
      },
    });
  }

  // 8. Seed FAQs
  const faqCount = await prisma.fAQ.count();
  if (faqCount === 0) {
    for (const f of FAQS_SEED) {
      await prisma.fAQ.create({ data: f });
    }
  }

  // NOTE: Intentionally seeding ZERO testimonials so public site stays honest
  // and auto-hides the Testimonials section until owner adds verified real reviews.

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
