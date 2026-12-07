"use client";
import { useState } from "react";
import type { ShowcaseSpec } from "../../../../packages/ui/src/showcase/types";
import { Button } from "../../../../packages/ui/src/button/button";
import { modal } from "../../../../packages/ui/src/modal/modal";
import type { ModalType } from "../../../../packages/ui/src/modal/modal.types";
function PromptDemo() {
    const [lastValue, setLastValue] = useState<string | null>(null);
    return (<div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" onClick={async () => {
            const val = await modal.prompt({
                title: "Rename Project",
                description: "Enter a new project name (at least 2 characters).",
                placeholder: "e.g., Core Trading System",
                required: true,
                maxLength: 30,
                validate: (v) => (v.trim().length < 2 ? "Enter at least 2 characters" : undefined),
                onConfirm: () => new Promise((resolve) => setTimeout(resolve, 600)),
            });
            if (val != null)
                setLastValue(val);
        }}>
        Single-line Input
      </Button>
      <Button variant="outline" onClick={async () => {
            const val = await modal.prompt({
                title: "Enter Rejection Reason",
                placeholder: "Briefly describe the reason for rejection",
                multiline: true,
                required: true,
                maxLength: 200,
                danger: true,
                okText: "Confirm Rejection",
                onConfirm: () => new Promise((resolve) => setTimeout(resolve, 600)),
            });
            if (val != null)
                setLastValue(val);
        }}>
        Multiline Input (danger)
      </Button>
      {lastValue != null && (<span className="text-xs text-muted-foreground">Last input: {lastValue}</span>)}
    </div>);
}
export const modalShowcase: ShowcaseSpec = {
    examples: [
        {
            title: "Confirmation dialog box",
            description: "modal.confirm Command-style pop-up window with Cancel/Confirm double keys (requires a <ModalProvider /> on the page).",
            code: `modal.confirm({
  title: "Confirm to delete this record?",
  content: "Cannot be restored after deletion.",
  onOk: () => {
    // Execute deletion
  },
})`,
            render: () => (<Button variant="outline" onClick={() => modal.confirm({
                    title: "Confirm to delete this record?",
                    content: "Cannot be restored after deletion.",
                    onOk: () => { },
                })}>
          confirm
        </Button>),
        },
        {
            title: "Information prompt type",
            description: "info / success / error / warning Derive different icons and semantic colors, and only render a single OK key.",
            code: `<>
  <Button onClick={() => modal.info({ title: "System prompts", content: "A new version has been released." })}>info</Button>
  <Button onClick={() => modal.success({ title: "The operation was successful", content: "The data has been saved." })}>success</Button>
  <Button onClick={() => modal.error({ title: "Operation failed", content: "Network abnormality, please try again later." })}>error</Button>
  <Button onClick={() => modal.warning({ title: "Attention", content: "The current space is about to be exhausted." })}>warning</Button>
</>`,
            render: () => (<div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => modal.info({ title: "System prompt", content: "A new version has been released." })}>
            info
          </Button>
          <Button variant="outline" onClick={() => modal.success({ title: "Action completed", content: "Data saved." })}>
            success
          </Button>
          <Button variant="outline" onClick={() => modal.error({ title: "Operation failed", content: "Network abnormality, please try again later." })}>
            error
          </Button>
          <Button variant="outline" onClick={() => modal.warning({ title: "NOTE", content: "The current space is running out." })}>
            warning
          </Button>
        </div>),
        },
        {
            title: "Asynchronous determination (loading)",
            description: "onOk Confirm key to enter loading when returning to Promise; resolve will automatically close and reject will remain open.",
            code: `modal.confirm({
  title: "Submit order?",
  content: "Click OK to initiate a request.",
  onOk: () => new Promise((resolve) => setTimeout(resolve, 1200)),
})`,
            render: () => (<Button variant="outline" onClick={() => modal.confirm({
                    title: "Submit order?",
                    content: "Click OK to initiate a simulation request (approximately 1.2s).",
                    onOk: () => new Promise((resolve) => setTimeout(resolve, 1200)),
                })}>
          confirm + asynchronous
        </Button>),
        },
        {
            title: "Custom button copy",
            description: "okText / cancelText overrides the default \"OK/Cancel\".",
            code: `modal.confirm({
  title: "Log out?",
  content: "You need to log in again after logging out.",
  okText: "Exit",
  cancelText: "Think again",
  onOk: () => {},
})`,
            render: () => (<Button variant="outline" onClick={() => modal.confirm({
                    title: "Log out?",
                    content: "You need to log in again after logging out.",
                    okText: "Exit",
                    cancelText: "Think again",
                    onOk: () => { },
                })}>
          Custom copywriting
        </Button>),
        },
        {
            title: "Dangerous Action Confirmation (danger)",
            description: "Setting danger: true applies tone=\"danger\" to the confirm button and turns the left icon red, clearly distinguishing it from standard \"Save / Continue\" actions.",
            code: `modal.confirm({
  title: "Confirm to delete this record?",
  content: "This action cannot be undone. Proceed with caution.",
  danger: true,
  okText: "Delete",
  onOk: () => {},
})`,
            render: () => (<Button variant="outline" onClick={() => modal.confirm({
                    title: "Confirm to delete this record?",
                    content: "This action cannot be undone. Proceed with caution.",
                    danger: true,
                    okText: "Delete",
                    onOk: () => { },
                })}>
          Confirmation (danger)
        </Button>),
        },
        {
            title: "Single-field Input (modal.prompt)",
            description: "Imperative input modal supporting multiline, required, maxLength, validate, and async onConfirm; returns null on cancel and the input value on confirm.",
            code: `const reason = await modal.prompt({
  title: "Enter Rejection Reason",
  placeholder: "Briefly describe the reason for rejection",
  multiline: true,
  required: true,
  maxLength: 200,
  validate: (v) => (v.trim().length < 2 ? "Enter at least 2 characters" : undefined),
  danger: true,
  okText: "Confirm Rejection",
  onConfirm: (value) => submitReject(value),
});`,
            render: () => <PromptDemo />,
        },
    ],
    controls: [
        {
            prop: "type",
            type: "select",
            options: ["confirm", "info", "success", "error", "warning"],
            defaultValue: "confirm",
            label: "Type",
        },
        { prop: "title", type: "text", defaultValue: "Confirm deletion?", label: "Title" },
        { prop: "content", type: "text", defaultValue: "This operation is irreversible, please operate with caution.", label: "Contents" },
        { prop: "okText", type: "text", defaultValue: "OK", label: "Confirm copywriting" },
        { prop: "danger", type: "boolean", defaultValue: false, label: "Dangerous operation" },
    ],
    states: [
        {
            name: "confirm",
            render: () => (<Button variant="outline" onClick={() => modal.confirm({
                    title: "Confirm to delete this record?",
                    content: "Cannot be restored after deletion.",
                    onOk: () => { },
                })}>
          confirm
        </Button>),
        },
        {
            name: "info",
            render: () => (<Button variant="outline" onClick={() => modal.info({ title: "System prompt", content: "A new version has been released." })}>
          info Information
        </Button>),
        },
        {
            name: "success",
            render: () => (<Button variant="outline" onClick={() => modal.success({ title: "Action completed", content: "Data saved." })}>
          success
        </Button>),
        },
        {
            name: "error",
            render: () => (<Button variant="outline" onClick={() => modal.error({ title: "Operation failed", content: "Network abnormality, please try again later." })}>
          error
        </Button>),
        },
        {
            name: "warning",
            render: () => (<Button variant="outline" onClick={() => modal.warning({ title: "NOTE", content: "The current space is running out." })}>
          warning
        </Button>),
        },
        {
            name: "Asynchronous determination (loading)",
            render: () => (<Button variant="outline" onClick={() => modal.confirm({
                    title: "Submit order?",
                    content: "Click OK to initiate a simulation request (approximately 1.2s).",
                    onOk: () => new Promise((resolve) => setTimeout(resolve, 1200)),
                })}>
          confirm + asynchronous
        </Button>),
        },
    ],
    renderWithProps: (p) => (<Button onClick={() => modal[p.type as ModalType]({
            title: p.title as string,
            content: p.content as string,
            okText: p.okText as string,
            danger: p.danger as boolean,
        })}>
      Open {p.type as string}
    </Button>),
    toCode: (p) => `modal.${p.type}({
  title: "${p.title}",
  content: "${p.content}",
  okText: "${p.okText}",${p.danger ? "\n  danger: true," : ""}
  onOk: () => {},
})`,
};
