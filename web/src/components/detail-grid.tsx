export function CompactStatList({
  title,
  entries,
}: {
  title: string;
  entries: ReadonlyArray<readonly [string, number]>;
}) {
  return (
    <section aria-label={title} className="grid gap-3">
      <h3 className="font-display text-xl font-semibold text-foreground">{title}</h3>
      <dl className="grid border-t border-border/70">
        {entries.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-border/60 py-2.5"
          >
            <dt className="text-sm leading-6 text-muted-foreground">{label}</dt>
            <dd className="font-display text-lg leading-none tabular-nums text-foreground">
              {value.toLocaleString()}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
