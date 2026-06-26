// Inline SVG icons — ports of the icons() factory in the design prototype.
import React from "react";

const wrap = (children: React.ReactNode) => (
  <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const icons = {
  home: wrap([
    <rect key={1} x={2} y={2} width={5} height={5} rx={1} />,
    <rect key={2} x={9} y={2} width={5} height={5} rx={1} />,
    <rect key={3} x={2} y={9} width={5} height={5} rx={1} />,
    <rect key={4} x={9} y={9} width={5} height={5} rx={1} />,
  ]),
  ext1: wrap([
    <rect key={1} x={2} y={3} width={7} height={10} rx={1} />,
    <rect key={2} x={8} y={5} width={6} height={8} rx={1} fill="var(--surface)" />,
  ]),
  ext2: wrap([
    <line key={1} x1={2} y1={8} x2={14} y2={8} />,
    <circle key={2} cx={5} cy={8} r={1.6} fill="currentColor" />,
    <circle key={3} cx={10.5} cy={8} r={1.6} fill="currentColor" />,
  ]),
  ext3: wrap([
    <path key={1} d="M8 2.5 14 13 H2 Z" />,
    <line key={2} x1={8} y1={6.5} x2={8} y2={9.5} />,
    <circle key={3} cx={8} cy={11.2} r={0.6} fill="currentColor" />,
  ]),
  ext4: wrap([
    <circle key={1} cx={8} cy={8} r={6} />,
    <path key={2} d="M8 2 a6 6 0 0 1 0 12 Z" fill="currentColor" stroke="none" />,
  ]),
  ext5: wrap([
    <line key={1} x1={2} y1={4.5} x2={14} y2={4.5} />,
    <line key={2} x1={2} y1={8} x2={14} y2={8} />,
    <line key={3} x1={2} y1={11.5} x2={14} y2={11.5} />,
    <circle key={4} cx={11} cy={4.5} r={1.6} fill="var(--surface)" />,
    <circle key={5} cx={5} cy={8} r={1.6} fill="var(--surface)" />,
    <circle key={6} cx={10} cy={11.5} r={1.6} fill="var(--surface)" />,
  ]),
  ext6: wrap([<path key={1} d="M3 5 H12 l-2 -2 M13 11 H4 l2 2" />]),
  ext7: wrap([<path key={1} d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4 Z" />]),
  ext8: wrap([
    <path key={1} d="M8 2.5 V10 M5 7 l3 3 3 -3" />,
    <path key={2} d="M3 12.5 H13" />,
  ]),
  engine: wrap([
    <rect key={1} x={2.5} y={5} width={11} height={8} rx={1.5} />,
    <path key={2} d="M5.5 5 V3 H10.5 V5" />,
    <line key={3} x1={5.5} y1={8.5} x2={5.5} y2={9.5} />,
    <line key={4} x1={8} y1={8.5} x2={8} y2={9.5} />,
    <line key={5} x1={10.5} y1={8.5} x2={10.5} y2={9.5} />,
  ]),
};

export type IconKey = keyof typeof icons;
