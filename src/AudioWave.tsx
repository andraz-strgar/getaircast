// Figma node 48:279 "Audio wave" — desktop-only animated equalizer at the bottom edge.
// Each entry: [fill alpha 0-255, bar height px]. Bars are centred on the viewport's bottom edge
// (as in the design), so only their upper halves are visible.
const BARS: ReadonlyArray<readonly [number, number]> = [[79,243],[94,354],[97,377],[87,305],[71,167],[66,126],[82,246],[87,297],[84,274],[74,197],[64,99],[66,121],[71,171],[74,181],[71,159],[66,119],[59,71],[64,112],[69,145],[71,161],[69,150],[64,112],[61,84],[69,149],[74,199],[77,213],[74,182],[64,110],[66,117],[74,197],[79,240],[79,231],[71,173],[61,85],[69,139],[74,200],[77,216],[74,188],[66,129],[61,76],[66,130],[69,159],[69,157],[66,132],[61,94],[61,85],[66,120],[69,144],[69,149],[66,131],[61,87],[64,114],[74,182],[79,230],[79,234],[71,179],[59,72],[74,195],[87,305],[94,351],[89,309],[74,188],[64,111],[82,259],[92,344],[92,341],[82,257],[66,129],[66,135],[77,221],[82,247],[77,218],[69,153],[61,80],[66,119],[69,159],[71,171],[69,157],[66,118],[61,76]];

export default function AudioWave({ paused = false }: { paused?: boolean }) {
  return (
    <div className={paused ? "audio-wave is-paused" : "audio-wave"} aria-hidden="true">
      {BARS.map(([alpha, height], i) => (
        <span
          key={i}
          className="audio-wave-bar"
          style={
            {
              height: `${height}px`,
              background: `rgba(255, 255, 255, ${(alpha / 255).toFixed(3)})`,
              "--i": i,
              "--dur": `${1.6 + ((i * 37) % 11) / 10}s`,
              "--delay": `${-((i * 53) % 17) / 10}s`,
              "--low": (0.45 + ((i * 29) % 7) / 20).toFixed(2),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
