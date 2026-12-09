interface Props {
  colors: [string, string];
  size?: number;
  ring?: boolean;
  locked?: boolean;
  label?: string;
}

export function Planet({ colors, size = 120, ring, locked, label }: Props) {
  return (
    <div className={`planet ${locked ? 'locked' : ''}`} style={{ width: size, height: size }}>
      <div
        className="planet-ball"
        style={{ background: `radial-gradient(circle at 32% 28%, ${colors[0]}, ${colors[1]} 70%, #0b1033 120%)` }}
      >
        <span className="crater c1" />
        <span className="crater c2" />
        <span className="crater c3" />
      </div>
      {ring && <div className="planet-ring" style={{ borderColor: colors[0] }} />}
      {locked && <div className="planet-lock">🔒</div>}
      {label && <div className="planet-label">{label}</div>}
    </div>
  );
}
