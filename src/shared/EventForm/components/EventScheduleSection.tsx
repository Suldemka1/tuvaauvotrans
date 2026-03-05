import { Col, DatePicker, Form, TimePicker } from "antd";
import { EventSchedule } from "@/entities/Event";
import EventScheduleForm from "../../EventScheduleForm/EventScheduleForm";

type EventScheduleSectionProps = {
	schedules: EventSchedule[];
	onSchedulesChange: (s: EventSchedule[]) => void;
};

const EventScheduleSection = ({ schedules, onSchedulesChange }: EventScheduleSectionProps) => (
	<>
		<Col span={24}>
			<Form.Item
				label={<span style={{ color: "var(--text-primary)" }}>Расписание проведения события *</span>}
				required
				rules={[
					{
						validator: () => {
							const validSchedules = schedules.filter((s) => s.startDate);
							if (validSchedules.length === 0) {
								return Promise.reject(new Error("Добавьте хотя бы одно расписание"));
							}
							return Promise.resolve();
						},
					},
				]}
			>
				<EventScheduleForm
					value={schedules}
					onChange={(newSchedules) => {
						// Всегда обновляем состояние, даже если массив пустой
						// Это позволяет корректно обрабатывать удаление всех расписаний
						onSchedulesChange(newSchedules);
					}}
				/>
			</Form.Item>
		</Col>

		<Col span={12} style={{ display: "none" }}>
			<Form.Item name="date">
				<DatePicker />
			</Form.Item>
		</Col>
		<Col span={12} style={{ display: "none" }}>
			<Form.Item name="time">
				<TimePicker />
			</Form.Item>
		</Col>
	</>
);

export default EventScheduleSection;















