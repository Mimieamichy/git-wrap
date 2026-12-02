import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

function sanitizeAvatarUrl(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (
      parsed.protocol === "https:" &&
      parsed.hostname === "avatars.githubusercontent.com"
    ) {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  const username = (sp.get("username") ?? "arcade-player").slice(0, 39);
  const year = (sp.get("year") ?? String(new Date().getUTCFullYear())).slice(0, 4);
  const level = sp.get("level") ?? "1";
  const xp = sp.get("xp") ?? "0";
  const className = (sp.get("class") ?? "ALL-ROUNDER").slice(0, 28);
  const score = sp.get("score") ?? "0";
  const streak = sp.get("streak") ?? "0";
  const commits = sp.get("commits") ?? "0";
  const prs = sp.get("prs") ?? "0";
  const reviews = sp.get("reviews") ?? "0";
  const issues = sp.get("issues") ?? "0";
  const theme = sp.get("theme") === "diary" ? "diary" : "arcade";
  const isDiary = theme === "diary";
  const avatarUrl = sanitizeAvatarUrl(sp.get("avatar"));
  const achievements = (sp.get("achievements") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 7);

  const palette = isDiary
    ? {
        bg: "#FBF3E8",
        panel: "#F8DDE4",
        panelAlt: "#FFFDF9",
        text: "#4A332D",
        muted: "#7D6159",
        primary: "#C95B7E",
        amber: "#B06C3B",
        magenta: "#9E5676",
        cyan: "#5C8354",
        border: "#4A332D",
        divider: "#DFBAC3",
        subtitle: "COQUETTE DIARY ♡ CODE MEMORIES",
        footerLeft: "♡ small steps, big dreams ♡",
      }
    : {
        bg: "#140B18",
        panel: "#1E1124",
        panelAlt: "#140B18",
        text: "#FFF0F6",
        muted: "#C7A8D4",
        primary: "#FF6EC7",
        amber: "#FFD166",
        magenta: "#C77DFF",
        cyan: "#72EFDD",
        border: "#FF6EC7",
        divider: "#462654",
        subtitle: "GIRLS IN TECH ARCADE CARD",
        footerLeft: "> GIRLS IN TECH // PRESS START",
      };

  return new ImageResponse(
    (
      <div
        style={{
          width: "1080px",
          height: "1920px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: palette.bg,
          color: palette.text,
          padding: "72px",
          fontFamily: isDiary ? "serif" : "monospace",
          border: `12px solid ${palette.border}`,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `4px solid ${palette.divider}`,
            paddingBottom: "32px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span style={{ fontSize: "42px", fontWeight: 700, color: palette.primary }}>
              {isDiary ? `my github diary ♡ ${year}` : `GITHUB WRAP // ${year}`}
            </span>
            <span style={{ fontSize: "24px", color: palette.muted }}>
              {palette.subtitle}
            </span>
          </div>
        </div>

        {/* Player Identity & Class */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "36px",
            backgroundColor: palette.panel,
            border: `4px solid ${palette.border}`,
            borderRadius: isDiary ? "20px" : "0px",
            padding: "40px",
          }}
        >
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={username}
              width={168}
              height={168}
              style={{
                border: `4px solid ${palette.border}`,
                borderRadius: isDiary ? "12px" : "0px",
                objectFit: "cover",
              }}
            />
          ) : (
            <div
              style={{
                width: "168px",
                height: "168px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `4px solid ${palette.border}`,
                backgroundColor: palette.panelAlt,
                color: palette.primary,
                fontSize: "56px",
                fontWeight: 700,
              }}
            >
              {isDiary ? "♡" : "P1"}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <span style={{ fontSize: "40px", fontWeight: 700, color: palette.text }}>
              @{username}
            </span>
            <span style={{ fontSize: "30px", fontWeight: 700, color: palette.cyan }}>
              {className}
            </span>
            <span style={{ fontSize: "26px", color: palette.amber }}>
              LEVEL {level} • {xp} XP
            </span>
          </div>
        </div>

        {/* High Score & Streak */}
        <div style={{ display: "flex", gap: "28px" }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              backgroundColor: palette.panel,
              border: `4px solid ${isDiary ? palette.border : palette.amber}`,
              borderRadius: isDiary ? "20px" : "0px",
              padding: "36px",
              gap: "12px",
            }}
          >
            <span style={{ fontSize: "24px", color: palette.muted }}>
              TOTAL CONTRIBUTIONS
            </span>
            <span style={{ fontSize: "76px", fontWeight: 700, color: palette.amber }}>
              {score}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              backgroundColor: palette.panel,
              border: `4px solid ${palette.border}`,
              borderRadius: isDiary ? "20px" : "0px",
              padding: "36px",
              gap: "12px",
            }}
          >
            <span style={{ fontSize: "24px", color: palette.muted }}>
              LONGEST STREAK
            </span>
            <span style={{ fontSize: "76px", fontWeight: 700, color: palette.primary }}>
              {streak}D
            </span>
          </div>
        </div>

        {/* Breakdown Stats */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            backgroundColor: palette.panel,
            border: `4px solid ${isDiary ? palette.border : palette.divider}`,
            borderRadius: isDiary ? "20px" : "0px",
            padding: "36px",
          }}
        >
          {[
            { label: "COMMITS", val: commits, color: palette.primary },
            { label: "PRS", val: prs, color: palette.cyan },
            { label: "REVIEWS", val: reviews, color: palette.magenta },
            { label: "ISSUES", val: issues, color: palette.amber },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <span style={{ fontSize: "22px", color: palette.muted }}>
                {item.label}
              </span>
              <span
                style={{
                  fontSize: "44px",
                  fontWeight: 700,
                  color: item.color,
                }}
              >
                {item.val}
              </span>
            </div>
          ))}
        </div>

        {/* Achievements */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            backgroundColor: palette.panel,
            border: `4px solid ${isDiary ? palette.border : palette.magenta}`,
            borderRadius: isDiary ? "20px" : "0px",
            padding: "36px",
            gap: "20px",
          }}
        >
          <span style={{ fontSize: "26px", fontWeight: 700, color: palette.magenta }}>
            ACHIEVEMENTS UNLOCKED ({achievements.length})
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
            {achievements.length === 0 ? (
              <span style={{ fontSize: "24px", color: palette.muted }}>
                NEW CHALLENGER — READY FOR PLAYER 1&apos;S FIRST BADGE
              </span>
            ) : (
              achievements.map((badge) => (
                <div
                  key={badge}
                  style={{
                    display: "flex",
                    border: `3px solid ${isDiary ? palette.border : palette.magenta}`,
                    borderRadius: isDiary ? "12px" : "0px",
                    backgroundColor: palette.panelAlt,
                    color: palette.text,
                    padding: "12px 20px",
                    fontSize: "22px",
                    fontWeight: 700,
                  }}
                >
                  {badge}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `4px solid ${palette.divider}`,
            paddingTop: "28px",
            fontSize: "22px",
            color: palette.muted,
          }}
        >
          <span>{palette.footerLeft}</span>
          <span>PUBLIC STATS ONLY</span>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
    },
  );
}
