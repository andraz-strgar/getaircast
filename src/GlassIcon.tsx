import { useId } from "react";

export type GlassIconKind = "readme" | "features" | "privacy" | "support" | "dmg";

// Exact Figma cornerSmoothing=0.6 continuous squircle (r=16 on 64x64, r=0.25 normalized)
const SQUIRCLE_CLIP_NORM =
  "M 0.6 0 C 0.74 0, 0.81 0, 0.8635 0.0272 A 0.25 0.25 0 0 1 0.9728 0.1365 C 1 0.19, 1 0.26, 1 0.4 L 1 0.6 C 1 0.74, 1 0.81, 0.9728 0.8635 A 0.25 0.25 0 0 1 0.8635 0.9728 C 0.81 1, 0.74 1, 0.6 1 L 0.4 1 C 0.26 1, 0.19 1, 0.1365 0.9728 A 0.25 0.25 0 0 1 0.0272 0.8635 C 0 0.81, 0 0.74, 0 0.6 L 0 0.4 C 0 0.26, 0 0.19, 0.0272 0.1365 A 0.25 0.25 0 0 1 0.1365 0.0272 C 0.19 0, 0.26 0, 0.4 0 Z";

const SQUIRCLE_RIM_64 =
  "M 38.7 0.5 C 47.3808 0.5, 51.7212 0.5, 55.0369 2.1894 A 15.5 15.5 0 0 1 61.8106 8.9631 C 63.5 12.2788, 63.5 16.6192, 63.5 25.3 L 63.5 38.7 C 63.5 47.3808, 63.5 51.7212, 61.8106 55.0369 A 15.5 15.5 0 0 1 55.0369 61.8106 C 51.7212 63.5, 47.3808 63.5, 38.7 63.5 L 25.3 63.5 C 16.6192 63.5, 12.2788 63.5, 8.9631 61.8106 A 15.5 15.5 0 0 1 2.1894 55.0369 C 0.5 51.7212, 0.5 47.3808, 0.5 38.7 L 0.5 25.3 C 0.5 16.6192, 0.5 12.2788, 2.1894 8.9631 A 15.5 15.5 0 0 1 8.9631 2.1894 C 12.2788 0.5, 16.6192 0.5, 25.3 0.5 Z";

const SHIELD_PATH =
  "M32 24C30 25.4 27.4 26 25 26V32C25 36 28.2 38.6 32 40C35.8 38.6 39 36 39 32V26C36.6 26 34 25.4 32 24Z";

const QUESTION_PATH =
  "M30.4369 34.6271V34.4098C30.4411 33.6641 30.5072 33.0696 30.635 32.6264C30.7671 32.1832 30.9589 31.8253 31.2103 31.5526C31.4617 31.2798 31.7643 31.0327 32.118 30.8111C32.3822 30.6406 32.6187 30.4638 32.8275 30.2805C33.0363 30.0973 33.2025 29.8949 33.3261 29.6733C33.4497 29.4474 33.5115 29.196 33.5115 28.919C33.5115 28.625 33.4411 28.3672 33.3005 28.1456C33.1599 27.924 32.9703 27.7536 32.7316 27.6342C32.4972 27.5149 32.2373 27.4553 31.9518 27.4553C31.6748 27.4553 31.4127 27.517 31.1656 27.6406C30.9184 27.7599 30.716 27.9389 30.5583 28.1776C30.4007 28.4119 30.3154 28.7038 30.3026 29.0533H27.6947C27.716 28.201 27.9205 27.4979 28.3083 26.9439C28.6961 26.3857 29.2096 25.9702 29.8488 25.6974C30.488 25.4205 31.1933 25.282 31.9646 25.282C32.8126 25.282 33.5626 25.4226 34.2146 25.7038C34.8666 25.9808 35.3779 26.3835 35.7487 26.9119C36.1194 27.4403 36.3048 28.0774 36.3048 28.8232C36.3048 29.3217 36.2217 29.7649 36.0555 30.1527C35.8936 30.5362 35.6656 30.8771 35.3715 31.1754C35.0775 31.4695 34.7302 31.7358 34.3296 31.9744C33.993 32.1747 33.716 32.3835 33.4987 32.6009C33.2856 32.8182 33.1258 33.0696 33.0193 33.3551C32.917 33.6406 32.8637 33.9922 32.8595 34.4098V34.6271H30.4369ZM31.7025 38.718C31.2764 38.718 30.912 38.5689 30.6095 38.2706C30.3112 37.968 30.1642 37.6058 30.1684 37.184C30.1642 36.7663 30.3112 36.4084 30.6095 36.1101C30.912 35.8118 31.2764 35.6626 31.7025 35.6626C32.1073 35.6626 32.4632 35.8118 32.77 36.1101C33.0768 36.4084 33.2323 36.7663 33.2366 37.184C33.2323 37.4652 33.1578 37.723 33.0129 37.9574C32.8722 38.1875 32.6869 38.3729 32.4568 38.5135C32.2267 38.6499 31.9752 38.718 31.7025 38.718Z";

const FOLDER_BACK_PATH =
  "M16 16H26C27.5 16 28.6 16.6 29.5 17.8L31.2 20H48C50.2 20 52 21.8 52 24V44C52 46.2 50.2 48 48 48H16C13.8 48 12 46.2 12 44V20C12 17.8 13.8 16 16 16Z";

export function GlassIcon({
  kind,
  size = 64,
}: {
  kind: GlassIconKind;
  size?: number;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `gi-clip-${uid}`;
  const rimId = `gi-rim-${uid}`;
  const shadowId = `gi-sh-${uid}`;
  const gradAId = `gi-ga-${uid}`;
  const gradBId = `gi-gb-${uid}`;

  const blurPx = size * (4 / 64);

  return (
    <span
      className="glass-icon-tile"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.25,
        clipPath: `url(#${clipId})`,
        WebkitBackdropFilter: `blur(${blurPx}px) saturate(118%) brightness(1.03)`,
        backdropFilter: `blur(${blurPx}px) saturate(118%) brightness(1.03)`,
      }}
    >
      <svg
        className="glass-icon-svg"
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={SQUIRCLE_CLIP_NORM} />
          </clipPath>

          <linearGradient
            id={rimId}
            x1="0"
            y1="0"
            x2="64"
            y2="64"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.92" />
            <stop offset="16%" stopColor="white" stopOpacity="0.54" />
            <stop offset="42%" stopColor="white" stopOpacity="0.08" />
            <stop offset="58%" stopColor="white" stopOpacity="0.08" />
            <stop offset="84%" stopColor="white" stopOpacity="0.48" />
            <stop offset="100%" stopColor="white" stopOpacity="0.88" />
          </linearGradient>

          <filter
            id={shadowId}
            x="4"
            y="8"
            width="56"
            height="52"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feColorMatrix
              in="SourceAlpha"
              type="matrix"
              values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              result="hardAlpha"
            />
            <feOffset dy="2" />
            <feGaussianBlur stdDeviation="3" />
            <feComposite in2="hardAlpha" operator="out" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.1 0 0 0 0 0.1 0 0 0 0 0.2 0 0 0 0.14 0"
            />
            <feBlend
              mode="normal"
              in2="BackgroundImageFix"
              result="effect1_dropShadow"
            />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="effect1_dropShadow"
              result="shape"
            />
          </filter>

          {kind === "features" ? (
            <>
              <linearGradient
                id={gradAId}
                x1="32"
                y1="16"
                x2="32"
                y2="48"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" stopOpacity="0.5" />
                <stop offset="1" stopColor="white" stopOpacity="0.35" />
              </linearGradient>
              <linearGradient
                id={gradBId}
                x1="32"
                y1="24"
                x2="32"
                y2="48"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" stopOpacity="0.95" />
                <stop offset="1" stopColor="white" stopOpacity="0.7" />
              </linearGradient>
            </>
          ) : kind === "dmg" ? (
            <linearGradient
              id={gradAId}
              x1="32"
              y1="18"
              x2="32"
              y2="46"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="white" stopOpacity="0.5" />
              <stop offset="1" stopColor="white" stopOpacity="0.28" />
            </linearGradient>
          ) : (
            <linearGradient
              id={gradAId}
              x1="32"
              y1="13"
              x2="32"
              y2="51"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="white" stopOpacity="0.5" />
              <stop offset="1" stopColor="white" stopOpacity="0.28" />
            </linearGradient>
          )}
        </defs>

        {/* Directional -45° glass specular rim following exact iOS 60% squircle */}
        <path
          d={SQUIRCLE_RIM_64}
          stroke={`url(#${rimId})`}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />

        {kind === "readme" ? (
          <>
            <g filter={`url(#${shadowId})`}>
              <rect
                x="17"
                y="13"
                width="30"
                height="38"
                rx="6"
                fill={`url(#${gradAId})`}
              />
              <rect
                x="17.375"
                y="13.375"
                width="29.25"
                height="37.25"
                rx="5.625"
                stroke="white"
                strokeOpacity="0.85"
                strokeWidth="0.75"
              />
            </g>
            <rect x="24" y="26" width="16" height="2" rx="1" fill="white" fillOpacity="0.95" />
            <rect x="24" y="31" width="16" height="2" rx="1" fill="white" fillOpacity="0.95" />
            <rect x="24" y="36" width="16" height="2" rx="1" fill="white" fillOpacity="0.95" />
          </>
        ) : null}

        {kind === "privacy" ? (
          <>
            <g filter={`url(#${shadowId})`}>
              <rect
                x="17"
                y="13"
                width="30"
                height="38"
                rx="6"
                fill={`url(#${gradAId})`}
              />
              <rect
                x="17.375"
                y="13.375"
                width="29.25"
                height="37.25"
                rx="5.625"
                stroke="white"
                strokeOpacity="0.85"
                strokeWidth="0.75"
              />
            </g>
            <path d={SHIELD_PATH} fill="white" fillOpacity="0.95" />
          </>
        ) : null}

        {kind === "support" ? (
          <>
            <g filter={`url(#${shadowId})`}>
              <rect
                x="17"
                y="13"
                width="30"
                height="38"
                rx="6"
                fill={`url(#${gradAId})`}
              />
              <rect
                x="17.375"
                y="13.375"
                width="29.25"
                height="37.25"
                rx="5.625"
                stroke="white"
                strokeOpacity="0.85"
                strokeWidth="0.75"
              />
            </g>
            <path d={QUESTION_PATH} fill="white" fillOpacity="0.95" />
          </>
        ) : null}

        {kind === "features" ? (
          <>
            <g filter={`url(#${shadowId})`}>
              <path d={FOLDER_BACK_PATH} fill={`url(#${gradAId})`} />
            </g>
            <rect
              x="12"
              y="24"
              width="40"
              height="24"
              rx="5"
              fill={`url(#${gradBId})`}
            />
            <rect
              x="12.375"
              y="24.375"
              width="39.25"
              height="23.25"
              rx="4.625"
              stroke="white"
              strokeOpacity="0.85"
              strokeWidth="0.75"
            />
          </>
        ) : null}

        {kind === "dmg" ? (
          <>
            <g filter={`url(#${shadowId})`}>
              <rect
                x="12"
                y="18"
                width="40"
                height="28"
                rx="8"
                fill={`url(#${gradAId})`}
              />
              <rect
                x="12.375"
                y="18.375"
                width="39.25"
                height="27.25"
                rx="7.625"
                stroke="white"
                strokeOpacity="0.85"
                strokeWidth="0.75"
              />
            </g>
            <rect x="21" y="28" width="4" height="8" rx="2" fill="white" fillOpacity="0.95" />
            <rect x="27" y="25" width="4" height="14" rx="2" fill="white" fillOpacity="0.95" />
            <rect x="33" y="25" width="4" height="14" rx="2" fill="white" fillOpacity="0.95" />
            <rect x="39" y="28" width="4" height="8" rx="2" fill="white" fillOpacity="0.95" />
            <circle cx="45" cy="39" r="2" fill="#00E004" />
          </>
        ) : null}
      </svg>
    </span>
  );
}
