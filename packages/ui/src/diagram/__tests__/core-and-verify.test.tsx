import React from "react";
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

  it("distinguishes clean and dots canvas variants with an explicit dot pattern layer", () => {
    const baseProps = {
      title: "Surface Check",
      nodes: [{ id: "a", label: "Gateway" }],
      edges: [],
    };

    const cleanRender = render(<ArchitectureDiagram {...baseProps} variant="clean" />);
    expect(cleanRender.container.querySelector("pattern")).toBeNull();
    expect(cleanRender.container.querySelector('[data-layer="canvas-dots"]')).toBeNull();

    const dotsRender = render(<ArchitectureDiagram {...baseProps} variant="dots" />);
    const pattern = dotsRender.container.querySelector("pattern");
    const circle = pattern?.querySelector("circle");
    const overlay = dotsRender.container.querySelector('[data-layer="canvas-dots"]');
    expect(pattern).toBeTruthy();
    expect(pattern?.getAttribute("width")).toBe("16");
    expect(circle?.getAttribute("cx")).toBe("8");
    expect(circle?.getAttribute("cy")).toBe("8");
    expect(Number(circle?.getAttribute("r"))).toBeGreaterThanOrEqual(1.2);
    expect(overlay?.getAttribute("fill")).toBe(`url(#${pattern?.getAttribute("id")})`);
    expect(overlay?.getAttribute("opacity")).toBeNull();
  });

  it("places Architecture connector labels above/below accurately even under React StrictMode", () => {
    const { container } = render(
      <React.StrictMode>
        <ArchitectureDiagram
          title="Edge SSR & Content Architecture"
          zones={[{ id: "content", label: "Content" }]}
          nodes={[
            { id: "reader", label: "Reader", sublabel: "Browser", tag: "EXT", treatment: "external" },
            { id: "edge", label: "Cloudflare", sublabel: "Pages · cache", tag: "EDGE" },
            { id: "origin", label: "Astro Origin", sublabel: "SSR + MDX", tag: "ORIG", treatment: "focal" },
            { id: "mdx", label: "MDX Bundle", sublabel: "src/content/*.mdx", tag: "BUN", zone: "content" },
            { id: "cms", label: "Content CMS", sublabel: "assets · og images", tag: "CMS", zone: "content" },
          ]}
          edges={[
            { from: "reader", to: "edge", label: "HTTPS", tone: "link" },
            { from: "edge", to: "reader", label: "RESP", dashed: true },
            { from: "edge", to: "origin", label: "SSR", tone: "accent" },
            { from: "origin", to: "mdx", label: "READ MDX" },
            { from: "origin", to: "cms", label: "QUERY" },
          ]}
        />
      </React.StrictMode>,
    );

    const connectors = Array.from(container.querySelectorAll('[data-diagram-connector="true"]'));
    const byLabel = new Map<string, { pathY: number; labelY: number }>();
    for (const g of connectors) {
      const txt = g.querySelector('[data-diagram-label="true"] text')?.textContent?.trim();
      const rect = g.querySelector('[data-diagram-label="true"] rect');
      const d = g.querySelector("path")?.getAttribute("d") ?? "";
      const m = d.match(/^M\s+[\d.-]+\s+([\d.-]+)/);
      if (txt && rect && m) {
        byLabel.set(txt, { pathY: Number(m[1]), labelY: Number(rect.getAttribute("y")) });
      }
    }

    // HTTPS, SSR, READ MDX sit ABOVE their connector lines; RESP and QUERY sit BELOW
    expect(byLabel.get("HTTPS")!.labelY).toBeLessThan(byLabel.get("HTTPS")!.pathY);
    expect(byLabel.get("RESP")!.labelY).toBeGreaterThan(byLabel.get("RESP")!.pathY);
    expect(byLabel.get("SSR")!.labelY).toBeLessThan(byLabel.get("SSR")!.pathY);
    expect(byLabel.get("READ MDX")!.labelY).toBeLessThan(byLabel.get("READ MDX")!.pathY);
    expect(byLabel.get("QUERY")!.labelY).toBeGreaterThan(byLabel.get("QUERY")!.pathY);
  });

  it("keeps same-column vertical and aligned horizontal edges strictly straight without 4px S-jogs", () => {
    const { container } = render(
      <ArchitectureDiagram
        title="Aligned Columns"
        nodes={[
          { id: "a", label: "Point-of-Sale Exports", sublabel: "nightly · CSV", layer: 0, order: 0 },
          { id: "b", label: "Online Store Export", sublabel: "orders · flat file", layer: 0, order: 1 },
          { id: "s", label: "Supplier Price Lists", sublabel: "external · XLSX", layer: 0, order: 2 },
          { id: "c", label: "Shared Drive", sublabel: "no version control", layer: 1, order: 0 },
          { id: "d", label: "Spreadsheet Handoffs", sublabel: "macros · manual reconcile", layer: 1, order: 1 },
          { id: "e", label: "On-prem RDBMS", sublabel: "inventory · finance", layer: 1, order: 2 },
        ]}
        edges={[
          { from: "a", to: "c", label: "CSV" },
          { from: "b", to: "c", label: "EXPORT" },
          { from: "s", to: "c", label: "XLSX" },
          { from: "c", to: "d", label: "COPY" },
          { from: "d", to: "e", label: "LOAD" },
        ]}
      />,
    );

    const pathsByLabel = new Map<string, string>();
    for (const g of container.querySelectorAll('[data-diagram-connector="true"]')) {
      const lbl = g.querySelector('[data-diagram-label="true"] text')?.textContent?.trim();
      const d = g.querySelector("path")?.getAttribute("d") ?? "";
      if (lbl) pathsByLabel.set(lbl, d);
    }

    // CSV, COPY, LOAD must be straight 2-point segments (no A-arc elbows / S-jogs)
    expect(pathsByLabel.get("CSV")).toMatch(/^M [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+$/);
    expect(pathsByLabel.get("COPY")).toMatch(/^M [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+$/);
    expect(pathsByLabel.get("LOAD")).toMatch(/^M [\d.-]+ [\d.-]+ L [\d.-]+ [\d.-]+$/);
  });
});
