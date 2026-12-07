import { ArticleTocBlock } from "../../blocks/_blocks/article-toc.en";
import { CtaBlock } from "../../blocks/_blocks/cta.en";
export function BlogPostGuidePage() {
    return (<div className="bg-bg">
      <ArticleTocBlock />
      <div className="border-t border-border">
        <CtaBlock />
      </div>
    </div>);
}
