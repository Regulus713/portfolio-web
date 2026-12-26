import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} - ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#15120f" }}>
        <div style={{ width: 900, height: 420, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f4eddf", color: "#2a231d" }}>
          <div style={{ fontSize: 96 }}>{profile.name}</div>
          <div style={{ fontSize: 36, color: "#a4471f", letterSpacing: 12, textTransform: "uppercase" }}>{profile.title}</div>
        </div>
      </div>
    ),
    size,
  );
}
