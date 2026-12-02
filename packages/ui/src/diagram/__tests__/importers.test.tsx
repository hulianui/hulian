import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Diagram,
  detectImportFormat,
  importDiagram,
  verifyDiagramSvg,
} from "../index";

describe("pure TS importers (Mermaid, draw.io, Excalidraw, PlantUML)", () => {
  it("imports Mermaid flowchart, sequence, and quadrantChart directly into renderable specs", () => {
    const mmdFlow = `
      \`\`\`mermaid
      flowchart LR
        subgraph Core[Core Services]
          API[API Gateway] -->|JWT| Auth[Auth Service]
          Auth --> DB[(Users DB)]
        end
      \`\`\`
    `;
    expect(detectImportFormat(mmdFlow)).toBe("mermaid");
    const flowRes = importDiagram(mmdFlow, { title: "Imported Flow" });
    expect(flowRes.digest.detectedType).toBe("architecture");
    expect(flowRes.digest.nodes).toHaveLength(3);
    expect(flowRes.digest.containers).toHaveLength(1);

    const { container } = render(<Diagram spec={flowRes.spec} />);
    expect(verifyDiagramSvg(container.querySelector("svg") as SVGSVGElement).ok).toBe(true);

    const mmdSeq = `
      sequenceDiagram
        participant C as Client
        participant A as API
        C->>A: Login
        A-->>C: Token
    `;
    const seqRes = importDiagram(mmdSeq);
    expect(seqRes.digest.detectedType).toBe("sequence");
    expect(seqRes.digest.nodes).toHaveLength(2);

    const mmdQuad = `
      quadrantChart
        title Priority Matrix
        x-axis Low Effort --> High Effort
        y-axis Low Value --> High Value
        quadrant-1 Strategic
        quadrant-2 Quick Wins
        Feature A: [0.25, 0.8]
    `;
    const quadRes = importDiagram(mmdQuad);
    expect(quadRes.digest.detectedType).toBe("quadrant");
    expect(quadRes.spec.type).toBe("quadrant");
  });

  it("imports draw.io XML into an architecture DiagramSpec", () => {
    const xml = `
      <mxfile>
        <diagram name="Page-1">
          <mxGraphModel>
            <root>
              <mxCell id="0"/>
              <mxCell id="1" parent="0"/>
              <mxCell id="z1" value="VPC" style="swimlane;" vertex="1" parent="1"/>
              <mxCell id="n1" value="Gateway" vertex="1" parent="z1"/>
              <mxCell id="n2" value="Service" vertex="1" parent="z1"/>
              <mxCell id="e1" value="HTTP" edge="1" source="n1" target="n2" parent="1"/>
            </root>
          </mxGraphModel>
        </diagram>
      </mxfile>
    `;
    expect(detectImportFormat(xml)).toBe("drawio");
    const res = importDiagram(xml, { title: "Drawio Arch" });
    expect(res.digest.containers).toHaveLength(1);
    expect(res.digest.nodes).toHaveLength(2);
    expect(res.digest.edges).toHaveLength(1);

    const { container } = render(<Diagram spec={res.spec} />);
    expect(verifyDiagramSvg(container.querySelector("svg") as SVGSVGElement).ok).toBe(true);
  });

  it("imports Excalidraw JSON into a renderable DiagramSpec", () => {
    const json = JSON.stringify({
      type: "excalidraw",
      elements: [
        { id: "r1", type: "rectangle" },
        { id: "t1", type: "text", containerId: "r1", text: "Browser" },
        { id: "r2", type: "rectangle" },
        { id: "t2", type: "text", containerId: "r2", text: "API" },
        {
          id: "a1",
          type: "arrow",
          startBinding: { elementId: "r1" },
          endBinding: { elementId: "r2" },
        },
      ],
    });
    expect(detectImportFormat(json)).toBe("excalidraw");
    const res = importDiagram(json, { title: "Excalidraw Arch" });
    expect(res.digest.nodes).toHaveLength(2);
    expect(res.digest.edges).toHaveLength(1);

    const { container } = render(<Diagram spec={res.spec} />);
    expect(verifyDiagramSvg(container.querySelector("svg") as SVGSVGElement).ok).toBe(true);
  });

  it("imports PlantUML sequence and component syntax", () => {
    const puml = `
      @startuml
      participant "Web UI" as UI
      participant "Auth" as Auth
      UI -> Auth : Authenticate
      Auth --> UI : JWT
      @enduml
    `;
    expect(detectImportFormat(puml)).toBe("plantuml");
    const res = importDiagram(puml, { title: "PlantUML Seq" });
    expect(res.digest.detectedType).toBe("sequence");
    expect(res.digest.nodes).toHaveLength(2);

    const { container } = render(<Diagram spec={res.spec} />);
    expect(verifyDiagramSvg(container.querySelector("svg") as SVGSVGElement).ok).toBe(true);
  });
});
