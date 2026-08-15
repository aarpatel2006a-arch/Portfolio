/**
 * Ambient environment — a warm editorial canvas.
 * Mostly flat by design: a very subtle warm light wash, a faint grid and a
 * whisper of grain. No particles, no drifting orbs — the background supports
 * the content without ever competing with it (and stays CPU-light).
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* faint warm light wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 46% at 84% 4%, rgba(176,141,87,0.10), transparent 70%)," +
            "radial-gradient(48% 42% at 8% 42%, rgba(36,54,77,0.05), transparent 70%)," +
            "radial-gradient(52% 44% at 72% 100%, rgba(176,141,87,0.07), transparent 70%)",
        }}
      />
      {/* fine grid */}
      <div className="grid-lines absolute inset-0" />
      {/* film grain */}
      <div className="noise absolute inset-0" />
    </div>
  );
}
