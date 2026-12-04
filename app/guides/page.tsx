import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/layouts/notebook/page";
import {
  Callout,
  CardGrid,
  GridCard,
  Step,
  Steps,
} from "@/components/presentation";

export default function Page() {
  return (
    <DocsPage className="fd-shell-page" footer={{ enabled: false }}>
      <div className="fd-shell-page-body">
        <div className="fd-shell-content-reading">
          <DocsTitle>Guides</DocsTitle>
          <DocsDescription>
            A second deployment using the same shared shell with an independent
            scope, logo, palette and action set.
          </DocsDescription>
          <DocsBody>
            <p>
              This page is rendered by the same global shell primitives as the
              documentation site. Its palette comes from a separate theme
              adapter, and its header action and sidebar footer are defined in
              this deployment&apos;s configuration.
            </p>
            <Callout variant="info" title="Portable presentation">
              These components use the same shared tokens as the documentation
              site, with this deployment&apos;s palette.
            </Callout>
            <Steps>
              <Step title="Configure">
                Set the deployment logo, palette and labels.
              </Step>
              <Step title="Author">
                Write MDX with the shared presentation components.
              </Step>
            </Steps>
            <CardGrid>
              <GridCard
                title="Foundations"
                description="Colors, type and spacing."
                icon="palette"
                href="/docs/design-system/foundations"
              />
              <GridCard
                title="Primitives"
                description="Reusable interface building blocks."
                icon="grid"
                href="/docs/design-system/primitives/button"
              />
            </CardGrid>
          </DocsBody>
        </div>
      </div>
    </DocsPage>
  );
}
