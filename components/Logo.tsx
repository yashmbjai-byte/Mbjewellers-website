export default function Logo({ light = false }: { light?: boolean }) {
  const gold = light ? "#e8c877" : "#a67c2e";
  return (
    <span className="logo" aria-label="M.B.Jewellers">
      <svg viewBox="0 0 100 46" className="lotus" aria-hidden="true">
        <g fill="none" stroke={gold} strokeWidth="2.4" strokeLinecap="round">
          <path d="M50 6 C56 16 56 28 50 38 C44 28 44 16 50 6Z" fill={gold} fillOpacity=".25"/>
          <path d="M30 14 C40 18 46 27 48 38 C37 36 30 27 30 14Z" fill={gold} fillOpacity=".18"/>
          <path d="M70 14 C60 18 54 27 52 38 C63 36 70 27 70 14Z" fill={gold} fillOpacity=".18"/>
          <path d="M14 26 C26 26 38 32 46 40 C33 42 20 37 14 26Z"/>
          <path d="M86 26 C74 26 62 32 54 40 C67 42 80 37 86 26Z"/>
        </g>
      </svg>
      <span className="logo-mb" style={{ color: gold }}>MB</span>
      <span className="logo-name">M.B.Jewellers</span>
      <span className="logo-rule" aria-hidden="true">◆</span>
    </span>
  );
}
