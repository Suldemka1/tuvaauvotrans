import { Col, Divider, Form } from "antd";
import { Event } from "@/entities/Event";
import { ImagePreview } from "@/shared/ImagePreview";

type ExistingMediaProps = {
	event?: Event;
	onRemoveImage: (imageId: string) => void;
	onRemoveCover: () => void;
};

const ExistingMedia = ({ event, onRemoveCover, onRemoveImage }: ExistingMediaProps) => {
	if (
		!event ||
		!(
			event.cover ||
			(event.images && event.images.length > 0)
		)
	) {
		return null;
	}

	return (
		<Col span={24}>
			<Divider style={{ borderColor: "var(--border-color)" }} />
			<Form.Item label={<span style={{ color: "var(--text-primary)" }}>Существующие изображения</span>}>
				<ImagePreview
					cover={event.cover}
					images={event.images}
					onRemoveImage={onRemoveImage}
					onRemoveCover={onRemoveCover}
				/>
			</Form.Item>
		</Col>
	);
};

export default ExistingMedia;














