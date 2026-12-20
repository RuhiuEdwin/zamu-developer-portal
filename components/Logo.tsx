// The Zamu logo, as on zamu.co.ke: a saffron Z on an ink rounded square, with the lowercase wordmark. One component so every screen draws it the same.
export function Logo({ size = 32, word = true, onDark = false }: { size?: number; word?: boolean; onDark?: boolean }) {
  return (
    <span className={`logo${onDark ? ' on-dark' : ''}`} aria-label="Zamu" role="img">
      <span
        className="mark"
        aria-hidden="true"
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), fontSize: Math.round(size * 0.56) }}
      >
        Z
      </span>
      {word ? (
        <span className="word" aria-hidden="true" style={{ fontSize: Math.round(size * 0.62) }}>
          zamu
        </span>
      ) : null}
    </span>
  );
}
