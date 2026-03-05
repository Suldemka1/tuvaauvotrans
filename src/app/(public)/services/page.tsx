import styles from '../simple-page.module.css';

export const dynamic = 'force-dynamic';

export default function ServicesPage() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Услуги</h1>
      <p className={styles.subtitle}>
        Компания предоставляет пассажирские перевозки в пределах Республики Тыва и
        по междугородним направлениям. Дополнительные сервисы будут уточнены в
        процессе запуска.
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Основные направления</h2>
        <ul className={styles.list}>
          <li>Регулярные междугородние маршруты.</li>
          <li>Пассажирские перевозки по региону.</li>
          <li>Организация поездок по согласованию с заказчиком.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Сервис</h2>
        <p className={styles.text}>
          Мы внедряем единые стандарты обслуживания и готовим систему продажи
          билетов для будущего онлайн-бронирования.
        </p>
      </section>
    </div>
  );
}
