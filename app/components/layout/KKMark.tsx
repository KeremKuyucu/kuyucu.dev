/** KK monogram drawn as circuit traces; same shape as public/imgs/logo.png, in the current text color. */
export default function KKMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="95 147 326 218"
      fill="none"
      stroke="currentColor"
      strokeWidth="34"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {[0, 170].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M112 166V346" strokeLinecap="round" />
          <path d="M112 256H142L209 189M142 256L209 323" />
          <circle cx="223" cy="175" r="19.5" strokeWidth="17" />
          <circle cx="223" cy="337" r="19.5" strokeWidth="17" />
        </g>
      ))}
    </svg>
  );
}
