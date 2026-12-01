import type { HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "media-controller": HTMLAttributes<HTMLElement> & { audio?: "" };
      "media-play-button": HTMLAttributes<HTMLElement> & { disabled?: "" };
      "media-time-display": HTMLAttributes<HTMLElement> & { showduration?: "" };
      "media-time-range": HTMLAttributes<HTMLElement>;
    }
  }
}
