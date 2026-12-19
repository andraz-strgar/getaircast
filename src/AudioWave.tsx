// Figma node 67:69 "Audio wave" — 120 glass bars (4px wide, 12px pitch, 2px radius) in a 1440×378 frame
// whose vertical centre sits 1px above the viewport's bottom edge... bars are centred in the frame, so the
// frame overhangs the bottom edge by 188px and only the upper part of each bar is visible (as in the design).
const HEIGHTS: ReadonlyArray<number> = [102,186,106,154,134,144,162,110,128,152,206,188,108,212,188,142,202,140,166,126,176,150,160,132,102,122,138,90,108,132,180,158,126,138,126,152,178,176,150,166,156,172,146,132,152,154,124,132,108,102,110,96,142,126,118,160,136,122,140,138,150,154,246,172,194,204,276,242,266,264,270,286,240,214,226,264,198,248,174,144,206,160,112,124,98,120,128,118,128,170,166,130,166,188,202,210,228,196,198,226,218,254,210,210,224,238,200,204,206,212,152,174,120,112,144,138,136,180,128,192];

export default function AudioWave({ paused = false }: { paused?: boolean }) {
  return (
    <div className={paused ? "audio-wave is-paused" : "audio-wave"} aria-hidden="true">
      {HEIGHTS.map((height, i) => (
        <span
          key={i}
          className="audio-wave-slot"
          style={
            {
              "--drop-dur": `${(0.85 + ((i * 41) % 24) / 20).toFixed(2)}s`,
              "--drop-delay": `${((i * 67) % 27) * 10}ms`,
              "--rise-dur": `${(0.6 + ((i * 31) % 16) / 20).toFixed(2)}s`,
              "--rise-delay": `${((i * 43) % 19) * 10}ms`,
            } as React.CSSProperties
          }
        >
          <span
            className="audio-wave-bar"
            style={
              {
                height: `${height}px`,
                "--dur": `${1.6 + ((i * 37) % 11) / 10}s`,
                "--delay": `${-((i * 53) % 17) / 10}s`,
                "--low": (0.6 + ((i * 29) % 7) / 25).toFixed(2),
              } as React.CSSProperties
            }
          />
        </span>
      ))}
    </div>
  );
}
