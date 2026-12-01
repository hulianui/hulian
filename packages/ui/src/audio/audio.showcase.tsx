"use client";
import type { ShowcaseSpec } from "../showcase/types";
import { Audio } from "./audio";

// 短静音 WAV Data URI：离线可播放、不触发外链资源门禁。
const SAMPLE_AUDIO =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

export const audioShowcase: ShowcaseSpec = {
  examples: [
    {
      title: "表单试听（md）",
      description: "默认形态适合表单上传后试听，支持曲目标题、播放/暂停、进度拖动与静音。",
      code: `<Audio src={url} title="活动背景音乐.mp3" defaultDuration={125} />`,
      render: () => (
        <Audio
          src={SAMPLE_AUDIO}
          title="活动背景音乐.mp3"
          defaultDuration={125}
          className="max-w-md"
        />
      ),
    },
    {
      title: "表格行内紧凑播放（sm）",
      description: "size=\"sm\" 高度 32px，单行紧凑，可直接放进后台表格单元格。",
      code: `<Audio src={url} size="sm" defaultDuration={48} />`,
      render: () => (
        <Audio src={SAMPLE_AUDIO} size="sm" defaultDuration={48} className="max-w-xs" />
      ),
    },
  ],
  controls: [
    { prop: "size", type: "select", options: ["sm", "md"], defaultValue: "md", label: "尺寸" },
    { prop: "disabled", type: "boolean", defaultValue: false, label: "禁用" },
  ],
  states: [
    {
      name: "默认（md）",
      render: () => <Audio src={SAMPLE_AUDIO} title="示例音频" defaultDuration={90} className="max-w-sm" />,
    },
    {
      name: "紧凑（sm）",
      render: () => <Audio src={SAMPLE_AUDIO} size="sm" defaultDuration={45} className="max-w-xs" />,
    },
    {
      name: "禁用",
      render: () => <Audio src={SAMPLE_AUDIO} title="不可播放" defaultDuration={90} disabled className="max-w-sm" />,
    },
  ],
  renderWithProps: (p) => (
    <Audio
      src={SAMPLE_AUDIO}
      title="活动背景音乐.mp3"
      size={p.size as "sm" | "md"}
      disabled={Boolean(p.disabled)}
      defaultDuration={125}
      className="max-w-md"
    />
  ),
  toCode: (p) =>
    `<Audio src="/audio/bgm.mp3" size="${p.size}"${p.disabled ? " disabled" : ""} defaultDuration={125} />`,
};
