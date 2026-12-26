import type { Ref } from "react";

interface Props {
  ref: Ref<HTMLVideoElement>;
  label: string;
  visible: boolean;
  onPlaying: () => void;
  onEnded: () => void;
  onError: () => void;
}

export function PreviewVideo({ ref, label, visible, onPlaying, onEnded, onError }: Props) {
  return (
    <video
      ref={ref}
      muted
      playsInline
      preload="none"
      aria-label={label}
      onPlaying={onPlaying}
      onEnded={onEnded}
      onError={onError}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity ${visible ? "opacity-100" : "opacity-0"}`}
    />
  );
}
