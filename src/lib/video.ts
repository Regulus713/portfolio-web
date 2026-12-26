import type { Project } from "@/types/project";

// MP4 first: some WebKit builds play VP9 without ever firing "playing"
export const videoSource = (video: HTMLVideoElement, { mp4, webm }: Project["preview"]) =>
  video.canPlayType('video/mp4; codecs="avc1.42E01E"') ? mp4 : (webm ?? mp4);
