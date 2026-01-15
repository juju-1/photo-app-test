export interface GeneratedImage {
  url: string;
  prompt: string;
  timestamp: number;
}

export interface UploadedImage {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "16:9" | "9:16";