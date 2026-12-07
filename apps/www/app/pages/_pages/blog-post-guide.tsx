/** @jsxImportSource ../../../lib/fixture-jsx */
import { ArticleTocBlock } from "../../blocks/_blocks/article-toc";
import { CtaBlock } from "../../blocks/_blocks/cta";

// 博客文章页（长文指南版式）—— 左正文 + 右 sticky 目录的 ArticleToc，末尾行动号召。
// 与 blog-post（叙事案例版式）并列，展示博客文章页的两种典型版式变体。
export function BlogPostGuidePage() {
  return (
    <div className="bg-bg">
      <ArticleTocBlock />
      <div className="border-t border-border">
        <CtaBlock />
      </div>
    </div>
  );
}
