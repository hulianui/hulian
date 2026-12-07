/** @jsxImportSource ../../../lib/fixture-jsx */
import { Heading } from "@hulianui/ui";
import { ChangelogBlock } from "../../blocks/_blocks/changelog";

// 更新日志页 —— 版本时间线(自带页头与分类标签),透明传达迭代节奏。
export function ChangelogPage() {
  return (
    <div className="bg-bg">
      <Heading level={1} className="sr-only">
        更新日志
      </Heading>
      <ChangelogBlock />
    </div>
  );
}
