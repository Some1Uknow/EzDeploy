import { ImageResponse } from "next/og";

export const alt = "EzDeploy — Deploy your website with 1 click.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#ffffff",
        color: "#0a0a0a",
        padding: "72px 84px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 700 }}>
        <span style={{ display: "flex", background: "#000000", color: "white", padding: "10px 12px", borderRadius: 6, fontSize: 20 }}>EZ</span>
        EzDeploy
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 64 }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 720 }}>
          <span style={{ color: "#737373", fontSize: 20, letterSpacing: 4, textTransform: "uppercase" }}>Static deployments from GitHub</span>
          <span style={{ marginTop: 24, fontSize: 76, lineHeight: 0.98, letterSpacing: -4, fontWeight: 700 }}>Deploy your website with 1 click.</span>
        </div>
        <div style={{ display: "flex", width: 220, height: 170, borderRadius: 12, background: "#000000", padding: 24, color: "#86efac", fontFamily: "monospace", fontSize: 17 }}>npm run build<br /><br />Deployment is ready</div>
      </div>
    </div>,
    size
  );
}
