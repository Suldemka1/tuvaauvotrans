import { CalendarOutlined } from "@ant-design/icons";
import { Card, Modal, Typography } from "antd";

type PreviewModalProps = {
	open: boolean;
	onClose: () => void;
	category: string;
	price?: number;
	name?: string;
};

const PreviewModal = ({ open, onClose, category, price, name }: PreviewModalProps) => (
	<Modal title="Предварительный просмотр" open={open} onCancel={onClose} footer={null} width={600}>
		<Card>
			<div className="text-center mb-4">
				<div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
					<CalendarOutlined className="text-4xl text-gray-400" />
				</div>
			</div>
			<Typography.Title level={4}>{name || "Название события"}</Typography.Title>
			<div className="flex justify-between items-center">
				<span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
					{category}
				</span>
				<span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">
					{price ? `${price} ₽` : "Бесплатно"}
				</span>
			</div>
		</Card>
	</Modal>
);

export default PreviewModal;















