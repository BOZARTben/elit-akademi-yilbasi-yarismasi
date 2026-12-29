import React from 'react';

// Sabit, hafif 26 kar tanesi — render sırasında yeniden hesaplanmaz, CPU'yu yormaz
const FLAKES = Array.from({ length: 26 }, (_, i) => {
  const left = ((i * 37 + 11) % 98) + 1;
  const size = 2.5 + (i % 4) * 1.1;
  const duration = 11 + (i % 7) * 2.1;
  const delay = -((i * 1.7) % duration);
  const opacity = 0.16 + (i % 5) * 0.065;
  const drift = i % 2 === 0 ? 16 + (i % 4) * 6 : -(16 + (i % 4) * 6);
  return { id: i, left, size, duration, delay, opacity, drift };
});

export default function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowflake-dot"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            '--drift': `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
