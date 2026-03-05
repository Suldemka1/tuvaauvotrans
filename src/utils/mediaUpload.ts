import type { MediaUpload } from '@/types/media';

export const appendMediaFiles = (formData: FormData, media?: MediaUpload): void => {
  if (!media) return;

  if (media.cover) {
    formData.append('cover', media.cover);
  }

  (media.images ?? []).forEach((file) => {
    formData.append('images', file);
  });

  (media.audios ?? []).forEach((file) => {
    formData.append('audios', file);
  });

  (media.videos ?? []).forEach((file) => {
    formData.append('videos', file);
  });

  (media.documents ?? []).forEach((file) => {
    formData.append('documents', file);
  });
};
