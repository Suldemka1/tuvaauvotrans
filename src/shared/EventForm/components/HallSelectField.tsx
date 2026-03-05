import { Col, Form, Input, Select, Spin } from "antd";
import { FormInstance } from "antd/es/form/hooks/useForm";
import { Hall } from "@/models/Hall";
import { HomeOutlined } from "@ant-design/icons";

type HallSelectFieldProps = {
	form: FormInstance;
	halls: Hall[];
	loading: boolean;
	selectedHallId?: string;
	onSelectHall: (hallId: string) => void;
	disabled?: boolean;
};

const HallSelectField = ({ form, halls, loading, selectedHallId, onSelectHall, disabled = false }: HallSelectFieldProps) => {
	const handleChange = (hallId: string) => {
		onSelectHall(hallId);
		const selectedHall = halls.find((h: Hall) => h.id === hallId);
		if (selectedHall) {
			form.setFieldsValue({
				hallId,
				location: selectedHall.address || "",
			});
		}
	};

	return (
		<Col span={24}>
			<Form.Item
				name="hallId"
				label={<span style={{ color: "var(--text-primary)" }}>* Зал</span>}
				rules={[{ required: true, message: "Выберите зал" }]}
			>
				<Select
					placeholder="Выберите зал для проведения события"
					size="large"
					value={selectedHallId}
					disabled={disabled}
					onChange={handleChange}
					loading={loading}
					notFoundContent={loading ? <Spin size="small" /> : "Нет доступных залов"}
					suffixIcon={<HomeOutlined style={{ color: "var(--text-secondary)" }} />}
				>
					{halls.map((hall) => (
						<Select.Option key={hall.id} value={hall.id}>
							{hall.name} {hall.addressString ? `(${hall.addressString})` : ""}
						</Select.Option>
					))}
				</Select>
			</Form.Item>
			<Form.Item name="location" hidden>
				<Input />
			</Form.Item>
		</Col>
	);
};

export default HallSelectField;














