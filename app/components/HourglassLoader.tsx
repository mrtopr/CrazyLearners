/**
 * From Uiverse.io by SouravBandyopadhyay - https://uiverse.io/SouravBandyopadhyay/rude-sloth-38
 * MIT License, Copyright (c) SouravBandyopadhyay (Sourav Bandyopadhyay)
 *
 * Scoped adaptation of the Uiverse "rude-sloth-38" hourglass loader.
 * Styles live in app/globals.css under .cl-hourglass-* to avoid collisions.
 */
export function HourglassLoader({ className = '' }: { className?: string }) {
  return (
    <div
      className={`cl-hourglass-background ${className}`.trim()}
      role="img"
      aria-label="Loading"
    >
      <div className="cl-hourglass-container">
        <div className="cl-hourglass-curves" />
        <div className="cl-hourglass-cap-top" />
        <div className="cl-hourglass-glass-top" />
        <div className="cl-hourglass-sand" />
        <div className="cl-hourglass-sand-stream" />
        <div className="cl-hourglass-cap-bottom" />
        <div className="cl-hourglass-glass" />
      </div>
    </div>
  );
}
