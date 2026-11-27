"use client";

import { EncryptedText } from "@/components/ui/encrypted-text";
import { LinkPreview } from "@/components/ui/link-preview";
import { profile } from "@/lib/site";

export default function Home() {
  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-3xl md:text-5xl font-bold text-white">
          {/* Real heading text for crawlers and screen readers; the animated
              version below renders scrambled characters before hydration. */}
          <span className="sr-only">{profile.greeting}</span>
          <span aria-hidden="true">
            <EncryptedText
              text={profile.greeting}
              revealDelayMs={60}
              encryptedClassName="text-neutral-500"
              revealedClassName="text-white"
            />
          </span>
        </h1>
      </div>

      {/* Visually hidden profile summary so agents and no-JS clients get real
          content in the raw HTML. Does not affect the visible layout. */}
      <section className="sr-only" aria-label={`About ${profile.name}`}>
        <h2>About {profile.name}</h2>
        <p>
          {profile.description} {profile.headline}
        </p>
        <p>{profile.openTo}</p>
        <h2>Skills</h2>
        <ul>
          {profile.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <h2>Projects</h2>
        <ul>
          {profile.projects.map((project) => (
            <li key={project.name}>
              <strong>{project.name}</strong>: {project.summary}
            </li>
          ))}
        </ul>
        <h2>Achievements</h2>
        <ul>
          {profile.achievements.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </section>

      <div className="mt-12 flex items-center gap-8">
        <LinkPreview
          url={profile.github}
          className="text-lg font-medium text-neutral-400 hover:text-white transition-colors"
        >
          GitHub
        </LinkPreview>
        <LinkPreview
          url={profile.linkedin}
          className="text-lg font-medium text-neutral-400 hover:text-white transition-colors"
        >
          LinkedIn
        </LinkPreview>
      </div>

      <div className="mt-16">
        <a
          href={`mailto:${profile.email}`}
          className="text-neutral-500 hover:text-white transition-colors"
        >
          {profile.email}
        </a>
      </div>
    </main>
  );
}
