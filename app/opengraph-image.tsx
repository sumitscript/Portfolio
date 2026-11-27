import { ImageResponse } from "next/og";
import { profile } from "@/lib/site";

export const alt = `${profile.name}: ${profile.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link-preview image (og:image), styled like the homepage: black background,
// white name, muted subtitle.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#000",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700, color: "#fff" }}>
          {profile.name}
        </div>
        <div style={{ marginTop: 24, fontSize: 36, color: "#a3a3a3" }}>
          {`${profile.jobTitle} · Java · JavaScript · Python · Generative AI`}
        </div>
        <div style={{ marginTop: 48, fontSize: 28, color: "#737373" }}>
          sumitscript.com
        </div>
      </div>
    ),
    size,
  );
}
