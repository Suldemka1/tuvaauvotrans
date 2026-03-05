import { Col } from "antd";
import { MediaSection } from "@/shared/ui/admin/MediaSection";
import type { ExistingMediaFile } from "@/shared/ui/admin/MediaSection";

type MediaUploadsProps = {
	coverFile: File | null;
	setCoverFile: (file: File | null) => void;
	galleryFiles: File[];
	setGalleryFiles: (files: File[]) => void;
	audioFiles?: File[];
	setAudioFiles?: (files: File[]) => void;
	videoFiles?: File[];
	setVideoFiles?: (files: File[]) => void;
	existingCover?: { url: string; name: string };
	existingImages?: ExistingMediaFile[];
	onRemoveExistingCover?: () => void;
	onRemoveExistingImage?: (id: string) => void;
};

const MediaUploads = ({
	coverFile,
	setCoverFile,
	galleryFiles,
	setGalleryFiles,
	audioFiles,
	setAudioFiles,
	videoFiles,
	setVideoFiles,
	existingCover,
	existingImages,
	onRemoveExistingCover,
	onRemoveExistingImage,
}: MediaUploadsProps) => (
	<Col span={24}>
		<MediaSection
			showItemTitles
			cover={{
				value: coverFile,
				onChange: setCoverFile,
				label: "Обложка",
				existingUrl: existingCover?.url,
				existingName: existingCover?.name,
				onRemoveExisting: onRemoveExistingCover,
			}}
			gallery={{
				value: galleryFiles,
				onChange: setGalleryFiles,
				label: "Дополнительные изображения",
				accept: "image/*",
				existingFiles: existingImages,
				onRemoveExisting: onRemoveExistingImage,
			}}
			audio={audioFiles && setAudioFiles ? { value: audioFiles, onChange: setAudioFiles, label: "Аудио", accept: "audio/*" }: undefined}
			video={videoFiles && setVideoFiles ? { value: videoFiles, onChange: setVideoFiles, label: "Видео", accept: "video/*" }: undefined}
		/>
	</Col>
);

export default MediaUploads;














