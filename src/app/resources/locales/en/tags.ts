// Generated from ../../tags.ts by `npm run translate` (English). Edit the Spanish file instead.
// Copy for the blog tag pages (/blog/tag/[tag]): a unique meta description and a short intro,
// so indexable tag pages are more than a list of links. Keyed by tag slug (see utils/tags.ts).
export interface TagContent {
  /** <title> (<= 60 characters) */
  title: string;
  /** Meta description (120-160 characters) */
  description: string;
  /** Intro paragraphs; Markdown-style links are not parsed, use plain text */
  intro: string[];
}

export const tagContent: Record<string, TagContent> = {
  ciberseguridad: {
    title: "Cybersecurity: guides against scams and hacks (2026)",
    description:
      "Cybersecurity guides from Argentina: how to spot phishing, SIM swapping and WhatsApp scams, protect your passwords and what to do if you get hacked.",
    intro: [
      "Practical articles to protect your accounts, your phone and your money: how to recognize a phishing email or a QR code scam, what to do if your WhatsApp was cloned or your phone was stolen, and how to set up two-factor authentication, passkeys and a password manager.",
      "I also cover the cyberattacks and data leaks that affect users and companies in Argentina: what is known, what isn't and what to do in each case.",
      "If you run a small business, there are articles for you too: ransomware, backups with the 3-2-1 rule and which data you should never paste into AI tools.",
    ],
  },
  "inteligencia-artificial": {
    title: "Artificial intelligence: guides and news",
    description:
      "What artificial intelligence can do today and how to use it well: ChatGPT, Gemini and Claude compared, agents, prompts, hallucinations and the impact on jobs.",
    intro: [
      "Guides to using artificial intelligence wisely: the real differences between ChatGPT, Gemini and Claude, how to write better prompts, why AI hallucinates and how to measure whether it really saves you time.",
      "I also follow how AI is changing work: agents that already carry out tasks on their own, the professions most at risk, automatic résumé screening and the legal limits on copyright and personal data.",
    ],
  },
  tecnologia: {
    title: "Technology: practical guides, prices and news",
    description:
      "Everyday technology from Argentina: launch prices, phones, PCs, apps, service outages and step-by-step guides to fix common problems.",
    intro: [
      "Articles to understand and fix everyday technology: what new launches cost in Argentina with taxes, how to free up space in Gmail or Windows, what to do when your phone battery runs down fast and which speaker or device is worth buying.",
      "When a major service goes down, like Outlook, Amazon's cloud or the banks, I explain what happened and what to do in the meantime.",
    ],
  },
  sociedad: {
    title: "Technology and society: tech jobs, education and the divide",
    description:
      "How technology is changing work and life in Argentina: tech salaries, first junior and trainee jobs, freelancing, phones in the classroom and the digital divide.",
    intro: [
      "Articles on the human side of technology: how to land your first tech job, what junior and trainee mean, what tech workers earn in Argentina and how to negotiate your salary, and the pros and cons of freelancing.",
      "I also look at public debates with data: the digital divide, phones in schools, social media and minors, and always-on work culture.",
    ],
  },
  productividad: {
    title: "Digital productivity: methods that actually work",
    description:
      "Evidence-based digital productivity methods: inbox zero, multitasking, meetings, browser tabs, ergonomics and tools to organize your work.",
    intro: [
      "Concrete methods to work better with your computer and phone: inbox zero, how to organize tabs and files, which platform to use to organize a team and how to win back hours spent in meetings that could have been a message.",
      "Each article reviews what the evidence says, to separate the habits that work from the ones that only sound good.",
    ],
  },
  movilidad: {
    title: "Getting around Buenos Aires: transit, Ecobici and technology",
    description:
      "Getting around Buenos Aires and Argentina: Ecobici prices, the best transit apps, electric buses, smart traffic lights and electric cars.",
    intro: [
      "Everything that is changing in how people get around the city: what Ecobici costs and how to use it, which transit app works best for buses, the subway or trains, and how many electric buses are actually running.",
      "I also follow technology applied to traffic and transportation in Argentina, such as smart traffic lights, distance-based fares, card payments in taxis and electric cars, with official data and sources in every article.",
    ],
  },
  musica: {
    title: "Music and technology: streaming, prices and news",
    description:
      "Music and technology from Argentina: what each streaming service costs, which one sounds best, how much artists get paid and Spotify news.",
    intro: [
      "Articles about how we listen to music today: prices for Spotify, YouTube Music, Apple Music, Deezer and the rest in Argentina, including taxes, the audio quality each one offers and how much reaches the artists.",
    ],
  },
  "semana-tech-ba": {
    title: "Buenos Aires Tech Week: tech events in Buenos Aires",
    description:
      "Technology, innovation and creativity events in Buenos Aires: dates, schedule and what to expect from Tecweek, the city's Emerging Technologies Week.",
    intro: [
      "Coverage of technology events in the City of Buenos Aires, such as Tecweek: dates, schedule and the highlights.",
    ],
  },
};
