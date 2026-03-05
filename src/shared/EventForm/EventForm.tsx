'use client';

import { FC, useEffect, useMemo, useState } from "react";
import { Form, Card, Row, Col, message } from "antd";
import dayjs from "dayjs";
import useSWR from "swr";
import { Event, EventSchedule } from "@/entities/Event";
import { normalizeImageUrl } from "@/utils/imageUtils";
import type { ExistingMediaFile } from "@/shared/ui/admin/MediaSection";
import { Hall } from "@/models/Hall";
import ticketingService from "@/services/ticketingService";
import EventFormHeader from "./components/EventFormHeader";
import { BaseInfoFields } from "./components/BaseInfoFields";
import HallSelectField from "./components/HallSelectField";
import EventScheduleSection from "./components/EventScheduleSection";
import TicketSaleSection from "./components/TicketSaleSection";
import ExistingMedia from "./components/ExistingMedia";
import MediaUploads from "./components/MediaUploads";
import FormActions from "./components/FormActions";
import PreviewModal from "./components/PreviewModal";

export type EventFormMedia = {
	cover: File | null;
	gallery: File[];
	audio: File[];
	video: File[];
};

export type EventFormSubmit = {
	values: Record<string, any>;
	schedules: EventSchedule[];
	media: EventFormMedia;
};

type EventFormProps = {
	title?: string;
	subtitle?: string;
	event?: Event;
	isLoading?: boolean;
	onSubmit: (payload: EventFormSubmit) => Promise<void>;
	onCancel: () => void;
	onRemoveExistingImage?: (id: string) => Promise<void> | void;
	onRemoveExistingCover?: () => Promise<void> | void;
};

const DEFAULT_CATEGORY = "Разное";

const EventForm: FC<EventFormProps> = ({
	title,
	subtitle,
	event,
	onSubmit,
	onCancel,
	isLoading = false,
	onRemoveExistingImage,
	onRemoveExistingCover,
}) => {
	const [form] = Form.useForm();
	const [previewVisible, setPreviewVisible] = useState(false);

	const [coverFile, setCoverFile] = useState<File | null>(null);
	const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
	const [audioFiles, setAudioFiles] = useState<File[]>([]);
	const [videoFiles, setVideoFiles] = useState<File[]>([]);
	const [schedules, setSchedules] = useState<EventSchedule[]>([]);
	const [category, setCategory] = useState(event?.category || DEFAULT_CATEGORY);
	const [selectedHallId, setSelectedHallId] = useState<string | undefined>(event?.hallId);

	const existingCover = useMemo(() => {
		if (!event?.cover?.link) return undefined;
		const url = normalizeImageUrl(event.cover.link) || event.cover.link;
		return url ? { url, name: event.cover.originalName || "Обложка" } : undefined;
	}, [event?.cover]);

	const existingImages = useMemo<ExistingMediaFile[]>(() => {
		const primaryImages = event?.images && event.images.length > 0 ? event.images : [];
		const fallbackFiles = event?.files && event.files.length > 0 ? event.files : [];
		const source = primaryImages.length > 0 ? primaryImages : fallbackFiles;
		return source
			.filter((file) => file?.id && file?.link)
			.map((file) => {
				const url = normalizeImageUrl(file.link) || file.link;
				return {
					id: file.id,
					name: file.originalName || file.link.split("/").pop() || file.id,
					url,
					type: file.type || "image",
				};
			});
	}, [event?.files, event?.images]);

	const {
		data: halls = [],
		isLoading: hallsLoading,
	} = useSWR<Hall[]>("event-halls", () => ticketingService.getHalls(), { revalidateOnFocus: false });

	useEffect(() => {
		const rawSchedules =
			event?.schedules && event.schedules.length > 0
				? event.schedules.filter((s) => s.startDate)
				: event?.startDate
					? [{ startDate: event.startDate, duration: 60 }]
					: [];
		const seen = new Set<string>();
		const initialSchedules = rawSchedules.filter((s) => {
			const key = s.id ?? (s.startDate ? `${s.startDate}-${s.duration ?? 60}` : null);
			if (!key || seen.has(key)) return false;
			seen.add(key);
			return true;
		});
		setSchedules(initialSchedules);

		form.setFieldsValue({
			rating: 4.5,
			category: event?.category || DEFAULT_CATEGORY,
			isActive: event?.isActive ?? true,
			hallId: event?.hallId,
			location: event?.location || "",
			name: event?.name || "",
			description: event?.description || "",
			price: event?.price,
			eventType: (event as any)?.eventType || "event",
			capacity: (event as any)?.capacity || 100,
			date: event?.startDate ? dayjs(event.startDate) : undefined,
			time: event?.startDate ? dayjs(event.startDate) : undefined,
			ticketSaleStartDate: event?.ticketSaleStartDate ? dayjs(event.ticketSaleStartDate) : undefined,
			ticketSaleEndDate: event?.ticketSaleEndDate ? dayjs(event.ticketSaleEndDate) : undefined,
		});
	}, [event, form]);

	useEffect(() => {
		if (halls.length === 0) return;
		const currentHallId = event?.hallId || form.getFieldValue("hallId");
		if (!currentHallId) return;
		const selectedHall = halls.find((h: Hall) => h.id === currentHallId);
		if (selectedHall) {
			setSelectedHallId(currentHallId);
			form.setFieldsValue({
				hallId: currentHallId,
				location: selectedHall.address || "",
			});
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [halls, event?.hallId]);

	const handleHallChange = (hallId: string) => {
		setSelectedHallId(hallId);
		const selectedHall = halls.find((h: Hall) => h.id === hallId);
		if (selectedHall) {
			form.setFieldsValue({
				hallId: hallId,
				location: selectedHall.address || "",
			});
		}
	};

	const handleSubmit = async (values: Record<string, any>) => {
		const payload: EventFormSubmit = {
			values,
			schedules,
			media: {
				cover: coverFile,
				gallery: galleryFiles,
				audio: audioFiles,
				video: videoFiles,
			},
		};
		await onSubmit(payload);
	};

	const previewPrice = useMemo(() => form.getFieldValue("price"), [form]);

	return (
		<div style={{ color: "var(--text-primary)" }}>
			<EventFormHeader title={title} subtitle={subtitle} onPreview={() => setPreviewVisible(true)} />

			<div className="p-6">
				<Form
					form={form}
					layout="vertical"
					onFinish={handleSubmit}
					onFinishFailed={() => message.error("Пожалуйста, заполните обязательные поля")}
				>
					<Row gutter={[24, 24]}>
						<Col span={24}>
							<Card
								title={<span style={{ color: "var(--text-primary)" }}>Основная информация</span>}
								className="glass-card shadow-sm"
							>
								<Row gutter={[16, 16]}>
									<BaseInfoFields form={form} category={category} onCategoryChange={setCategory} />

									<HallSelectField
										form={form}
										halls={halls}
										loading={hallsLoading}
										selectedHallId={selectedHallId}
										onSelectHall={handleHallChange}
										disabled={Boolean(event?.id)}
									/>

									<EventScheduleSection schedules={schedules} onSchedulesChange={setSchedules} />

									<TicketSaleSection />

									{/*<ExistingMedia*/}
									{/*	event={event}*/}
									{/*	onRemoveCover={onRemoveExistingCover ?? (() => {})}*/}
									{/*	onRemoveImage={onRemoveExistingImage ?? (() => {})}*/}
									{/*/>*/}

									<MediaUploads
										coverFile={coverFile}
										setCoverFile={setCoverFile}
										galleryFiles={galleryFiles}
										setGalleryFiles={setGalleryFiles}
										existingCover={existingCover}
										existingImages={existingImages}
										onRemoveExistingCover={onRemoveExistingCover}
										onRemoveExistingImage={onRemoveExistingImage}
									/>
								</Row>
							</Card>
						</Col>
					</Row>

					<br />
					<FormActions
						isLoading={isLoading}
						onCancel={onCancel}
						primaryLabel={isLoading ? "Сохранение..." : "Сохранить"}
					/>
				</Form>
			</div>

			<PreviewModal
				open={previewVisible}
				onClose={() => setPreviewVisible(false)}
				category={category}
				price={previewPrice}
				name={form.getFieldValue("name")}
			/>
		</div>
	);
};

export default EventForm;














