import { notFound } from 'next/navigation';
import { mockTimetable } from '@/data/timetable';
import { mockBusPlan } from '@/data/busPlan';
import SeatingPlanVisualization from '@/components/SeatingPlanVisualization';
import { SeatingPlanModel } from '@/models';
import styles from './page.module.css';

export const dynamic = 'force-dynamic';

type PageParams = { id?: string };

type PageProps = {
  params?: Promise<PageParams>;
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

export default async function FlightDetailsPage({ params }: PageProps) {
  const resolvedParams = params ? await params : undefined;
  const flightId = resolvedParams?.id;

  if (!flightId) {
    notFound();
  }

  const flight = mockTimetable.find((item) => item.id === flightId);

  if (!flight) {
    notFound();
  }

  const busPlanWithLabels = {
    ...mockBusPlan,
    zones: mockBusPlan.zones.map((zone) => {
      const rowsSorted = [...zone.rows].sort(
        (a, b) => (a.position?.x || 0) - (b.position?.x || 0)
      );
      const labelById = new Map(
        rowsSorted.map((row, index) => [row.uuid, String(index + 1)])
      );
      return {
        ...zone,
        rows: zone.rows.map((row) => ({
          ...row,
          display_label: labelById.get(row.uuid) || row.row_number,
        })),
      };
    }),
  };

  const seatingPlan = SeatingPlanModel.fromJson({
    id: `bus-plan-${flight.id}`,
    hallId: `bus-${flight.id}`,
    name: 'Bus Plan',
    data: busPlanWithLabels,
  });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <p className={styles.kicker}>Рейс</p>
        <h1 className={styles.title}>{flight.from} — {flight.to}</h1>
        <p className={styles.subtitle}>
          Отправление: {formatDateTime(flight.departure)}
        </p>
      </div>

      <div className={styles.grid}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Маршрут</h2>
          <div className={styles.routeRow}>
            <span>{flight.from}</span>
            <span className={styles.routeArrow}>→</span>
            <span>{flight.to}</span>
          </div>
          {flight.stops.length > 0 ? (
            <div className={styles.stops}>
              <p className={styles.cardLabel}>Остановки по пути</p>
              <ul className={styles.list}>
                {flight.stops.map((stop) => (
                  <li key={stop}>{stop}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className={styles.cardText}>Остановок по пути нет.</p>
          )}
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Стоимость и места</h2>
          <p className={styles.price}>{formatPrice(flight.price)}</p>
          <p className={styles.cardText}>Свободных мест: {flight.freeSeats}</p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Водитель</h2>
          <p className={styles.cardText}>{flight.driver.name}</p>
          <p className={styles.cardText}>Стаж: {flight.driver.experienceYears} лет</p>
          <p className={styles.cardText}>Телефон: {flight.driver.phone}</p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Автобус</h2>
          <p className={styles.cardText}>Номер: {flight.bus.plateNumber}</p>
          <p className={styles.cardText}>Модель: {flight.bus.model}</p>
          <p className={styles.cardText}>Вместимость: {flight.bus.capacity} мест</p>
          <p className={styles.cardText}>
            Последнее ТО: {new Date(flight.bus.lastServiceDate).toLocaleDateString('ru-RU')}
          </p>
        </section>
      </div>

      <section className={styles.planSection}>
        <h2 className={styles.cardTitle}>Схема автобуса</h2>
        <div className={styles.planCard}>
          <SeatingPlanVisualization
            seatingPlan={seatingPlan}
            seats={[]}
            hallId={`bus-${flight.id}`}
            viewMode="plan"
          />
        </div>
      </section>
    </div>
  );
}
