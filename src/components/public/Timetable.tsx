'use client';

import {useMemo, useState} from 'react';
import {mockTimetable, TimetableItem} from '@/data/timetable';
import styles from './Timetable.module.css';
import Link from 'next/link';
import {DatePicker} from "antd";
import dayjs from "dayjs";

const toDateInputValue = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const formatDateTime = (value: string) => {
    const date = new Date(value);
    const datePart = date.toLocaleDateString('ru-RU');
    const timePart = date.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
    });
    return `${datePart}, ${timePart}`;
};

const formatPrice = (price: number) => `${price.toLocaleString('ru-RU')} ₽`;

export const Timetable = () => {
    const [selectedDate, setSelectedDate] = useState(() => toDateInputValue(new Date()));

    const items = useMemo(() => {
        return mockTimetable
            .filter((item) => item.departure.startsWith(selectedDate))
            .sort((firstItem, secondItem) => {
                return new Date(firstItem.departure).getTime() - new Date(secondItem.departure).getTime();
            });
    }, [selectedDate]);

    return (
        <section className={styles.section}>
            <div className={styles.header}>
                <div>
                    <p className={styles.kicker}>Расписание рейсов</p>
                    <h2 className={styles.title}>Актуальные отправления</h2>
                    <p className={styles.subtitle}>
                        Выберите дату, чтобы посмотреть доступные рейсы и время отправления.
                    </p>
                </div>
                <div className={styles.filter}>
                    <label className={styles.label} htmlFor="timetable-date">
                        Дата отправления
                    </label>
                    <DatePicker
                        id="timetable-date"
                        format={"DD.MM.YYYY"}
                        className={styles.input}
                        disabledDate={(current) => {
                            const customDate = dayjs().format("YYYY-MM-DD");
                            return current && current < dayjs(customDate, "YYYY-MM-DD");
                        }}
                        value={dayjs(selectedDate)}
                        onChange={(event) => setSelectedDate(event.format('YYYY-MM-DD'))}
                    />
                </div>
            </div>

            <div className={styles.table}>
                <div className={styles.tableHeader}>
                    <span>Город отправления</span>
                    <span>Город назначения</span>
                    <span>Стоимость</span>
                    <span>Дата и время отправления</span>
                </div>
                {items.length === 0 ?
                    (
                        <div className={styles.empty}>
                            На выбранную дату рейсы не найдены.
                        </div>
                    ) :
                    (
                        <div className={styles.tableBody}>
                            {items.map((item: TimetableItem) => (
                                <div key={item.id} className={styles.row}>
                                    <span>{item.from}</span>
                                    <span>{item.to}</span>
                                    <span className={styles.price}>{formatPrice(item.price)}</span>
                                    <div className={styles.actions}>
                                        <span>{formatDateTime(item.departure)}</span>
                                        <Link href={`/flight/${item.id}`} className={styles.detailsButton}>
                                            Подробнее
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
            </div>
        </section>
    );
};
