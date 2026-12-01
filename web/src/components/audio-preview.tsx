import { AudioPlayer } from "#/components/audio-player.tsx";
import type { AudioSource } from "#/lib/character-media.ts";

export function AudioPreview({
  label,
  src,
  autoPlay = false,
}: AudioSource & { autoPlay?: boolean }) {
  return <AudioPlayer label={label} src={src} autoPlay={autoPlay} />;
}

export function AudioList({
  title,
  sources,
}: {
  title: string;
  sources: ReadonlyArray<AudioSource>;
}) {
  if (sources.length === 0) {
    return <p className="mt-3 text-xs text-muted-foreground">No local audio file found.</p>;
  }

  return (
    <div
      className="mt-3 grid gap-x-6 divide-y divide-border/60 @xl:grid-cols-2 @xl:divide-y-0"
      aria-label={title}
    >
      {sources.map((source) => (
        <AudioPlayer key={`${source.label}-${source.src}`} label={source.label} src={source.src} />
      ))}
    </div>
  );
}
