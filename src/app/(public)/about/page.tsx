import styles from '../simple-page.module.css';

export const dynamic = 'force-dynamic';

export default function AboutPage() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>О компании</h1>
      <p className={styles.subtitle}>
        ООО «Туваавтотранс» — оператор пассажирских перевозок по Республике Тыва и
        междугородним направлениям. Мы развиваем маршрутную сеть и работаем над
        повышением надежности и доступности поездок.
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Наша миссия</h2>
        <p className={styles.text}>
          Обеспечивать безопасные, регулярные и комфортные пассажирские перевозки,
          объединяя города и населенные пункты региона.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Приоритеты</h2>
        <ul className={styles.list}>
          <li>Безопасность пассажиров и соблюдение регламентов.</li>
          <li>Стабильное расписание и контроль качества обслуживания.</li>
          <li>Развитие междугородних маршрутов и обновление автопарка.</li>
        </ul>
      </section>
    </div>
  );
}
