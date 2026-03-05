import { Col, Form, Input, InputNumber, Select } from "antd";
import type { FormInstance } from "antd/es/form/hooks/useForm";
import TextArea from "antd/es/input/TextArea";

type Props = {
	category: string;
	onCategoryChange: (value: string) => void;
	form: FormInstance;
};

export const BaseInfoFields: React.FC<Props> = ({ category, onCategoryChange, form }) => {
	const eventType = Form.useWatch("eventType", form) ?? "event";
	return (
	<>
		<Col span={24}>
			<Form.Item
				name="name"
				label={<span style={{ color: "var(--text-primary)" }}>Название</span>}
				rules={[{ required: true, message: "Введите название" }]}
			>
				<Input placeholder="Введите название события" size="large" />
			</Form.Item>
		</Col>

		<Col span={24}>
			<Form.Item
				name="description"
				label={<span style={{ color: "var(--text-primary)" }}>Описание</span>}
				rules={[{ required: true, message: "Введите описание" }]}
			>
				<TextArea rows={4} />
			</Form.Item>
		</Col>

		<Col span={12}>
			<Form.Item
				name="price"
				label={<span style={{ color: "var(--text-primary)" }}>Цена (₽)</span>}
			>
				<InputNumber style={{ width: "100%" }} size="large" min={0} step={0.01} />
			</Form.Item>
		</Col>

		<Col span={12}>
			<Form.Item
				name="eventType"
				label={<span style={{ color: "var(--text-primary)" }}>Тип мероприятия</span>}
				rules={[{ required: true, message: "Выберите тип мероприятия" }]}
			>
				<Select size="large">
					<Select.Option value="concert">Концерт (места по рассадке)</Select.Option>
					<Select.Option value="event">Событийное (лимит по количеству)</Select.Option>
				</Select>
			</Form.Item>
		</Col>

		{eventType === "event" && (
			<Col span={12}>
				<Form.Item
					name="capacity"
					label={<span style={{ color: "var(--text-primary)" }}>Количество билетов</span>}
					rules={[{ required: true, message: "Укажите количество билетов" }]}
				>
					<InputNumber style={{ width: "100%" }} size="large" min={1} />
				</Form.Item>
			</Col>
		)}

		<Col span={24}>
			<Form.Item
				name="category"
				label={<span style={{ color: "var(--text-primary)" }}>Категория</span>}
			>
				<Select
					placeholder="Выберите категорию"
					size="large"
					value={category}
					onChange={onCategoryChange}
				>
					<Select.Option value="Концерт">Концерт</Select.Option>
					<Select.Option value="Фестиваль">Фестиваль</Select.Option>
					<Select.Option value="Выставка">Выставка</Select.Option>
					<Select.Option value="Спорт">Спорт</Select.Option>
					<Select.Option value="Образование">Образование</Select.Option>
					<Select.Option value="Культура">Культура</Select.Option>
					<Select.Option value="Разное">Разное</Select.Option>
				</Select>
			</Form.Item>
		</Col>
	</>
	);
};

export default BaseInfoFields;















