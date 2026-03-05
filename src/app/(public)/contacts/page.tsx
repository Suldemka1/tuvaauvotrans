import styles from '../simple-page.module.css';

export const dynamic = 'force-dynamic';

export default function ContactsPage() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Контакты</h1>
      <p className={styles.subtitle}>
        Свяжитесь с нами удобным способом или посетите пункт обслуживания пассажиров.
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Адреса</h2>
        <p className={styles.text}>Юридический адрес: пгт. Каа-Хем, улица Кирова д. 1а</p>
        <p className={styles.text}>Адрес обслуживания пассажиров: г. Кызыл, улица Кочетова д. 3</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Связь</h2>
        <p className={styles.text}>
          Телефон: <a href="tel:+73942237030">+7 (39422) 3-70-30</a>
        </p>
        <p className={styles.text}>
          Email: <a href="mailto:tuvaavtotrans@mail.ru">tuvaavtotrans@mail.ru</a>
        </p>
        <p className={styles.text}>
          ВКонтакте: <a href="https://vk.com/tuvaavtotrans">vk.com/tuvaavtotrans</a>
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Реквизиты</h2>
        <p className={styles.text}>ИНН: 1700004820</p>
      </section>
    </div>
  );
}
