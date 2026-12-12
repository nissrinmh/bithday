import roseClocheUrl from '../assets/rose-cloche.png';

const DOME_SPARKLES = [
  { left: '43%', top: '48%', size: 12, delay: '0s' },
  { left: '54%', top: '44%', size: 10, delay: '0.7s' },
  { left: '48%', top: '58%', size: 13, delay: '1.3s' },
  { left: '38%', top: '61%', size: 9, delay: '0.4s' },
  { left: '57%', top: '65%', size: 11, delay: '1.8s' },
  { left: '44%', top: '71%', size: 10, delay: '1.0s' },
  { left: '61%', top: '41%', size: 9, delay: '2.2s' },
];

export default function RoseClocheDiorama() {
  return (
    <div className="cloche-diorama" aria-hidden="true">
      {/* Animated warm candle & dome aura behind the photorealistic 3D centerpiece */}
      <div className="cloche-candle-halo" />
      <div className="cloche-dome-aura" />
      <div className="cloche-floor-glow" />

      <img
        src={roseClocheUrl}
        alt=""
        className="cloche-photo"
        draggable={false}
      />

      {/* Twinkling fairy-light bokeh glints hovering in 3D inside the dome */}
      <div className="cloche-sparkles-layer">
        {DOME_SPARKLES.map((sp, i) => (
          <span
            key={i}
            className="cloche-sparkle"
            style={{
              left: sp.left,
              top: sp.top,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              animationDelay: sp.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
