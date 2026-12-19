type GlassSwitchProps = {
  checked: boolean;
  label: string;
  onToggle: () => void;
};

export function GlassSwitch({ checked, label, onToggle }: GlassSwitchProps) {
  return (
    <button
      type="button"
      className={checked ? "glass-switch is-on" : "glass-switch"}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === " ") {
          event.preventDefault();
          onToggle();
        }
      }}
    >
      <span className="glass-switch-shell" />
      <span className="glass-switch-glow" />
      <span className="glass-switch-track" />
      <span className="glass-switch-thumb" />
    </button>
  );
}
