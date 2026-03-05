export type MediaFile = {
  id: string;
  link: string;
  type: string;
  originalName?: string;
  mimeType?: string;
  size?: number;
};

export type MediaUpload = {
  cover?: File | null;
  images?: File[];
  audios?: File[];
  videos?: File[];
  documents?: File[];
};
