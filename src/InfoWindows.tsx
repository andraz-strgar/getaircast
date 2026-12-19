import { useState } from "react";
import { SUPPORT_EMAIL } from "./config";

const FEATURES = [
  {
    title: "Every speaker at once",
    body: "Pick any mix of AirPlay speakers and your Mac. They play together, in sync.",
    icon: "/assets/ed880c23f2b8973c.svg",
  },
  {
    title: "Volume for each room",
    body: "One master volume for the house, and a slider for every speaker.",
    icon: "/assets/cb2d1d041799b5d3.svg",
  },
  {
    title: "Sync volumes",
    body: "Lock every speaker to the master volume with one click.",
    icon: "/assets/3f4ff1a3b42fc3eb.svg",
  },
  {
    title: "Lives in the menu bar",
    body: "One click to open, out of the way the rest of the time.",
    icon: null,
  },
] as const;

const PRIVACY_SECTIONS = [
  {
    title: "What AirCast collects",
    body: "Say here what the app collects, if anything.",
  },
  {
    title: "What stays on your Mac",
    body: "Say here what never leaves the computer.",
  },
  {
    title: "This website",
    body: "Say here whether the site uses cookies or analytics.",
  },
  {
    title: "Contact",
    body: "Add an email address for privacy questions.",
  },
] as const;

const SUPPORT_QUESTIONS = [
  {
    question: "A speaker doesn’t show up",
    answer: "Make sure your Mac and speaker are on the same Wi-Fi network, and allow AirCast in System Settings → Privacy & Security → Local Network. If it still doesn't appear, wake the speaker or quit and reopen AirCast from the menu bar.",
  },
  {
    question: "The rooms are out of sync",
    answer: "Open AirCast Settings and make sure Keep speakers in sync is turned on — it aligns your Mac and AirPlay rooms with a short delay so everything plays together. If a speaker drifts after a Wi-Fi hiccup, toggle it off and back on to resync.",
  },
  {
    question: "Which Macs does it work on?",
    answer: "AirCast runs on Apple Silicon Macs (M1 and newer) with macOS 15 or later, and works with AirPlay and AirPlay 2 speakers like HomePod, Sonos, Apple TV, and AirPlay-compatible receivers.",
  },
  {
    question: "How do I remove AirCast?",
    answer: "Quit AirCast from the menu bar and drag AirCast from your Applications folder to the Trash. No background services or helpers are left behind.",
  },
] as const;

function MenuBarGlyph() {
  return (
    <span className="feature-bars" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export function FeaturesContent() {
  return (
    <div className="info-content">
      <h3 className="info-heading">MADE FOR EVERY ROOM</h3>
      <div className="feature-grid">
        {FEATURES.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <span className="feature-icon">
              {feature.icon ? (
                <img src={feature.icon} width={20} height={20} alt="" />
              ) : (
                <MenuBarGlyph />
              )}
            </span>
            <div className="feature-copy">
              <h4>{feature.title}</h4>
              <p>{feature.body}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PrivacyContent() {
  return (
    <div className="info-content">
      <h3 className="info-heading">PRIVACY</h3>
      <p className="privacy-note">
        Placeholder text. Replace with your real privacy details before launch.
      </p>
      {PRIVACY_SECTIONS.map((section) => (
        <section className="privacy-section" key={section.title}>
          <h4>{section.title}</h4>
          <p>{section.body}</p>
        </section>
      ))}
    </div>
  );
}

export function SupportContent() {
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  return (
    <div className="info-content">
      <h3 className="info-heading">SUPPORT</h3>
      <div className="faq-list">
        {SUPPORT_QUESTIONS.map((item, index) => {
          const open = openQuestion === item.question;
          return (
            <div className={index === 0 ? "faq-item" : "faq-item has-rule"} key={item.question}>
              <button
                type="button"
                className="faq-question"
                aria-expanded={open}
                onClick={() =>
                  setOpenQuestion((current) =>
                    current === item.question ? null : item.question,
                  )
                }
              >
                <span>{item.question}</span>
                <img
                  className={open ? "faq-chevron is-open" : "faq-chevron"}
                  src="/assets/2cf5a4e262694b43.svg"
                  width={16}
                  height={16}
                  alt=""
                />
              </button>
              {open ? <p className="faq-answer">{item.answer}</p> : null}
            </div>
          );
        })}
      </div>
      <p className="support-note">Still stuck? Write to us and we’ll help.</p>
      <a className="btn btn-solid" href={`mailto:${SUPPORT_EMAIL}`}>
        Email support
      </a>
    </div>
  );
}
