export type AspectKey = "16x9" | "4x5" | "1x1" | "9x16";

export interface ViraAspect {
  key: AspectKey;
  label: string;
  previewUrl: string;
  posterUrl: string;
  previewBytes?: number;
  width: number;
  height: number;
  bytes: number;
  driveUrl: string;
  audioFormat?: "wav" | "none";
  youtubeDriveUrl?: string;
  youtubeBytes?: number;
  youtubeLabel?: string;
}

export interface ViraVersion {
  id: string;
  role: "primary" | "alt";
  hasFullWav?: boolean;
  aspects: ViraAspect[];
}

export interface ViraTrack {
  id: string;
  number: string;
  title: string;
  feat?: string;
  versions: ViraVersion[];
}

export interface ViraManifest {
  project: string;
  driveFolderUrl?: string;
  tracks: ViraTrack[];
}
