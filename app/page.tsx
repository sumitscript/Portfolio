"use client";

import { EncryptedText } from "@/components/ui/encrypted-text";
import { LinkPreview } from "@/components/ui/link-preview";

export default function Home() {
  return (
    <main className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-3xl md:text-5xl font-bold text-white">
          <EncryptedText
            text="Hi there, Sumit Soni this side"
            revealDelayMs={60}
            encryptedClassName="text-neutral-500"
            revealedClassName="text-white"
          />
        </h1>
      </div>

      <div className="mt-12 flex items-center gap-8">
        <LinkPreview
          url="https://github.com/sumitscript"
          className="text-lg font-medium text-neutral-400 hover:text-white transition-colors"
        >
          GitHub
        </LinkPreview>
        <LinkPreview
          url="https://www.linkedin.com/in/sumitscript"
          className="text-lg font-medium text-neutral-400 hover:text-white transition-colors"
        >
          LinkedIn
        </LinkPreview>
      </div>

      <div className="mt-16">
        <a
          href="mailto:sumitscript@gmail.com"
          className="text-neutral-500 hover:text-white transition-colors"
        >
          sumitscript@gmail.com
        </a>
      </div>
    </main>
  );
}
