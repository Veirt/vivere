import "media-chrome/media-controller";
import "media-chrome/media-play-button";
import "media-chrome/media-time-display";
import "media-chrome/media-time-range";
import { useCallback, useRef, useState } from "react";

let activeAudio: HTMLAudioElement | null = null;

function pausePreviousTrack(audio: HTMLAudioElement) {
  const previous = activeAudio;
  activeAudio = audio;
  if (previous !== audio) previous?.pause();
}

function releaseTrack(audio: HTMLAudioElement) {
  if (activeAudio === audio) activeAudio = null;
}

export function AudioPlayer({
  label,
  src,
  autoPlay = false,
}: {
  label: string;
  src: string;
  autoPlay?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [failure, setFailure] = useState<{ src: string; kind: "unavailable" | "blocked" } | null>(
    null,
  );
  const error = failure?.src === src ? failure.kind : null;
  const unavailable = error === "unavailable";

  const attachAudio = useCallback((audio: HTMLAudioElement | null) => {
    audioRef.current = audio;
    if (!audio) return;
    return () => {
      if (!audio.paused) audio.pause();
      releaseTrack(audio);
      audioRef.current = null;
    };
  }, []);

  function restart() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => setFailure({ src, kind: "blocked" }));
  }

  return (
    <div role="group" aria-label={label} className="storybook-audio min-w-0 py-2">
      <media-controller audio="" className="w-full">
        <audio
          slot="media"
          src={src}
          preload="metadata"
          autoPlay={autoPlay}
          ref={attachAudio}
          onPlay={(event) => {
            pausePreviousTrack(event.currentTarget);
            setFailure(null);
          }}
          onPause={(event) => releaseTrack(event.currentTarget)}
          onEnded={(event) => releaseTrack(event.currentTarget)}
          onError={() => setFailure({ src, kind: "unavailable" })}
          onLoadedMetadata={() => setFailure(null)}
        />
        <div className="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2">
          <media-play-button
            {...(unavailable ? { disabled: "" as const } : {})}
            className="storybook-audio-play"
          />
          <p className="text-sm leading-snug font-medium break-words">{label}</p>
          <button
            type="button"
            aria-label="Replay"
            disabled={unavailable}
            onClick={restart}
            className="grid size-10 place-items-center rounded-full text-lg leading-none text-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
          >
            <span aria-hidden="true">↶</span>
          </button>
          {error ? (
            <p role="status" className="col-start-2 col-end-4 pb-2 text-sm text-destructive">
              {unavailable
                ? "This audio file couldn’t be loaded."
                : "Playback couldn’t start. Try again."}
            </p>
          ) : null}
          {!unavailable ? (
            <div className="col-span-3 flex min-w-0 items-center gap-3">
              <media-time-range className="min-w-0 flex-1" />
              <media-time-display showduration="" className="shrink-0 tabular-nums" />
            </div>
          ) : null}
        </div>
      </media-controller>
    </div>
  );
}
