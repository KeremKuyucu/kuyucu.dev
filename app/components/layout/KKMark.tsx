// Stem, two arms, then the drilled pads (wound the other way so they cut through).
const K_PATH =
  "M44 22L44 222A22 22 0 0 1 0 222L0 22A22 22 0 0 1 44 22Z" +
  "M12.44 106.44L112.44 6.44A22 22 0 0 1 143.56 37.56L43.56 137.56A22 22 0 0 1 12.44 106.44Z" +
  "M43.56 106.44L143.56 206.44A22 22 0 0 1 112.44 237.56L12.44 137.56A22 22 0 0 1 43.56 106.44Z" +
  "M118 22a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z" +
  "M118 222a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z";

/** KK monogram drawn as circuit traces; same shape as docs/brand/kk-logo.svg, in the current text color. */
export default function KKMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 326 244"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d={K_PATH} />
      <path d={K_PATH} transform="translate(176 0)" />
    </svg>
  );
}
