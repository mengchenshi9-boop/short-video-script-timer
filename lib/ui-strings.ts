// The words the site's own code writes. Page copy lives in content/*.json.
const primary = {
  tocLabel: "Contents",
  legalContactLine: "Questions about this page? Write to us from the contact page.",
  faqTitle: "Questions about timing a script",
  contactEmail: "Email for the reply",
  contactMessage: "Message",
  contactSend: "Send message",
  contactSending: "Sending…",
  contactSent: "Your message was stored. We reply to the address you gave.",
  contactRateLimited: "Too many messages from this connection. Try again in a few minutes.",
  contactFailed: "The message could not be stored. Try again, or write again later.",
  contactRetention: "Messages are kept for 12 months, then deleted.",
  skip: "Skip to content",
  menu: "Menu",
  closeMenu: "Close menu",
  contact: "Contact",
  toolLabel: "Script timer",
  partHook: "Hook",
  partDemo: "Demo",
  partCta: "Call to action",
  hookPlaceholder: "Paste the opening line that stops the scroll",
  demoPlaceholder: "Paste the demo, the steps or the story",
  ctaPlaceholder: "Paste the ask. Leave it empty if there is no ask",
  targetLabel: "Target length",
  secondsShort: "{n} s",
  wpmLabel: "Speaking pace",
  moreOptions: "More options",
  wpmUnit: "words per minute",
  wpmPlaceholder: "wpm",
  wordsOne: "{n} word",
  wordsMany: "{n} words",
  totalLabel: "Your script runs",
  targetOf: "against a {n} target",
  targetSeconds: "{n} s",
  justRight: "Just right: it fills the target.",
  wordsOver: "{n} words over. Cut about that many to land on {target}.",
  wordsToAdd: "{n} words to add. That much room is left before {target}.",
  secondsOver: "{n} s over",
  secondsUnder: "{n} s under",
  invalidPace: "Enter a whole number from 30 to 400",
  invalidPaceFix: "Words per minute. Most creators read at about 150.",
  idleHint: "Edit any box or pick a length to see the timing.",
  loadExample: "Load example",
  undoExample: "Undo sample",
  sampleLabel: "Sample",
  sampleNote: "About one minute of speech at a 150 WPM pace. Load it, then change the length or pace to see the figures move.",
  trackLabel: "Script length against the target",
  partTime: "{time}",
  clear: "Clear",
  clearAll: "Clear all three boxes",
  formName: "Name",
  formNamePlaceholder: "Your name",
  formEmail: "Email for the reply",
  formMessage: "Message",
  formMessagePlaceholder: "What went wrong, or what you would like the timer to do?",
  formSend: "Send message",
  formSending: "Sending…",
  formOk: "Your message was stored. We reply within two working days.",
  formError: "The message could not be stored. Check the fields and try again.",
  formRetention: "Messages are kept for 90 days, then deleted.",
  contents: "On this page",
  faq: "Questions creators ask",
  backToTool: "Time your script",
  required: "required",
} as const;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

const dictionaries: Record<string, Record<UiStringKey, string>> = { en: primary };

export function uiStringsFor(language: string): UiStrings {
  return dictionaries[language] ?? primary;
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in values ? String(values[key]) : m));
}

export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language, options).format(value);
}

export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language, { style: "currency", currency }).format(amount);
}
