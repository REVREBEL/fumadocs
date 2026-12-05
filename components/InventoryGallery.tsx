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
    let group: ComponentMetadata<unknown>[] = groups.get(entry.category) ?? [];
    group.push(entry);
    groups.set(entry.category, group);
  }

  return (
    <div className="ap" data-od-id={`inventory-gallery-${inventory}`}>
      <header className="mb-10 border-b border-ap-border-subtle pb-8">
        <p className="font-ap-mono text-ap-xs uppercase tracking-widest text-ap-text-secondary">
          Component inventory
        </p>
        <h1 className="mt-2 text-ap-3xl font-ap-sans text-ap-text-primary">
          {definition.label}
        </h1>
        <p className="mt-3 max-w-2xl text-ap-base text-ap-text-secondary">
          {definition.description}
        </p>
        <p className="mt-4 font-ap-mono text-ap-xs text-ap-text-secondary">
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
          <h2 className="mb-4 border-b border-ap-border-subtle pb-2 text-ap-xl text-ap-text-primary">
            {category}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col gap-3 rounded-ap-md border border-ap-border-subtle bg-ap-bg-surface p-5"
                data-od-id={`inventory-card-${entry.id}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-ap-lg text-ap-text-primary">
                    {entry.name}
                  </h3>
                  <span className="font-ap-mono text-ap-xs text-ap-text-secondary">
                    {entry.status}
                  </span>
                </div>
                <p className="text-ap-sm text-ap-text-secondary">
                  {entry.description}
                </p>
                <dl className="grid grid-cols-2 gap-2 text-ap-xs">
                  <div>
                    <dt className="text-ap-text-secondary">Props</dt>
                    <dd className="font-ap-mono text-ap-text-primary">
                      {entry.propSchema.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ap-text-secondary">Variants</dt>
                    <dd className="font-ap-mono text-ap-text-primary">
                      {entry.facets.variants.length}
                    </dd>
                  </div>
                </dl>
                <a
                  className="mt-auto self-start text-ap-sm text-ap-text-primary underline underline-offset-4"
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
