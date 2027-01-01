import { useMemo } from "react";

// خلفية مائية متحركة: فقاعات + كتل ضوئية
export default function AquaBackground() {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        left: `${(i * 5.6 + (i % 3) * 4) % 100}%`,
        size: 10 + ((i * 7) % 34),
        duration: 14 + ((i * 5) % 16),
        delay: -((i * 3) % 20),
      })),
    [],
  );

  return (
    <div className="aqua-bg" aria-hidden="true">
      <div className="aqua-blob b1" />
      <div className="aqua-blob b2" />
      <div className="aqua-blob b3" />
      <div className="aqua-bubbles">
        {bubbles.map((b, i) => (
          <span
            key={i}
            className="aqua-bubble"
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
              animationDuration: `${b.duration}s`,
              animationDelay: `${b.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
