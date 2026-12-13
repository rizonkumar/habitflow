import { ImageResponse } from "next/og";

export const alt = "HabitFlow: every day is a square. Fill yours.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COLORS = ["#26282d", "#5b3a28", "#9a5130", "#d0662f", "#ef7a3b"];

/** A deterministic strip of activity for the card's lower half. */
const cells = Array.from({ length: 26 * 7 }, (_, index) => {
  const value = Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 1;
  const week = Math.floor(index / 7);
  if (value < (week > 18 ? 0.05 : 0.25)) return 0;
  return Math.min(4, 1 + Math.floor(value * 4 + (week > 18 ? 0.6 : 0)));
});

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        background: "#141518",
        color: "#eceef1",
        display: "flex",
        flexDirection: "column",
        padding: 72,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 11,
            background: "#eceef1",
            position: "relative",
            display: "flex",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 8,
              top: 26,
              width: 10,
              height: 10,
              borderRadius: 3,
              background: "rgba(20,21,24,0.38)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 17,
              top: 17,
              width: 10,
              height: 10,
              borderRadius: 3,
              background: "rgba(20,21,24,0.7)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 26,
              top: 8,
              width: 10,
              height: 10,
              borderRadius: 3,
              background: "#ef7a3b",
            }}
          />
        </div>
        <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.6 }}>HabitFlow</div>
      </div>
      <div
        style={{
          marginTop: 56,
          display: "flex",
          flexDirection: "column",
          fontSize: 80,
          letterSpacing: -3.2,
          lineHeight: 1.02,
        }}
      >
        <span>Every day is a square.</span>
        <span style={{ color: "#ef7a3b" }}>Fill yours.</span>
      </div>
      <div style={{ marginTop: 24, fontSize: 26, color: "#9b9fa8" }}>
        Tasks, boards, habits, focus and health in one workspace.
      </div>
      <div style={{ marginTop: "auto", display: "flex", gap: 6 }}>
        {Array.from({ length: 26 }, (_, week) => (
          <div key={week} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {cells.slice(week * 7, week * 7 + 7).map((level, day) => (
              <div key={day} style={{ width: 14, height: 14, borderRadius: 3, background: COLORS[level] }} />
            ))}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
