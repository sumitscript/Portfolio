// Single source of truth for profile facts used by the hidden homepage text,
// the markdown version (/index.md), /llms.txt and the JSON-LD in the layout.
// Only edit facts here; everything machine-readable is generated from it.

// Canonical origin (sumitscript.com redirects to www).
export const SITE_URL = "https://www.sumitscript.com";

export const profile = {
  name: "Sumit Soni",
  givenName: "Sumit",
  familyName: "Soni",
  greeting: "Hi there, Sumit Soni this side",
  jobTitle: "Software Developer",
  headline:
    "Software developer working with Data Structures and Algorithms, Java, JavaScript, Python, Low-Level Design and Generative AI.",
  description:
    "Sumit Soni is a software developer from Vadodara, Gujarat, India, who builds AI agents, retrieval-augmented generation (RAG) systems, full-stack web apps and developer tools.",
  location: {
    locality: "Vadodara",
    region: "Gujarat",
    country: "IN",
  },
  education: "Parul University",
  email: "sumitscript@gmail.com",
  github: "https://github.com/sumitscript",
  linkedin: "https://www.linkedin.com/in/sumitscript",
  openTo:
    "Open to software engineering jobs and internships: on-site, hybrid or remote.",
  skills: [
    "Data Structures and Algorithms",
    "Java",
    "JavaScript",
    "TypeScript",
    "Python",
    "Node.js",
    "Next.js",
    "React",
    "Low-Level Design",
    "Generative AI",
    "Retrieval-Augmented Generation",
    "LLM applications",
    "PostgreSQL",
    "Redis",
    "MongoDB",
    "Docker",
    "CI/CD",
  ],
  projects: [
    {
      name: "eSumit",
      summary:
        "A self-hosted AI twin: a WhatsApp AI agent that replies to messages, manages tasks, schedules meetings and executes tool calls. It uses BM25F vectorless RAG, Groq inference with automatic fallback to local Ollama models, Node.js, PostgreSQL, Redis and Socket.IO, and is deployed with Docker Compose and GitHub Actions CI/CD on a Linux VPS.",
    },
    {
      name: "faahhh VS Code extension",
      summary:
        "A cross-platform Visual Studio Code extension with zero npm dependencies that plays a customizable sound when the terminal reports errors or successful completion, with configurable keywords, volume and delay.",
    },
    {
      name: "DNA sequence matcher",
      summary:
        "A Next.js and MongoDB app that compares DNA sequences across species, using the Knuth-Morris-Pratt algorithm for exact matches and Levenshtein distance for percentage similarity.",
    },
  ],
  achievements: [
    "Top 100 nationwide in Samsung Solve for Tomorrow 2025.",
    "Top 5% (Elite + Silver) in the NPTEL course Introduction to Internet of Things.",
  ],
} as const;

/** Markdown rendering of the homepage, shared by /index.md and the tests. */
export function homepageMarkdown(): string {
  const p = profile;
  return `---
title: ${p.name}
url: ${SITE_URL}/
---

# ${p.name}

${p.greeting}.

${p.description} ${p.headline}

${p.openTo}

## Skills

${p.skills.map((s) => `- ${s}`).join("\n")}

## Projects

${p.projects.map((pr) => `- **${pr.name}**: ${pr.summary}`).join("\n")}

## Achievements

${p.achievements.map((a) => `- ${a}`).join("\n")}

## Links

- [GitHub](${p.github})
- [LinkedIn](${p.linkedin})
- [llms.txt](${SITE_URL}/llms.txt)

## Contact

- Email: [${p.email}](mailto:${p.email})
`;
}

/** schema.org Person JSON-LD for the homepage. */
export function personJsonLd() {
  const p = profile;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: p.name,
    givenName: p.givenName,
    familyName: p.familyName,
    jobTitle: p.jobTitle,
    description: p.description,
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/opengraph-image`,
    email: `mailto:${p.email}`,
    sameAs: [p.github, p.linkedin],
    knowsAbout: [...p.skills],
    alumniOf: { "@type": "CollegeOrUniversity", name: p.education },
    address: {
      "@type": "PostalAddress",
      addressLocality: p.location.locality,
      addressRegion: p.location.region,
      addressCountry: p.location.country,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "professional inquiries",
      email: p.email,
      availableLanguage: ["English"],
    },
  };
}
