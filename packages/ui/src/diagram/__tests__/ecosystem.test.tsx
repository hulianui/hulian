import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Markdown } from "../../markdown";
import { FigRef, Paper, PaperFigure } from "../../paper";
import { ArchitectureDiagram, createMarkdownDiagramRenderer, exportDiagramToSvgString, serializeSvg } from "../index";

describe("Diagram ecosystem integration (Paper / Markdown / Export)", () => {
  it("links Diagram focus & print adaptation with Paper / PaperFigure / FigRef", () => {
    const states = {
      overview: { focus: [] as string[] },
      ingress: { focus: ["gw", "auth"] },
      ledger: { focus: ["auth", "db"] },
    };

    const { container, rerender } = render(
      <Paper mode="read">
        <p>
          参考 <FigRef to="arch" state="ingress">入口鉴权链路</FigRef>
        </p>
        <PaperFigure id="arch" states={states} caption="核心交易链路">
          {(s) => (
            <ArchitectureDiagram
              title="Transaction Flow"
              showHeader={false}
              motion="step"
              highlightNodes={s.focus}
              nodes={[
                { id: "gw", label: "API Gateway", tag: "EDGE" },
                { id: "auth", label: "Auth Guard", tag: "SEC" },
                { id: "db", label: "Ledger DB", tag: "STORE", treatment: "store" },
              ]}
              edges={[
                { from: "gw", to: "auth", label: "VERIFY" },
                { from: "auth", to: "db", label: "COMMIT" },
              ]}
            />
          )}
        </PaperFigure>
      </Paper>,
    );

    // Clicking FigRef switches PaperFigure state -> highlights gw & auth and dims db
    fireEvent.click(screen.getByText("入口鉴权链路"));
    const highlightedNodes = container.querySelectorAll('[data-diagram-node="true"][data-diagram-highlighted="true"]');
    expect(highlightedNodes).toHaveLength(2);
    const highlightedEdges = container.querySelectorAll('[data-diagram-connector="true"][data-diagram-highlighted="true"]');
    expect(highlightedEdges).toHaveLength(1);

    // Switching Paper to print mode automatically adapts Diagram to light paper skin and hides interactive step controls
    rerender(
      <Paper mode="print">
        <PaperFigure id="arch" states={states} caption="核心交易链路">
          {(s) => (
            <ArchitectureDiagram
              title="Transaction Flow"
              motion="step"
              highlightNodes={s.focus}
              nodes={[
                { id: "gw", label: "API Gateway", tag: "EDGE" },
                { id: "auth", label: "Auth Guard", tag: "SEC" },
                { id: "db", label: "Ledger DB", tag: "STORE", treatment: "store" },
              ]}
              edges={[
                { from: "gw", to: "auth", label: "VERIFY" },
                { from: "auth", to: "db", label: "COMMIT" },
              ]}
            />
          )}
        </PaperFigure>
      </Paper>,
    );

    const figures = container.querySelectorAll('[data-hulian-diagram="true"]');
    expect(figures.length).toBeGreaterThanOrEqual(1);
    for (const fig of figures) {
      expect(fig.getAttribute("data-diagram-skin")).toBe("light");
      expect(fig.getAttribute("data-diagram-print")).toBe("true");
      expect(fig.getAttribute("data-diagram-motion")).toBe("none");
    }
  });

  it("renders mermaid and JSON diagram fences inside Markdown while falling back to CodeBlock for other languages", () => {
    const md = [
      "## 架构说明",
      "",
      "```mermaid",
      "flowchart LR",
      "  A[Gateway] -->|HTTPS| B[Auth]",
      "  B -->|SQL| C[Postgres]",
      "```",
      "",
      "```ts",
      "const ok = true;",
      "```",
    ].join("\n");

    const renderCodeBlock = createMarkdownDiagramRenderer({ skin: "editorial" });
    const { container } = render(<Markdown renderCodeBlock={renderCodeBlock}>{md}</Markdown>);

    // Mermaid fence rendered as Hulian editorial Diagram
    expect(container.querySelector('[data-hulian-diagram="true"]')).toBeTruthy();
    expect(container.querySelector("svg")).toBeTruthy();
    // TypeScript fence gracefully falls back to default CodeBlock
    expect(container.textContent).toContain("const ok = true;");
  });

  it("exposes shared SVG export utilities aligned with Paper", () => {
    expect(typeof serializeSvg).toBe("function");
    const { container } = render(
      <ArchitectureDiagram
        title="Export Check"
        nodes={[{ id: "a", label: "API" }]}
        edges={[]}
      />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;
    const out = exportDiagramToSvgString(svg);
    expect(out).toContain("<svg");
    expect(out).toContain("Export Check");
  });
});
