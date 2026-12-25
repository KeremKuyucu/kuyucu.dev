import React from "react";

/**
 * Three trace buses fanning out from the chip (left) to the pads (right).
 * All bends sit around x=300 so the SVG can be cropped on both sides
 * ("slice") at any width and the ends still meet their HTML neighbours.
 * Rows are 80px tall: pads are centred on y = 40, 120 and 200.
 */
const BUSES = [
  { live: "M0 96H272L328 40H600", side: ["M0 86H270L326 30H600", "M0 106H274L330 50H600"] },
  { live: "M0 120H600", side: ["M0 113H284L290 110H600", "M0 127H310L316 130H600"] },
  { live: "M0 144H272L328 200H600", side: ["M0 134H274L330 190H600", "M0 154H270L326 210H600"] },
];

export default function CircuitTraces({ active }: { active: number }) {
  return (
    <svg
      viewBox="0 0 600 240"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[240px] min-w-0 flex-1"
    >
      <g className="stroke-md-board-trace" strokeWidth="2">
        {BUSES.flatMap((bus) => [...bus.side, bus.live]).map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {/* Remounting on change restarts the fill */}
      <g key={active} className="stroke-md-board-live">
        <path d={BUSES[active].live} pathLength={100} strokeWidth="4" className="trace-live" />
        <path
          d={BUSES[active].live}
          pathLength={100}
          strokeWidth="4"
          strokeLinecap="round"
          className="trace-pulse stroke-md-board-on"
        />
      </g>
    </svg>
  );
}
