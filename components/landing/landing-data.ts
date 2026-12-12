import {
  Bot,
  FileText,
  MessageSquareText,
  QrCode,
  Sparkles,
  ToggleRight,
} from "lucide-react";

export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const METRICS = [
  { value: "< 1.2s", label: "Average AI reply speed" },
  { value: "10 sec", label: "QR code onboarding" },
  { value: "PDF + Text", label: "Vector RAG knowledge" },
  { value: "24/7", label: "Always-on WhatsApp socket" },
];

export const FEATURES = [
  {
    icon: QrCode,
    title: "10-Second QR Pairing",
    description:
      "Link any WhatsApp account directly from your phone via Linked Devices. No Meta Business verification wait times.",
    tag: "Baileys Socket",
  },
  {
    icon: FileText,
    title: "PDF & Text Ingestion",
    description:
      "Upload product catalogs, SOPs, and pricing PDFs or paste raw text. Documents are chunked and vector-indexed automatically.",
    tag: "Knowledge Base",
  },
  {
    icon: Sparkles,
    title: "Grounded RAG Replies",
    description:
      "Every incoming message retrieves the most relevant document snippets first so answers stay accurate and on-brand.",
    tag: "Vector Search",
  },
  {
    icon: Bot,
    title: "Live Bot Playground",
    description:
      "Tune your assistant's tone, system prompt, and response style—then test queries interactively before going live.",
    tag: "Prompt Studio",
  },
  {
    icon: MessageSquareText,
    title: "Full Conversation Logs",
    description:
      "Inspect every customer message, reply latency, and AI output in one clean audit feed inside your workspace.",
    tag: "Observability",
  },
  {
    icon: ToggleRight,
    title: "Instant Auto-Reply Control",
    description:
      "Pause or resume automated replies with a single toggle whenever your human team wants to step in.",
    tag: "Human Handoff",
  },
];

export const WORKFLOW_STEPS = [
  {
    id: "connect",
    step: "01",
    label: "Connect WhatsApp",
    title: "Scan once to link your WhatsApp inbox",
    description:
      "Open WhatsApp on your phone, scan the live QR code in the dashboard, and your persistent socket session connects in seconds.",
    bullets: [
      "Real-time connection status & auto-reconnect",
      "Works with personal or business WhatsApp numbers",
      "One-click session disconnect anytime",
    ],
    previewTitle: "WhatsApp QR Session",
    previewBadge: "Connected · 24ms",
    previewText:
      "Session authenticated via Linked Devices. Incoming messages are streaming securely to your workspace.",
  },
  {
    id: "train",
    step: "02",
    label: "Train Knowledge",
    title: "Upload PDFs or paste your docs",
    description:
      "Feed your pricing sheets, onboarding guides, refund policies, or FAQs. Toggle individual sources active or inactive on the fly.",
    bullets: [
      "Automatic PDF text extraction & vector embeddings",
      "Enable or disable any document without deleting it",
      "Instant updates reflected in the very next reply",
    ],
    previewTitle: "Active Knowledge Sources",
    previewBadge: "3 Docs Indexed",
    previewText:
      "pricing_2026.pdf (14 chunks) · refund_policy.txt (6 chunks) · onboarding_faq.pdf (19 chunks)",
  },
  {
    id: "automate",
    step: "03",
    label: "Automate Replies",
    title: "Answer every customer 24/7 automatically",
    description:
      "When a user texts your WhatsApp, the assistant searches your active knowledge base and sends a crisp, accurate reply in under 2 seconds.",
    bullets: [
      "Per-contact conversation context memory",
      "Strict adherence to your custom system prompt",
      "Every reply logged for instant quality review",
    ],
    previewTitle: "Auto-Reply Pipeline",
    previewBadge: "Live · 1.1s Avg",
    previewText:
      "Matched 2 chunks from pricing_2026.pdf → Generated grounded reply → Delivered to +1 (415) 890-2311.",
  },
];

export const PRICING_PLANS = [
  {
    name: "Starter",
    badge: "7-Day Free Trial",
    description:
      "Full access with our free built-in Gemini & Groq AI chatbots for 7 days—no credit card required.",
    monthlyPrice: 0,
    annualPrice: 0,
    cta: "Start 7-Day Free Trial",
    highlighted: false,
    intervalQuery: null,
    features: [
      "Free built-in Gemini & Groq AI chatbots",
      "Full workspace access for 7 days",
      "1 connected WhatsApp number via QR",
      "PDF & text knowledge base + chat logs",
    ],
  },
  {
    name: "Pro",
    badge: "Bring Your Own Keys",
    description:
      "Keep your WhatsApp AI online 24/7 and plug in your own Gemini & Groq API keys for faster, dedicated responses.",
    monthlyPrice: 100,
    annualPrice: 1200,
    cta: "Upgrade to Pro",
    highlighted: true,
    intervalQuery: true,
    features: [
      "Use your own Gemini & Groq API keys",
      "Faster responses & dedicated rate limits",
      "Uninterrupted 24/7 WhatsApp auto-replies",
      "Manage or cancel anytime in Polar portal",
    ],
  },
];

export const FAQS = [
  {
    q: "Do I need official Meta WhatsApp Business API approval?",
    a: "No. You connect directly by scanning a QR code from Linked Devices inside WhatsApp on your phone, so you can launch in under a minute.",
  },
  {
    q: "What file formats can I train the AI assistant on?",
    a: "You can upload text-based PDF files or paste plain text directly inside the Knowledge tab. Each source can be toggled active or paused anytime.",
  },
  {
    q: "How do I prevent the bot from making things up?",
    a: "Replies are grounded in your uploaded knowledge base via vector similarity search, and you can tighten rules in the Assistant system prompt and test in the Playground.",
  },
  {
    q: "Can I pause the AI when I want to reply manually?",
    a: "Yes. Use the Auto-Reply switch in the Assistant tab to pause automated responses instantly while keeping your WhatsApp session connected.",
  },
  {
    q: "Is my workspace data isolated?",
    a: "Yes. Every account has JWT-protected authentication, its own knowledge sources, custom bot settings, and isolated chat logs.",
  },
];
