import { useEffect, useRef, useState } from "react";
import { GlassSwitch } from "./GlassSwitch";

function useCompactPreview() {
  const [compact, setCompact] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 899px)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 899px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return compact;
}

function previewIcons(compact: boolean) {
  return {
    live: compact ? "/assets/mobile/2fd5661e6d50c73b.svg" : "/assets/ceae486204494860.svg",
    skipBack: compact ? "/assets/mobile/dc5e3cb9bf3dfb8a.svg" : "/assets/c3735f012fd251b8.svg",
    pause: compact ? "/assets/mobile/70fc408e41137f7f.svg" : "/assets/8ce866e06180081e.svg",
    skipForward: compact ? "/assets/mobile/435f637d6d0bbab2.svg" : "/assets/ebad9cc0fc5f5107.svg",
    volume: compact ? "/assets/mobile/fbf8dd834101dcdb.svg" : "/assets/df1248cc63131606.svg",
    link: compact ? "/assets/mobile/b31443680bfb28ea.svg" : "/assets/8237b0af8bf887b4.svg",
    laptop: compact ? "/assets/mobile/2a85ca93c38f6d52.svg" : "/assets/6813137b6f7ba19a.svg",
    speakerOn: compact ? "/assets/mobile/aa023a0ef106b492.svg" : "/assets/ef2d17e1464fb4c8.svg",
    speakerOff: compact ? "/assets/mobile/20083c2fb4fbb179.svg" : "/assets/9af3ad60d7a6ca65.svg",
    office: compact ? "/assets/mobile/ce3aaa2f19f33203.svg" : "/assets/49b1c08e1f7a8094.svg",
    settings: compact ? "/assets/mobile/c9d063d699d0d89b.svg" : "/assets/d44f2493140ad012.svg",
    iconSize: compact ? 16.11 : 18,
    liveSize: compact ? 5.37 : 6,
    linkSize: compact ? 14.32 : 16,
    settingsSize: compact ? 14.32 : 16,
  };
}

type SpeakerKind = "mac" | "airplay";

type Speaker = {
  id: string;
  name: string;
  kind: SpeakerKind;
  icon: "laptop" | "speaker" | "office";
  on: boolean;
  volume: number;
  unlocked: boolean;
};

const TRACK_DURATION = 215;
const INITIAL_ELAPSED = 84;

const INITIAL_SPEAKERS: Speaker[] = [
  {
    id: "mac",
    name: "MacBook Pro",
    kind: "mac",
    icon: "laptop",
    on: true,
    volume: 62,
    unlocked: false,
  },
  {
    id: "living",
    name: "Living Room",
    kind: "airplay",
    icon: "speaker",
    on: true,
    volume: 62,
    unlocked: false,
  },
  {
    id: "kitchen",
    name: "Kitchen",
    kind: "airplay",
    icon: "speaker",
    on: true,
    volume: 62,
    unlocked: false,
  },
  {
    id: "bedroom",
    name: "Bedroom",
    kind: "airplay",
    icon: "speaker",
    on: false,
    volume: 62,
    unlocked: false,
  },
  {
    id: "office",
    name: "Office",
    kind: "airplay",
    icon: "office",
    on: false,
    volume: 62,
    unlocked: false,
  },
];

function speakerIcon(
  speaker: Speaker,
  icons: ReturnType<typeof previewIcons>,
) {
  if (speaker.icon === "laptop") return icons.laptop;
  if (speaker.icon === "office") return icons.office;
  return speaker.on ? icons.speakerOn : icons.speakerOff;
}

function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function subtitle(speaker: Speaker, sync: boolean) {
  if (!speaker.on) return "Not playing";
  if (sync && !speaker.unlocked) return `Synced · ${speaker.volume}%`;
  if (speaker.kind === "mac") return `This Mac · ${speaker.volume}%`;
  return `AirPlay · ${speaker.volume}%`;
}

export function Dropdown() {
  const compact = useCompactPreview();
  const icons = previewIcons(compact);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(INITIAL_ELAPSED);
  const [master, setMaster] = useState(62);
  const [sync, setSync] = useState(true);
  const [speakers, setSpeakers] = useState(INITIAL_SPEAKERS);
  const lastOnIds = useRef<string[]>(
    INITIAL_SPEAKERS.filter((speaker) => speaker.on).map((speaker) => speaker.id),
  );

  const onCount = speakers.filter((speaker) => speaker.on).length;
  const allOff = onCount === 0;

  useEffect(() => {
    const onIds = speakers.filter((speaker) => speaker.on).map((speaker) => speaker.id);
    if (onIds.length > 0) lastOnIds.current = onIds;
  }, [speakers]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setElapsed((current) => (current + delta) % TRACK_DURATION);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const setMasterVolume = (value: number) => {
    setMaster(value);
    if (!sync) return;
    setSpeakers((current) =>
      current.map((speaker) =>
        speaker.on && !speaker.unlocked ? { ...speaker, volume: value } : speaker,
      ),
    );
  };

  const toggleSync = () => {
    setSync((current) => {
      const next = !current;
      if (next) {
        setSpeakers((list) =>
          list.map((speaker) =>
            speaker.on ? { ...speaker, volume: master, unlocked: false } : speaker,
          ),
        );
      }
      return next;
    });
  };

  const toggleSpeaker = (id: string) => {
    setSpeakers((current) =>
      current.map((speaker) => {
        if (speaker.id !== id) return speaker;
        const on = !speaker.on;
        return {
          ...speaker,
          on,
          unlocked: false,
          volume: on && sync ? master : speaker.volume,
        };
      }),
    );
  };

  const unlockSpeaker = (id: string) => {
    setSpeakers((current) =>
      current.map((speaker) =>
        speaker.id === id ? { ...speaker, unlocked: true } : speaker,
      ),
    );
  };

  const setSpeakerVolume = (id: string, volume: number) => {
    setSpeakers((current) =>
      current.map((speaker) =>
        speaker.id === id
          ? { ...speaker, volume, unlocked: sync ? true : speaker.unlocked }
          : speaker,
      ),
    );
  };

  const handlePill = () => {
    if (!allOff) {
      lastOnIds.current = speakers
        .filter((speaker) => speaker.on)
        .map((speaker) => speaker.id);
      setSpeakers((current) => current.map((speaker) => ({ ...speaker, on: false })));
      return;
    }

    const restore = lastOnIds.current;
    setSpeakers((current) =>
      current.map((speaker) =>
        restore.includes(speaker.id)
          ? {
              ...speaker,
              on: true,
              unlocked: false,
              volume: sync ? master : speaker.volume,
            }
          : speaker,
      ),
    );
  };

  return (
    <section className="dropdown" aria-label="AirCast preview">
      <header className="dropdown-header">
        <h2>AirCast</h2>
        <p className="playing-pill">
          <img src={icons.live} width={icons.liveSize} height={icons.liveSize} alt="" />
          Playing on {onCount} speaker{onCount === 1 ? "" : "s"}
        </p>
      </header>

      <div className="now-playing">
        <div className="now-playing-top">
          <div className="artwork" aria-hidden="true" />
          <div className="track">
            <p className="track-title">Night Drive</p>
            <p className="track-artist">Luma · Afterglow</p>
          </div>
          <div className="transport">
            <button type="button" aria-label="Previous" onClick={() => setElapsed(0)}>
              <img src={icons.skipBack} width={icons.iconSize} height={icons.iconSize} alt="" />
            </button>
            <button
              type="button"
              className="play-btn"
              aria-label={playing ? "Pause" : "Play"}
              onClick={() => setPlaying((current) => !current)}
            >
              {playing ? (
                <img src={icons.pause} width={icons.iconSize} height={icons.iconSize} alt="" />
              ) : (
                <svg
                  viewBox="0 0 18 18"
                  width={icons.iconSize}
                  height={icons.iconSize}
                  aria-hidden="true"
                >
                  <path d="M6.2 4.1v9.8L14.4 9 6.2 4.1Z" fill="white" />
                </svg>
              )}
            </button>
            <button type="button" aria-label="Next" onClick={() => setElapsed(0)}>
              <img
                src={icons.skipForward}
                width={icons.iconSize}
                height={icons.iconSize}
                alt=""
              />
            </button>
          </div>
        </div>

        <div className="progress-row">
          <span>{formatTime(elapsed)}</span>
          <input
            className="glass-slider scrubber"
            type="range"
            min={0}
            max={TRACK_DURATION}
            step={0.1}
            value={elapsed}
            aria-label="Track progress"
            style={{ ["--fill" as string]: `${(elapsed / TRACK_DURATION) * 100}%` }}
            onChange={(event) => setElapsed(Number(event.target.value))}
          />
          <span>-{formatTime(TRACK_DURATION - elapsed)}</span>
        </div>
      </div>

      <div className="master-row">
        <img src={icons.volume} width={icons.iconSize} height={icons.iconSize} alt="" />
        <input
          className="glass-slider master-slider"
          type="range"
          min={0}
          max={100}
          value={master}
          aria-label="Master volume"
          style={{ ["--fill" as string]: `${master}%` }}
          onChange={(event) => setMasterVolume(Number(event.target.value))}
        />
        <span className="master-value">{master}</span>
        <button
          type="button"
          className={sync ? "sync-btn is-on" : "sync-btn"}
          aria-pressed={sync}
          aria-label="Sync all volumes"
          title="Sync all volumes"
          onClick={toggleSync}
        >
          <img src={icons.link} width={icons.linkSize} height={icons.linkSize} alt="" />
        </button>
      </div>

      <div className="speakers">
        <div className="speakers-head">
          <p>Speakers</p>
          <button type="button" className="speakers-pill" onClick={handlePill}>
            {allOff ? "Use last" : "Turn all off"}
          </button>
        </div>

        {speakers.map((speaker) => {
          const synced = sync && speaker.on && !speaker.unlocked;
          return (
            <div className="speaker-row" key={speaker.id}>
              <span className={speaker.on ? "speaker-icon is-on" : "speaker-icon"}>
                <img
                  src={speakerIcon(speaker, icons)}
                  width={icons.iconSize}
                  height={icons.iconSize}
                  alt=""
                />
              </span>
              <div className="speaker-details">
                <div className="speaker-name">
                  <p className={speaker.on ? undefined : "is-off"}>{speaker.name}</p>
                  <p className={speaker.on ? "speaker-sub" : "speaker-sub is-off"}>
                    {subtitle(speaker, sync)}
                  </p>
                </div>
                {speaker.on ? (
                  <input
                    className={
                      synced
                        ? "glass-slider speaker-slider is-synced"
                        : "glass-slider speaker-slider"
                    }
                    type="range"
                    min={0}
                    max={100}
                    value={speaker.volume}
                    aria-label={`${speaker.name} volume`}
                    style={{ ["--fill" as string]: `${speaker.volume}%` }}
                    onPointerDown={() => {
                      if (synced) unlockSpeaker(speaker.id);
                    }}
                    onChange={(event) =>
                      setSpeakerVolume(speaker.id, Number(event.target.value))
                    }
                  />
                ) : null}
              </div>
              <GlassSwitch
                checked={speaker.on}
                label={`${speaker.name} ${speaker.on ? "on" : "off"}`}
                onToggle={() => toggleSpeaker(speaker.id)}
              />
            </div>
          );
        })}
      </div>

      <footer className="dropdown-footer">
        <button type="button" className="settings-btn">
          <img
            src={icons.settings}
            width={icons.settingsSize}
            height={icons.settingsSize}
            alt=""
          />
          Settings
        </button>
        <button type="button" className="quit-btn">
          Quit
        </button>
      </footer>
    </section>
  );
}
