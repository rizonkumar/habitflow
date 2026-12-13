import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const tick = (left: number, top: number, background: string) => ({
  position: "absolute" as const,
  left,
  top,
  width: 39,
  height: 39,
  borderRadius: 10,
  background,
});

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: 180, height: 180, background: "#1f2125", position: "relative", display: "flex" }}>
      <div style={tick(34, 107, "rgba(246,247,249,0.38)")} />
      <div style={tick(70, 70, "rgba(246,247,249,0.7)")} />
      <div style={tick(107, 34, "#ef7a3b")} />
    </div>,
    size,
  );
}
