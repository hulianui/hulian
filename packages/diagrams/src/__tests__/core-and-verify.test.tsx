import { render, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ArchitectureDiagram,
  computeFanOffsets,
  containsWideScript,
  estimateTextWidth,
  exportDiagramToSvgString,
  pointsToRoundedOrthogonalPath,
  resolveTokens,
  snap4,
  verifyDiagramSvg,
} from "../index";

describe("core tokens, geometry & verification engine", () => {
  it("maps editorial tokens to @hulianui/tokens CSS variables with fallbacks", () => {
    const editorial = resolveTokens("editorial");
    expect(editorial.paper).toContain("var(--color-bg");
    expect(editorial.ink).toContain("var(--color-foreground");
    expect(editorial.accent).toContain("var(--color-primary");
    expect(editorial.fontSans).toContain("var(--hl-font-sans");
    expect(editorial.fontMono).toContain("var(--hl-font-mono");
    expect(editorial.fontSerif).toContain("var(--hl-font-serif");
  });

  it("computes per-character width budget across mixed CJK and Latin", () => {
    expect(containsWideScript("订单服务 v2.1")).toBe(true);
    expect(containsWideScript("Order API v2.1")).toBe(false);
    // 2 wide chars (2.0em) + 5 narrow chars (3.0em) = 5.0em * 12px = 60px
    const mixedW = estimateTextWidth("订单 v2.1", 12, "sans");
    expect(mixedW).toBeCloseTo(60, 1);
  });

  it("fans multiple connectors evenly along an edge with safe spacing", () => {
    const offsets = computeFanOffsets(80, 3);
    expect(offsets).toHaveLength(3);
    expect(offsets[1]! - offsets[0]!).toBeGreaterThanOrEqual(12);
    expect(offsets[2]! - offsets[1]!).toBeGreaterThanOrEqual(12);
    expect(snap4(13)).toBe(12);
    expect(snap4(14)).toBe(16);
  });

  it("produces strictly rounded orthogonal SVG paths with quarter-arc elbows", () => {
    const d = pointsToRoundedOrthogonalPath(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 80 },
      ],
      8,
    );
    expect(d).toContain("A 8.0 8.0");
    expect(d).toMatch(/^M 0 0 /);
  });

  it("supports step motion controls, terminal/sketchy variants, and standalone SVG export", () => {
    const { container, getByText } = render(
      <ArchitectureDiagram
        title="Payment Pipeline"
        skin="editorial"
        variant="dots"
        motion="step"
        nodes={[
          { id: "a", label: "Gateway", sublabel: "https:443", tag: "EDGE", icon: "gateway" },
          { id: "b", label: "Ledger", sublabel: "pg:5432", tag: "DB", treatment: "focal", icon: "database" },
        ]}
        edges={[{ from: "a", to: "b", label: "COMMIT", tone: "accent" }]}
        legend={[
          { label: "Core Path", tone: "accent", shape: "line" },
          { label: "Database", tone: "store", shape: "box" },
        ]}
        callouts={[{ text: "Idempotent write boundary" }]}
        summaryCards={[
          { label: "LATENCY", title: "14ms p99", description: "Measured across regions", accent: true },
          { label: "DURABILITY", title: "Sync WAL", description: "Zero data loss RPO" },
          { label: "OWNERSHIP", title: "Core Fin", description: "On-call rotation A" },
        ]}
      />,
    );

    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(svg).toBeTruthy();

    const report = verifyDiagramSvg(svg);
    expect(report.errors).toEqual([]);
    expect(report.ok).toBe(true);

    // Step controls work without breaking static render
    fireEvent.click(getByText("Next"));
    expect(getByText("1/2")).toBeTruthy();

    // Pure browser SVG serialization
    const exported = exportDiagramToSvgString(svg, { inlineComputedStyles: false });
    expect(exported).toContain("<svg");
    expect(exported).toContain("Payment Pipeline");
  });

  it("detects geometry and accessibility defects when given an invalid SVG", () => {
    const div = document.createElement("div");
    div.innerHTML = `
      <svg viewBox="0 0 200 100">
        <defs></defs>
        <title id="title">Bad</title>
        <g data-diagram-node="true">
          <rect x="10" y="10" width="80" height="50"/>
          <rect x="10" y="10" width="80" height="50"/>
          <text>A</text>
        </g>
        <g data-diagram-node="true">
          <rect x="50" y="20" width="80" height="50"/>
          <rect x="50" y="20" width="80" height="50"/>
          <text>B</text>
        </g>
        <g data-diagram-connector="true">
          <path d="M 10 10 L 100 80"/>
        </g>
      </svg>
    `;
    const svg = div.querySelector("svg") as SVGSVGElement;
    const report = verifyDiagramSvg(svg);
    expect(report.ok).toBe(false);
    const codes = report.errors.map((e) => e.code);
    expect(codes).toContain("a11y-role");
    expect(codes).toContain("a11y-title-first");
    expect(codes).toContain("node-overlap");
    expect(codes).toContain("diagonal-connector");
  });
});
