import { Col, DatePicker, Form } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";

const TicketSaleSection = () => (
	<>
		<Col span={12}>
			<Form.Item
				name="ticketSaleStartDate"
				label={<span style={{ color: "var(--text-primary)" }}>Начало продажи билетов</span>}
				rules={[{ required: true, message: "Выберите дату начала продажи" }]}
			>
				<DatePicker
					placeholder="Выберите дату начала продажи"
					showTime={{ format: "HH:mm" }}
					style={{ width: "100%" }}
					size="large"
					className="event-form-datepicker"
					suffixIcon={<ShoppingCartOutlined style={{ color: "var(--text-secondary)" }} />}
				/>
			</Form.Item>
		</Col>

		<Col span={12}>
			<Form.Item
				name="ticketSaleEndDate"
				label={<span style={{ color: "var(--text-primary)" }}>Окончание продажи билетов</span>}
				rules={[{ required: true, message: "Выберите дату окончания продажи" }]}
			>
				<DatePicker
					placeholder="Выберите дату окончания продажи"
					showTime={{ format: "HH:mm" }}
					style={{ width: "100%" }}
					size="large"
					className="event-form-datepicker"
					suffixIcon={<ShoppingCartOutlined style={{ color: "var(--text-secondary)" }} />}
				/>
			</Form.Item>
		</Col>
	</>
);

export default TicketSaleSection;















