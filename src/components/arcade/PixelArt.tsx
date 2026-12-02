import type { CharacterClassId } from "@/types/github-wrap";

/**
 * Original pixel-art terminal arcade emblem with heart & sparkles (no third-party logos).
 */
export function PixelLogo({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Outer cabinet monitor */}
      <rect x="1" y="1" width="14" height="11" fill="#1E1124" />
      <rect x="1" y="1" width="14" height="1" fill="#FF6EC7" />
      <rect x="1" y="11" width="14" height="1" fill="#FF6EC7" />
      <rect x="1" y="1" width="1" height="11" fill="#FF6EC7" />
      <rect x="14" y="1" width="1" height="11" fill="#FF6EC7" />
      {/* Pixel heart inside screen */}
      <rect x="4" y="4" width="2" height="1" fill="#FF6EC7" />
      <rect x="7" y="4" width="2" height="1" fill="#FF6EC7" />
      <rect x="3" y="5" width="7" height="2" fill="#FF6EC7" />
      <rect x="4" y="7" width="5" height="1" fill="#C77DFF" />
      <rect x="5" y="8" width="3" height="1" fill="#C77DFF" />
      <rect x="6" y="9" width="1" height="1" fill="#C77DFF" />
      {/* Sparkles */}
      <rect x="11" y="3" width="1" height="3" fill="#FFD166" />
      <rect x="10" y="4" width="3" height="1" fill="#FFD166" />
      <rect x="3" y="8" width="1" height="1" fill="#72EFDD" />
      {/* Stand */}
      <rect x="6" y="12" width="4" height="2" fill="#462654" />
      <rect x="4" y="14" width="8" height="1" fill="#FF6EC7" />
    </svg>
  );
}

/**
 * Pixelated player avatar: renders the GitHub avatar with crisp pixelation
 * when available, or an original 8-bit coder-girl sprite for fallback.
 */
export function PixelAvatar({
  avatarUrl,
  username,
  size = 88,
}: {
  avatarUrl: string;
  username: string;
  size?: number;
}) {
  if (avatarUrl) {
    return (
      <div
        className="pixel-border relative overflow-hidden bg-arcade-panel"
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl}
          alt={`${username} avatar`}
          width={size}
          height={size}
          className="h-full w-full object-cover"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
    );
  }

  return (
    <div
      className="pixel-border flex items-center justify-center bg-arcade-panel p-2"
      style={{ width: size, height: size }}
      aria-label={`${username} pixel sprite`}
    >
      <svg
        viewBox="0 0 12 12"
        className="h-full w-full"
        shapeRendering="crispEdges"
      >
        {/* Headphones & bow accent */}
        <rect x="3" y="1" width="6" height="2" fill="#FF6EC7" />
        <rect x="1" y="3" width="1" height="3" fill="#C77DFF" />
        <rect x="10" y="3" width="1" height="3" fill="#C77DFF" />
        {/* Hair */}
        <rect x="2" y="2" width="8" height="2" fill="#C77DFF" />
        <rect x="2" y="4" width="1" height="4" fill="#C77DFF" />
        <rect x="9" y="4" width="1" height="4" fill="#C77DFF" />
        {/* Eyes & Face */}
        <rect x="3" y="4" width="6" height="3" fill="#FFF0F6" />
        <rect x="4" y="4" width="1" height="1" fill="#462654" />
        <rect x="7" y="4" width="1" height="1" fill="#462654" />
        <rect x="3" y="5" width="1" height="1" fill="#FF6EC7" />
        <rect x="8" y="5" width="1" height="1" fill="#FF6EC7" />
        {/* Hoodie */}
        <rect x="2" y="7" width="8" height="4" fill="#1E1124" />
        <rect x="2" y="7" width="2" height="4" fill="#FF6EC7" />
        <rect x="8" y="7" width="2" height="4" fill="#FF6EC7" />
        <rect x="5" y="8" width="2" height="2" fill="#FFD166" />
      </svg>
    </div>
  );
}

/**
 * Original pixel-art emblem for each developer character class.
 */
export function PixelClassEmblem({
  classId,
  className = "h-16 w-16",
}: {
  classId: CharacterClassId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {classId === "commit-knight" && (
        <>
          {/* Heart-hilted pixel blade */}
          <rect x="8" y="1" width="2" height="2" fill="#FFF0F6" />
          <rect x="7" y="3" width="2" height="2" fill="#FF6EC7" />
          <rect x="5" y="5" width="2" height="2" fill="#FF6EC7" />
          <rect x="3" y="6" width="2" height="1" fill="#FFD166" />
          <rect x="5" y="8" width="1" height="2" fill="#FFD166" />
          <rect x="2" y="8" width="2" height="2" fill="#FFD166" />
        </>
      )}
      {classId === "pr-wizard" && (
        <>
          {/* Star wand */}
          <rect x="8" y="2" width="2" height="2" fill="#72EFDD" />
          <rect x="7" y="1" width="1" height="1" fill="#FFD166" />
          <rect x="10" y="4" width="1" height="1" fill="#FFD166" />
          <rect x="6" y="4" width="2" height="2" fill="#FF6EC7" />
          <rect x="4" y="6" width="2" height="2" fill="#C77DFF" />
          <rect x="2" y="8" width="2" height="2" fill="#C77DFF" />
        </>
      )}
      {classId === "review-guardian" && (
        <>
          {/* Crystal heart shield */}
          <rect x="2" y="2" width="8" height="2" fill="#C77DFF" />
          <rect x="2" y="4" width="8" height="3" fill="#C77DFF" />
          <rect x="3" y="7" width="6" height="2" fill="#C77DFF" />
          <rect x="5" y="9" width="2" height="2" fill="#C77DFF" />
          <rect x="4" y="4" width="4" height="2" fill="#FF6EC7" />
          <rect x="5" y="6" width="2" height="1" fill="#FFD166" />
        </>
      )}
      {classId === "bug-hunter" && (
        <>
          {/* Pixel butterfly / bug */}
          <rect x="2" y="2" width="3" height="3" fill="#FF6EC7" />
          <rect x="7" y="2" width="3" height="3" fill="#FF6EC7" />
          <rect x="5" y="3" width="2" height="6" fill="#FFD166" />
          <rect x="2" y="6" width="3" height="2" fill="#C77DFF" />
          <rect x="7" y="6" width="3" height="2" fill="#C77DFF" />
        </>
      )}
      {classId === "all-rounder" && (
        <>
          {/* Pixel tiara / crown */}
          <rect x="2" y="3" width="2" height="2" fill="#FFD166" />
          <rect x="5" y="2" width="2" height="3" fill="#FFD166" />
          <rect x="8" y="3" width="2" height="2" fill="#FFD166" />
          <rect x="2" y="5" width="8" height="4" fill="#FFD166" />
          <rect x="3" y="6" width="1" height="1" fill="#FF6EC7" />
          <rect x="5" y="6" width="2" height="1" fill="#72EFDD" />
          <rect x="8" y="6" width="1" height="1" fill="#C77DFF" />
        </>
      )}
      {classId === "new-player" && (
        <>
          {/* Pixel sparkle coin */}
          <rect x="4" y="1" width="4" height="1" fill="#72EFDD" />
          <rect x="3" y="2" width="6" height="8" fill="#72EFDD" />
          <rect x="4" y="10" width="4" height="1" fill="#72EFDD" />
          <rect x="5" y="4" width="2" height="4" fill="#140B18" />
        </>
      )}
    </svg>
  );
}

/**
 * Collectible pixel gem/cartridge icon for the Inventory stage.
 */
export function PixelCartridgeIcon({ color }: { color: string }) {
  return (
    <svg
      viewBox="0 0 10 10"
      className="h-6 w-6 shrink-0"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="8" height="8" fill="#1E1124" />
      <rect x="1" y="1" width="8" height="1" fill={color} />
      <rect x="1" y="1" width="1" height="8" fill={color} />
      <rect x="8" y="1" width="1" height="8" fill={color} />
      <rect x="1" y="8" width="8" height="1" fill={color} />
      <rect x="3" y="3" width="4" height="3" fill={color} />
      <rect x="3" y="7" width="4" height="1" fill="#FFF0F6" />
    </svg>
  );
}
