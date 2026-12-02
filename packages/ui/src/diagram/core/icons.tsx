import React from "react";

/**
 * 24x24 单色线条图标集合（adapted from Tabler Icons via diagram-design primitive-icons, MIT）。
 * 所有图标使用 currentColor 与 strokeWidth=1.5，自动跟随 @hulianui/tokens 明暗皮肤。
 */
export const DIAGRAM_ICON_PATHS = {
  // Compute
  laptop: [
    "M3 19l18 0",
    "M5 7a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1l0 -8",
  ],
  phone: [
    "M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14",
    "M11 4h2",
    "M12 17v.01",
  ],
  desktop: [
    "M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10",
    "M7 20h10",
    "M9 16v4",
    "M15 16v4",
  ],
  server: [
    "M3 7a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3",
    "M3 15a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3l0 -2",
    "M7 8l0 .01",
    "M7 16l0 .01",
  ],
  container: [
    "M12 3l8 4.5l0 9l-8 4.5l-8 -4.5l0 -9l8 -4.5",
    "M12 12l8 -4.5",
    "M12 12l0 9",
    "M12 12l-8 -4.5",
  ],
  vm: [
    "M21 16v-8a2 2 0 0 0 -1 -1.73l-7 -4a2 2 0 0 0 -2 0l-7 4a2 2 0 0 0 -1 1.73v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7 -4a2 2 0 0 0 1 -1.73",
    "M12 22v-10",
    "M12 12l8.73 -5.04",
    "M3.27 6.96l8.73 5.04",
  ],
  cpu: [
    "M5 5m0 1a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1z",
    "M9 9h6v6h-6z",
    "M9 3v2",
    "M15 3v2",
    "M9 19v2",
    "M15 19v2",
    "M3 9h2",
    "M3 15h2",
    "M19 9h2",
    "M19 15h2",
  ],
  // People & Agents
  user: [
    "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0",
    "M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2",
  ],
  users: [
    "M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",
    "M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2",
    "M16 3.13a4 4 0 0 1 0 7.75",
    "M21 21v-2a4 4 0 0 0 -3 -3.85",
  ],
  admin: [
    "M6 21v-2a4 4 0 0 1 4 -4h2",
    "M22 16c0 4 -2.5 6 -3.5 6s-3.5 -2 -3.5 -6c1 0 2.5 -.5 3.5 -1.5c1 1 2.5 1.5 3.5 1.5",
    "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0",
  ],
  robot: [
    "M6 6a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2l0 -4",
    "M12 2v2",
    "M9 12v9",
    "M15 12v9",
    "M5 16l4 -2",
    "M15 14l4 2",
    "M9 18h6",
  ],
  // Network & Cloud
  cloud: [
    "M6.657 18c-2.572 0 -4.657 -2.007 -4.657 -4.483c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.913 0 3.464 1.56 3.464 3.486c0 1.927 -1.551 3.487 -3.465 3.487h-11.878",
  ],
  internet: [
    "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0",
    "M3.6 9h16.8",
    "M3.6 15h16.8",
    "M11.5 3a17 17 0 0 0 0 18",
    "M12.5 3a17 17 0 0 1 0 18",
  ],
  gateway: [
    "M4 6h16",
    "M4 18h16",
    "M12 3v18",
    "M7 10l-3 2l3 2",
    "M17 10l3 2l-3 2",
  ],
  router: [
    "M3 13m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z",
    "M17 17l0 .01",
    "M13 17l0 .01",
    "M15 13l0 -2",
    "M11.75 8.75a4 4 0 0 1 6.5 0",
  ],
  webhook: [
    "M4.876 13.61a4 4 0 1 0 6.124 3.39h6",
    "M15.066 20.502a4 4 0 1 0 1.934 -7.502c-.706 0 -1.424 .179 -2 .5l-3 -5.5",
    "M16 8a4 4 0 1 0 -8 0c0 1.506 .77 2.818 2 3.5l-3 5.5",
  ],
  // Data & Storage
  database: [
    "M12 6m-8 0a8 3 0 1 0 16 0a8 3 0 1 0 -16 0",
    "M4 6v6a8 3 0 0 0 16 0v-6",
    "M4 12v6a8 3 0 0 0 16 0v-6",
  ],
  cache: [
    "M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11",
  ],
  queue: [
    "M4 6h16",
    "M4 10h16",
    "M4 14h16",
    "M4 18h10",
    "M18 16l2 2l-2 2",
  ],
  bucket: [
    "M4 7h16",
    "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12",
    "M9 7v-3h6v3",
  ],
  file: [
    "M14 3v4a1 1 0 0 0 1 1h4",
    "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z",
  ],
  // Security & Governance
  shield: [
    "M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3",
  ],
  lock: [
    "M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z",
    "M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0",
    "M8 11v-4a4 4 0 1 1 8 0v4",
  ],
  key: [
    "M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z",
  ],
  // Dev & Ops
  code: [
    "M7 8l-4 4l4 4",
    "M17 8l4 4l-4 4",
    "M14 4l-4 16",
  ],
  terminal: [
    "M5 7l5 5l-5 5",
    "M12 19l7 0",
  ],
  git: [
    "M7 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
    "M7 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
    "M17 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
    "M7 8v8",
    "M9 18h4a4 4 0 0 0 4 -4",
  ],
  api: [
    "M4 13h5",
    "M12 16v-8h3a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-3",
    "M20 8v8",
    "M9 16v-5.5a2.5 2.5 0 0 0 -5 0v5.5",
  ],
  analytics: [
    "M3 19h18",
    "M5 15l4 -4l4 3l6 -7",
  ],
  mail: [
    "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z",
    "M3 7l9 6l9 -6",
  ],
  search: [
    "M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0",
    "M21 21l-6 -6",
  ],
  alert: [
    "M12 9v4",
    "M12 16v.01",
    "M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z",
  ],
  check: [
    "M5 12l5 5l10 -10",
  ],
  // Platform / Infra silhouettes
  kubernetes: [
    "M12 3l7.5 4.33v8.66l-7.5 4.33l-7.5 -4.33v-8.66z",
    "M12 8v8",
    "M8.5 10l7 4",
    "M15.5 10l-7 4",
  ],
  docker: [
    "M3 13h18c-.5 4 -3.5 7 -9 7c-5 0 -8 -3 -9 -7z",
    "M7 10h3v3h-3z",
    "M11 10h3v3h-3z",
    "M11 6h3v3h-3z",
    "M15 10h3v3h-3z",
  ],
} as const;

export type DiagramIconName = keyof typeof DIAGRAM_ICON_PATHS;

export interface DiagramIconProps {
  name: DiagramIconName;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
}

/**
 * 在 SVG 内部渲染装饰性图标（强制 aria-hidden="true"，不干扰读屏树）。
 */
export function DiagramIcon({
  name,
  x = 0,
  y = 0,
  size = 16,
  color = "currentColor",
}: DiagramIconProps): React.JSX.Element {
  const paths = DIAGRAM_ICON_PATHS[name];
  const scale = size / 24;
  return (
    <g
      aria-hidden="true"
      transform={`translate(${x}, ${y}) scale(${scale.toFixed(4)})`}
      fill="none"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths.map((d, idx) => (
        <path key={idx} d={d} />
      ))}
    </g>
  );
}
