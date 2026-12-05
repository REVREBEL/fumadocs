import {
  COMPONENT_INVENTORIES,
  listInventoryMetadata,
} from "@/lib/component-registry.data";
import type {
  ComponentCategory,
  ComponentInventory,
  ComponentMetadata,
} from "@/lib/component-registry.types";

export function InventoryGallery({
  inventory,
}: {
  inventory: ComponentInventory;
}) {
  const definition = COMPONENT_INVENTORIES.find(
    (item) => item.id === inventory,
  );
  if (!definition) return null;

  const entries = listInventoryMetadata(inventory);
  const groups = new Map<ComponentCategory, ComponentMetadata<unknown>[]>();
  for (const entry of entries) {
    const group: ComponentMetadata<unknown>[] =
      groups.get(entry.category) ?? [];
    group.push(entry);
    groups.set(entry.category, group);
  }

  return (
    <div className="fd" data-od-id={`inventory-gallery-${inventory}`}>
      <header className="mb-10 border-b border-fd-border-subtle pb-8">
        <p className="font-fd-mono text-fd-xs uppercase tracking-widest text-fd-text-secondary">
          Component inventory
        </p>
        <h1 className="mt-2 text-fd-3xl font-fd-sans text-fd-text-primary">
          {definition.label}
        </h1>
        <p className="mt-3 max-w-2xl text-fd-base text-fd-text-secondary">
          {definition.description}
        </p>
        <p className="mt-4 font-fd-mono text-fd-xs text-fd-text-secondary">
          {entries.length} registered components ·{" "}
          {COMPONENT_INVENTORIES.length} inventories
        </p>
      </header>

      {[...groups].map(([category, items]) => (
        <section
          key={category}
          className="mb-12"
          data-od-id={`inventory-group-${inventory}-${category
            .toLowerCase()
            .replace(/\s+/g, "-")}`}
        >
          <h2 className="mb-4 border-b border-fd-border-subtle pb-2 text-fd-xl text-fd-text-primary">
            {category}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col gap-3 rounded-fd-md border border-fd-border-subtle bg-fd-bg-surface p-5"
                data-od-id={`inventory-card-${entry.id}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-fd-lg text-fd-text-primary">
                    {entry.name}
                  </h3>
                  <span className="font-fd-mono text-fd-xs text-fd-text-secondary">
                    {entry.status}
                  </span>
                </div>
                <p className="text-fd-sm text-fd-text-secondary">
                  {entry.description}
                </p>
                <dl className="grid grid-cols-2 gap-2 text-fd-xs">
                  <div>
                    <dt className="text-fd-text-secondary">Props</dt>
                    <dd className="font-fd-mono text-fd-text-primary">
                      {entry.propSchema.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-fd-text-secondary">Variants</dt>
                    <dd className="font-fd-mono text-fd-text-primary">
                      {entry.facets.variants.length}
                    </dd>
                  </div>
                </dl>
                <a
                  className="mt-auto self-start text-fd-sm text-fd-text-primary underline underline-offset-4"
                  href={`/docs/inventories/${inventory}/${entry.id}`}
                >
                  Open playground
                </a>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
