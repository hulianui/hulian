import { Heading } from "@hulianui/ui";
import { ChangelogBlock } from "../../blocks/_blocks/changelog.en";
export function ChangelogPage() {
    return (<div className="bg-bg">
      <Heading level={1} className="sr-only">
        Changelog
      </Heading>
      <ChangelogBlock />
    </div>);
}
