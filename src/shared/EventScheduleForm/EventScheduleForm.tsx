"use client";

import { FC, useState, useEffect } from "react";
import { Form, DatePicker, TimePicker, InputNumber, Button, Card, Row, Col, Typography, Space } from "antd";
import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import { EventSchedule } from "@/entities/Event";

interface EventScheduleFormProps {
	value?: EventSchedule[];
	onChange?: (schedules: EventSchedule[]) => void;
}

const EventScheduleForm: FC<EventScheduleFormProps> = ({ value = [], onChange }) => {
	// Функция для преобразования EventSchedule[] в формат формы
	// Дедупликация по id или по startDate+duration, чтобы избежать дублирования в UI
	const parseSchedules = (schedules: EventSchedule[]): Array<{
		id?: string;
		date?: Dayjs;
		time?: Dayjs;
		duration: number;
	}> => {
		if (schedules && schedules.length > 0) {
			const seen = new Set<string>();
			return schedules
				.filter((schedule) => {
					const key = schedule.id
						? schedule.id
						: schedule.startDate
							? `${dayjs(schedule.startDate).valueOf()}-${schedule.duration ?? 60}`
							: `fallback-${JSON.stringify(schedule)}`;
					if (seen.has(key)) return false;
					seen.add(key);
					return true;
				})
				.map((schedule) => {
					try {
						const startDate = dayjs(schedule.startDate);
						if (!startDate.isValid()) {
							console.warn('Invalid startDate in schedule:', schedule.startDate);
							return { date: undefined, time: undefined, duration: schedule.duration || 60 };
						}
						return {
							id: schedule.id,
							date: startDate,
							time: startDate,
							duration: schedule.duration || 60,
						};
					} catch (error) {
						console.error('Error parsing schedule:', schedule, error);
						return { date: undefined, time: undefined, duration: schedule.duration || 60 };
					}
				});
		}
		// Если расписаний нет, создаем одно пустое
		return [{ date: undefined, time: undefined, duration: 60 }];
	};

	const [schedules, setSchedules] = useState<Array<{
		id?: string;
		date?: Dayjs;
		time?: Dayjs;
		duration: number;
	}>>(() => {
		const parsed = parseSchedules(value);
		console.log('🔵 [EventScheduleForm] Инициализация состояния с value:', value, 'parsed:', parsed);
		return parsed;
	});

	const handleScheduleChange = (index: number, field: string, val: any) => {
		console.log('🟢 [EventScheduleForm] Изменение расписания #', index, 'поле:', field, 'значение:', val);
		const newSchedules = [...schedules];
		if (field === 'date' || field === 'time') {
			newSchedules[index] = { ...newSchedules[index], [field]: val };
		} else if (field === 'duration') {
			newSchedules[index] = { ...newSchedules[index], duration: val || 60 };
		}
		console.log('🟢 [EventScheduleForm] Новые расписания после изменения:', newSchedules);
		setSchedules(newSchedules);
		// Вызываем notifyChange только для полностью заполненных расписаний
		// Это не удалит частично заполненные расписания из формы
		notifyChange(newSchedules);
	};

	const handleAddSchedule = () => {
		console.log('🟢 [EventScheduleForm] Добавление нового расписания, текущее количество:', schedules.length);
		const newSchedules = [...schedules, { date: undefined, time: undefined, duration: 60 }];
		console.log('🟢 [EventScheduleForm] Новое количество расписаний:', newSchedules.length);
		setSchedules(newSchedules);
		// При добавлении нового расписания не вызываем onChange, чтобы не очищать существующие
		// onChange будет вызван только когда пользователь заполнит новое расписание
	};

	const handleRemoveSchedule = (index: number) => {
		console.log('🟢 [EventScheduleForm] Удаление расписания #', index, 'из', schedules.length);
		if (schedules.length > 1) {
			const newSchedules = schedules.filter((_, i) => i !== index);
			setSchedules(newSchedules);
			notifyChange(newSchedules);
		} else {
			// Если осталось одно расписание, очищаем его вместо удаления
			setSchedules([{ date: undefined, time: undefined, duration: 60 }]);
		}
	};

	const notifyChange = (newSchedules: typeof schedules) => {
		if (onChange) {
			// Форматируем только полностью заполненные расписания (с датой И временем)
			// Частично заполненные расписания остаются в состоянии формы, но не передаются в родительский компонент
			const formattedSchedules: EventSchedule[] = newSchedules
				.filter((s) => {
					// Оставляем только расписания, где заполнены и дата, и время
					const hasDate = s.date && dayjs.isDayjs(s.date) && s.date.isValid();
					const hasTime = s.time && dayjs.isDayjs(s.time) && s.time.isValid();
					return hasDate && hasTime;
				})
				.map((schedule) => {
					const date = schedule.date!;
					const time = schedule.time!;
					const combinedDate = date
						.hour(time.hour())
						.minute(time.minute())
						.second(0)
						.millisecond(0);

					return {
						id: schedule.id,
						startDate: combinedDate.toISOString(),
						duration: schedule.duration || 60,
					};
				});
			
			console.log('🟢 [EventScheduleForm] Отправка в родительский компонент (только заполненные):', formattedSchedules);
			// Отправляем только полностью заполненные расписания в родительский компонент
			// Это позволяет сохранить частично заполненные расписания в форме
			onChange(formattedSchedules);
		}
	};

	// Синхронизируем состояние с value prop только при первой загрузке или когда данные приходят из API
	// Не обновляем при каждом изменении, чтобы не потерять частично заполненные расписания
	const [isInitialized, setIsInitialized] = useState(false);
	
	useEffect(() => {
		console.log('🔵 [EventScheduleForm] useEffect вызван с value:', value, 'текущие schedules:', schedules.length, 'isInitialized:', isInitialized);
		
		if (!isInitialized) {
			// Первая инициализация - загружаем данные из value
			if (!value || value.length === 0) {
				console.log('🟢 [EventScheduleForm] Первая инициализация: value пустой, создаем одно пустое расписание');
				setSchedules([{ date: undefined, time: undefined, duration: 60 }]);
			} else {
				const parsed = parseSchedules(value);
				console.log('🟢 [EventScheduleForm] Первая инициализация: загружаем расписания из value:', parsed);
				setSchedules(parsed);
			}
			setIsInitialized(true);
			return;
		}

		// После инициализации обновляем только если:
		// 1. value пустой и в форме нет заполненных расписаний
		// 2. value содержит расписания с ID, которых нет в текущих (новые данные из API)
		if (!value || value.length === 0) {
			const hasFilledSchedules = schedules.some(s => s.date && s.time);
			if (!hasFilledSchedules && schedules.length === 0) {
				console.log('🟢 [EventScheduleForm] value пустой и нет заполненных расписаний, создаем одно пустое');
				setSchedules([{ date: undefined, time: undefined, duration: 60 }]);
			}
			return;
		}

		// Проверяем, есть ли новые расписания с ID из API
		const valueIds = value.map(s => s.id).filter(Boolean).sort();
		const currentIds = schedules.map(s => s.id).filter(Boolean).sort();
		const hasNewIds = valueIds.length > 0 && valueIds.some(id => !currentIds.includes(id));
		
		if (hasNewIds) {
			const parsed = parseSchedules(value);
			console.log('🟢 [EventScheduleForm] Обнаружены новые расписания из API, обновляем:', parsed);
			setSchedules(parsed);
		} else {
			console.log('🟢 [EventScheduleForm] value не содержит новых данных из API, сохраняем текущие расписания (включая частично заполненные)');
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [value]);

	console.log('🔵 [EventScheduleForm] Рендер с расписаниями:', schedules.length, schedules);

	// Убеждаемся, что всегда есть хотя бы одно расписание для отображения
	const displaySchedules = schedules.length > 0 
		? schedules 
		: [{ date: undefined, time: undefined, duration: 60 }];

	return (
		<div>
			<Space direction="vertical" style={{ width: '100%' }} size="middle">
				{displaySchedules.map((schedule, index) => (
					<Card
						key={schedule.id || `schedule-${index}`}
						size="small"
						style={{
							background: "var(--page-surface)",
							border: "1px solid var(--border-color)",
							color: "var(--text-primary)",
						}}
						title={
							<span style={{ color: "var(--text-primary)" }}>
								Расписание #{index + 1}
							</span>
						}
						extra={
							displaySchedules.length > 1 && (
								<Button
									type="text"
									danger
									icon={<DeleteOutlined />}
									onClick={() => handleRemoveSchedule(index)}
									style={{ color: "#ff4d4f" }}
								>
									Удалить
								</Button>
							)
						}
					>
						<Row gutter={[16, 16]}>
							<Col span={8}>
								<Form.Item
									label={
										<span style={{ color: "var(--text-primary)" }}>
											Дата
										</span>
									}
									required
								>
									<DatePicker
										value={schedule.date}
										onChange={(val) => handleScheduleChange(index, 'date', val)}
										style={{ width: '100%' }}
										size="large"
										className="event-form-datepicker"
									/>
								</Form.Item>
							</Col>
							<Col span={8}>
								<Form.Item
									label={
										<span style={{ color: "var(--text-primary)" }}>
											Время
										</span>
									}
									required
								>
									<TimePicker
										value={schedule.time}
										onChange={(val) => handleScheduleChange(index, 'time', val)}
										style={{ width: '100%' }}
										size="large"
										format="HH:mm"
										className="event-form-timepicker"
									/>
								</Form.Item>
							</Col>
							<Col span={8}>
								<Form.Item
									label={
										<span style={{ color: "var(--text-primary)" }}>
											Продолжительность (мин)
										</span>
									}
									required
								>
									<InputNumber
										value={schedule.duration}
										onChange={(val) => handleScheduleChange(index, 'duration', val)}
										style={{ width: '100%' }}
										size="large"
										min={1}
										placeholder="60"
										className="event-form-input-number"
									/>
								</Form.Item>
							</Col>
						</Row>
					</Card>
				))}
			</Space>
			<Button
				type="dashed"
				onClick={handleAddSchedule}
				icon={<PlusOutlined />}
				style={{
					width: '100%',
					marginTop: 16,
					borderColor: "rgba(64, 169, 255, 0.6)",
					borderStyle: "dashed",
					color: "#40a9ff",
					background: "rgba(64, 169, 255, 0.1)",
				}}
				size="large"
				onMouseEnter={(e) => {
					e.currentTarget.style.borderColor = "rgba(64, 169, 255, 0.8)";
					e.currentTarget.style.color = "#69c0ff";
					e.currentTarget.style.background = "rgba(64, 169, 255, 0.15)";
				}}
				onMouseLeave={(e) => {
					e.currentTarget.style.borderColor = "rgba(64, 169, 255, 0.6)";
					e.currentTarget.style.color = "#40a9ff";
					e.currentTarget.style.background = "rgba(64, 169, 255, 0.1)";
				}}
			>
				Добавить расписание
			</Button>
		</div>
	);
};

export default EventScheduleForm;

