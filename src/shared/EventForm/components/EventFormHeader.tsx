import { Button, Col, Row, Typography } from "antd";
import { EyeOutlined } from "@ant-design/icons";

type EventFormHeaderProps = {
	title?: string;
	subtitle?: string;
	onPreview: () => void;
};

const EventFormHeader = ({ title, subtitle, onPreview }: EventFormHeaderProps) => (
	<div className="mb-6">
		<div className="px-6 py-4">
			<Row justify="space-between" align="middle">
				<Col>
					<Typography.Title level={2} className="!mb-1" style={{ color: "var(--text-primary)" }}>
						{title}
					</Typography.Title>
					<Typography.Text style={{ color: "var(--text-secondary)" }}>{subtitle}</Typography.Text>
				</Col>
				<Col>
					<Button icon={<EyeOutlined />} onClick={onPreview} className="mr-2">
						Предварительный просмотр
					</Button>
				</Col>
			</Row>
		</div>
	</div>
);

export default EventFormHeader;















