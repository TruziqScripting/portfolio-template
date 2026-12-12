// ─────────────────────────────────────────────────────────────────────────────
//  config.js — the ONLY file you need to edit to make this site yours.
//
//  • Edit the text between the quotes. Keep the commas and brackets in place.
//  • Plain text only (no HTML). "&" and quotes are escaped for you.
//  • Add or remove items in any list: focus cards, values, socials, …
//  • Leave a section out (delete it, or set it to null) and it disappears from the page.
//  • After saving, the page is rebuilt automatically on GitHub (≈30 s), or run
//    "node build.js" on your computer. See README.md.
// ─────────────────────────────────────────────────────────────────────────────
module.exports = {
  // Language code for the <html lang=""> attribute, e.g. "en", "nl", "de".
  lang: "en",

  // Your name. Used in the page title, logo alt text, footer and search-engine data.
  name: "Your Name",

  // Highlight colour for buttons, section labels and focus rings. Pick a BRIGHT colour
  // (the page background is black). White is the original monochrome look.
  // Examples: "#FFFFFF" white · "#C6FF3D" lime · "#7DD3FC" sky · "#FF7A59" coral
  accent: "#FFFFFF",

  // Your profile photo: square, at least 600×600 px works best. JPG, PNG, WebP or SVG.
  // Drop the file in the assets/ folder and put its path here.
  // (The default is a generic placeholder avatar. Replace it!)
  photo: "assets/photo.svg",

  // Search engines and link previews (WhatsApp, LinkedIn, iMessage, X …).
  seo: {
    title: "Your Name — Your tagline",
    description: "One or two sentences (max ~155 characters) that say who you are and what you do.",
    // Full address of your live site, e.g. "https://yourname.github.io/portfolio/".
    // Leave empty on GitHub Pages: it is detected from your repository automatically.
    // Set it yourself if you use a custom domain (e.g. "https://yourname.com/").
    url: "",
  },

  // Top of the page.
  hero: {
    badge: "Personal brand (build test)",
    headline: ["Your headline.", "Your second line."], // shown big, line 2 in grey
    intro: "A short introduction in one or two sentences: who you are and what drives you.",
    secondaryLabel: "About me", // text of the second (outlined) button
    caption: "Your Name. Your closing line.", // small line under the list
    // The numbered list next to your photo (3–5 items look best).
    list: [
      { title: "Focus one", note: "Short note" },
      { title: "Focus two", note: "Short note" },
      { title: "Focus three", note: "Short note" },
      { title: "Focus four", note: "Short note" },
    ],
  },

  about: {
    eyebrow: "About me",
    heading: ["Your Name.", "Three. Words. Here."],
    // The first paragraph is shown larger as a lead. Add as many as you like.
    paragraphs: [
      "This is the lead paragraph. Introduce yourself in a sentence or two. It is shown in larger type.",
      "Add a second paragraph about your background, what you work on and what you are curious about. Replace all of this text with your own story.",
      "A third paragraph can cover your interests, your approach to work, or what people can come to you for.",
    ],
    // Set quote to null to hide it.
    quote: { label: "My philosophy is simple:", text: "Write one memorable sentence here." },
  },

  focus: {
    eyebrow: "Focus areas",
    heading: ["Your focus areas.", "What you care about."],
    intro: "One sentence that introduces the cards below.",
    // Any number of cards (4–6 look best).
    cards: [
      { title: "Focus one", text: "A short description of this area, one sentence." },
      { title: "Focus two", text: "A short description of this area, one sentence." },
      { title: "Focus three", text: "A short description of this area, one sentence." },
      { title: "Focus four", text: "A short description of this area, one sentence." },
    ],
    // Small pill under the cards. Set hobby to null to hide it.
    // icon: "star" | "bike" | "camera" | "music" | "book"
    hobby: { label: "Off the clock", prefix: "Hobby", text: "Your hobby", icon: "star" },
  },

  // Set values to null to hide the section.
  values: {
    eyebrow: "Values",
    heading: ["What I value.", "Four principles."],
    items: [
      { title: "Value one", text: "What this value means to you, one sentence." },
      { title: "Value two", text: "What this value means to you, one sentence." },
      { title: "Value three", text: "What this value means to you, one sentence." },
      { title: "Value four", text: "What this value means to you, one sentence." },
    ],
  },

  // Big statement lines. Set philosophy to null to hide the section.
  philosophy: {
    eyebrow: "Philosophy",
    lines: ["First line.", "Second line.", "Third line.", "Fourth line."],
  },

  contact: {
    eyebrow: "Contact",
    heading: ["Follow along.", "Let's connect."],
    text: "One sentence that tells visitors where to find you.",
  },

  // Your links. The FIRST one is the main call-to-action (top bar + hero button).
  // network: "instagram" | "linkedin" | "x" | "github" | "youtube" | "tiktok" | "email" | "website"
  // label:   the text shown on the card, e.g. "@yourhandle" or "you@example.com"
  // url:     the full link. For email you can write just the address.
  // verb:    optional button text, e.g. "Follow", "Connect", "Say hi" (sensible default per network)
  socials: [
    { network: "instagram", label: "@yourhandle", url: "https://www.instagram.com/yourhandle/" },
    { network: "linkedin", label: "Your Name", url: "https://www.linkedin.com/in/your-name/" },
    { network: "email", label: "you@example.com", url: "you@example.com" },
  ],

  footer: {
    slogan: "Your slogan or a line of your philosophy.",
  },

  // Section names in the top menu (optional).
  nav: { about: "About", focus: "Focus", values: "Values", philosophy: "Philosophy", contact: "Contact" },
};
