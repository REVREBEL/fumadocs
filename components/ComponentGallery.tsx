"use client";
import { listMetadata } from "@/lib/component-registry.data";
import {
  LogoPill,
  Menu,
  MenuExpander,
  MenuHeader,
  MenuItem,
  MenuList,
  NavButton,
  SearchBar,
} from "./navbars";
import { Button, IconButton } from "./primitives/actions";
import { FeatureCard, FeatureCardGrid } from "./primitives/FeatureCards";
import {
  DropdownFormField,
  NormalFormField,
  TermsAcceptance,
} from "./primitives/FormFields";
import {
  Checkbox,
  FormField,
  Input,
  Radio,
  Select,
  Switch,
  Textarea,
} from "./primitives/forms";
import { Card, Container, Divider, Stack, Surface } from "./primitives/layout";
import { Avatar, Badge, Skeleton, Spinner } from "./primitives/status";
import { Code, Heading, Kbd, Link, Text } from "./primitives/typography";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mux-gallery-section">
      <div className="mux-section-label">COMPONENT REFERENCE</div>
      <h2>{title}</h2>
      <div className="mux-component-grid">{children}</div>
    </section>
  );
}
function Example({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mux-example">
      <h3>{title}</h3>
      <div className="mux-example-stage">{children}</div>
    </article>
  );
}

export function ComponentGallery() {
  return (
    <div className="fd mux-gallery-content">
      <main className="mux-gallery-main">
        <div id="overview" className="mux-gallery-hero">
          <div className="mux-section-label">DESIGN SYSTEM / COMPONENTS</div>
          <h1>Components, ready to build.</h1>
          <p>
            <a href="/docs/inventories/families">
              Browse all 30 documentation families
            </a>{" "}
            ·{" "}
            <a href="/docs/inventories">
              Open registered component inventories
            </a>
          </p>
          <p>
            A visual inventory of the React components in this project. Each
            example renders the actual component source.
          </p>
        </div>
        <Section id="registered" title="Registered components">
          {listMetadata().map((entry) => (
            <Example key={entry.id} title={entry.name}>
              <div className="flex flex-col gap-2">
                <p>{entry.description}</p>
                <a href={`/docs/inventories/${entry.inventory}/${entry.id}`}>
                  Open playground
                </a>
              </div>
            </Example>
          ))}
        </Section>
        <Section id="actions" title="Actions">
          <Example title="Button variants">
            <div className="flex flex-wrap gap-3">
              <Button>Primary action</Button>
              <Button variant="amber">Amber action</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <IconButton aria-label="Add">+</IconButton>
            </div>
          </Example>
        </Section>
        <Section id="forms" title="Forms">
          <Example title="Text inputs">
            <div className="grid gap-4">
              <NormalFormField
                id="gallery-email"
                label="Email address"
                placeholder="you@example.com"
                helperText="Used for account notifications."
              />
              <NormalFormField
                id="gallery-error"
                label="Validation example"
                defaultValue="invalid"
                error="Enter a valid email address."
              />
            </div>
          </Example>
          <Example title="Select and terms">
            <div className="grid gap-4">
              <DropdownFormField
                id="gallery-category"
                label="Category"
                options={[
                  { value: "one", label: "Category one" },
                  { value: "two", label: "Category two" },
                ]}
                placeholder="Choose a category"
              />
              <TermsAcceptance id="gallery-terms" />
            </div>
          </Example>
          <Example title="Input primitives">
            <div className="grid gap-3">
              <FormField label="Name">
                <Input placeholder="Full name" />
              </FormField>
              <FormField label="Notes">
                <Textarea placeholder="Anything we should know?" rows={3} />
              </FormField>
              <Select defaultValue="two">
                <option value="two">2 items</option>
                <option value="four">4 items</option>
              </Select>
              <Checkbox label="Enable notifications" defaultChecked />
              <Radio name="arrival" label="First option" defaultChecked />
              <Switch label="Enable feature" />
            </div>
          </Example>
        </Section>
        <Section id="layout" title="Layout and surfaces">
          <Example title="Surfaces and cards">
            <div className="grid gap-3 sm:grid-cols-2">
              <Surface variant="subtle" radius="lg" bordered className="p-5">
                Subtle surface
              </Surface>
              <Surface variant="dark" radius="lg" className="p-5">
                Dark surface
              </Surface>
              <Card className="p-5">Card component</Card>
              <Card className="p-5">
                <h3 className="text-xl">Composed card</h3>
                <p>Composed content in a reusable card.</p>
              </Card>
            </div>
          </Example>
          <Example title="Containers and stacks">
            <Container>
              <Stack gap="3">
                <div className="p-3 bg-[#f4f6f4]">Stack item one</div>
                <div className="p-3 bg-[#f4f6f4]">Stack item two</div>
              </Stack>
            </Container>
            <Divider />
            <Text size="sm">Divider and container primitives.</Text>
          </Example>
          <Example title="Feature cards">
            <FeatureCardGrid columns={2}>
              <FeatureCard title="Feature overview" icon={<span>✦</span>}>
                A concise feature description.
              </FeatureCard>
              <FeatureCard title="Supporting details" icon={<span>◈</span>}>
                Additional context for the feature.
              </FeatureCard>
            </FeatureCardGrid>
          </Example>
        </Section>
        <Section id="typography" title="Typography">
          <Example title="Type scale">
            <div className="grid gap-3">
              <Heading as="h2" size="3xl">
                Documentation that is easy to read.
              </Heading>
              <Heading as="h3" size="xl">
                A clear section heading.
              </Heading>
              <Text>Body copy in the standard reading size.</Text>
              <Text size="sm" mono>
                MONOSPACED TECHNICAL LABEL
              </Text>
              <p>
                <Link href="#status">Inline link example</Link> ·{" "}
                <Code>token.name</Code> · <Kbd>⌘ K</Kbd>
              </p>
            </div>
          </Example>
        </Section>
        <Section id="status" title="Status and feedback">
          <Example title="Badges and avatars">
            <div className="flex flex-wrap items-center gap-3">
              <Badge>Default</Badge>
              <Badge variant="success">Available</Badge>
              <Badge variant="warn">Pending</Badge>
              <Badge variant="danger">Unavailable</Badge>
              <Avatar initials="FD" />
              <Avatar src="/favicon.ico" alt="Example avatar" />
            </div>
          </Example>
          <Example title="Loading states">
            <div className="flex items-center gap-4">
              <Spinner />
              <Skeleton className="h-8 w-36" />
              <Skeleton className="h-8 w-24" />
            </div>
          </Example>
        </Section>
        <Section id="navigation" title="Navigation components">
          <Example title="Navigation primitives">
            <div className="grid gap-4">
              <LogoPill label="Documentation" href="#overview" />
              <SearchBar placeholder="Search the component library" />
              <Menu>
                <MenuHeader>GUIDES</MenuHeader>
                <MenuList>
                  <MenuItem>
                    <NavButton label="Overview" href="#overview" active />
                  </MenuItem>
                  <MenuExpander label="Components" defaultExpanded>
                    <MenuList>
                      <MenuItem>
                        <NavButton label="Actions" href="#actions" />
                      </MenuItem>
                      <MenuItem>
                        <NavButton label="Forms" href="#forms" />
                      </MenuItem>
                    </MenuList>
                  </MenuExpander>
                </MenuList>
              </Menu>
            </div>
          </Example>
        </Section>
        <footer className="mux-gallery-footer">
          FUMADOCS · COMPONENT LIBRARY
        </footer>
      </main>
    </div>
  );
}
