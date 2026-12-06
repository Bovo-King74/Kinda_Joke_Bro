export type Action = { label: string; run: () => void };
export interface Settings {
  subtitles: boolean;
  muted: boolean;
  music: number;
  effects: number;
  large: boolean;
  contrast: boolean;
  reduced: boolean;
  shake: boolean;
  distortion: boolean;
  fov: boolean;
  latency: number;
  assist: boolean;
}
