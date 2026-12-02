/**
 * Original SVG coquette diary stickers & hand-drawn doodles
 * inspired by bullet-journal stationery (ribbon bows, tulips, washi polaroids).
 */

export function CoquetteBow({ className = "h-12 w-16" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 40"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {/* Left loop */}
      <path
        d="M28 19 C18 6, 4 10, 6 20 C8 30, 20 26, 28 21 Z"
        fill="#F6CFD9"
        stroke="#4A332D"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Right loop */}
      <path
        d="M36 19 C46 6, 60 10, 58 20 C56 30, 44 26, 36 21 Z"
        fill="#F6CFD9"
        stroke="#4A332D"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Left tail */}
      <path
        d="M28 22 L16 36 L22 36 L30 23 Z"
        fill="#F3B8C8"
        stroke="#4A332D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Right tail */}
      <path
        d="M36 22 L48 36 L42 36 L34 23 Z"
        fill="#F3B8C8"
        stroke="#4A332D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Center knot */}
      <circle
        cx="32"
        cy="20"
        r="5.5"
        fill="#E89CB2"
        stroke="#4A332D"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function CoquetteTulip({ className = "h-10 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 42"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M16 20 L16 39"
        stroke="#5C8354"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M16 32 C10 30, 8 25, 11 23 C14 25, 15 28, 16 32 Z"
        fill="#8FB383"
        stroke="#4A332D"
        strokeWidth="1.6"
      />
      <path
        d="M16 34 C22 32, 24 27, 21 25 C18 27, 17 30, 16 34 Z"
        fill="#8FB383"
        stroke="#4A332D"
        strokeWidth="1.6"
      />
      <path
        d="M9 11 C9 20, 23 20, 23 11 L20 6 L16 10 L12 6 Z"
        fill="#F4A9BE"
        stroke="#4A332D"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CoquettePolaroidAvatar({
  avatarUrl,
  username,
  size = 96,
}: {
  avatarUrl: string;
  username: string;
  size?: number;
}) {
  return (
    <div className="relative inline-flex flex-col items-center">
      {/* Pink gingham washi tape at top */}
      <div
        aria-hidden="true"
        className="diary-washi -mb-2.5 z-10 h-5 w-16 rotate-[-2deg] border border-[#4A332D]/50"
      />
      <div className="rotate-[-1.5deg] border-2 border-[#4A332D] bg-[#FFFDF9] p-2 pb-4 shadow-[3px_4px_0_rgba(74,51,45,0.2)]">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={`${username} avatar`}
            width={size}
            height={size}
            className="border border-[#4A332D]/40 object-cover"
            style={{ width: size, height: size }}
          />
        ) : (
          <div
            className="flex items-center justify-center border border-[#4A332D]/40 bg-[#F8DDE4] font-bold text-[#4A332D]"
            style={{ width: size, height: size }}
          >
            ♡
          </div>
        )}
      </div>
    </div>
  );
}
