'use client'

import Link from 'next/link';
import Image from 'next/image';
import styles from './Footer.module.css';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.content}>
          {/* О компании */}
          <div className={styles.section}>
            <h3 className={styles.title}>О компании</h3>
            <p className={styles.description}>
              ООО «Туваавтотранс» — пассажирские перевозки по Республике Тыва и
              междугородние направления. Работаем над тем, чтобы поездки были
              удобными, безопасными и предсказуемыми.
            </p>
            <div className={styles.logo}>
              <Image
                src="/logo.svg"
                alt="Туваавтотранс"
                width={200}
                height={50}
              />
            </div>
          </div>

          {/* Быстрые ссылки */}
          <div className={styles.section}>
            <h3 className={styles.title}>Разделы</h3>
            <nav className={styles.links}>
              <Link href="/about" className={styles.link}>
                О компании
              </Link>
              <Link href="/services" className={styles.link}>
                Услуги
              </Link>
              <Link href="/news" className={styles.link}>
                Новости
              </Link>
              <Link href="/articles" className={styles.link}>
                Статьи
              </Link>
              <Link href="/contacts" className={styles.link}>
                Контакты
              </Link>
            </nav>
          </div>

          {/* Информация */}
          <div className={styles.section}>
            <h3 className={styles.title}>Информация</h3>
            <nav className={styles.links}>
              <Link href="/" className={styles.link}>
                Главная
              </Link>
              <div className={styles.info}>
                <p className={styles.infoText}>
                  Республика Тыва
                </p>
                <p className={styles.infoText}>
                  Пассажирские перевозки
                </p>
              </div>
            </nav>
          </div>

          {/* Контакты */}
          <div className={styles.section}>
            <h3 className={styles.title}>Контакты</h3>
            <div className={styles.contacts}>
              <p className={styles.contactText}>
                Контакты будут добавлены после согласования с заказчиком.
              </p>
              <div className={styles.copyright}>
                <p className={styles.copyrightText}>
                  © {currentYear} ООО «Туваавтотранс». Все права защищены.
                </p>
              </div>
              <div className={styles.copyright}>
                <p className={styles.copyrightText}>
                  ООО «Туваавтотранс»
                </p>
              </div>

            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <div className={styles.divider} />
          <div className={styles.bottomContent}>
            <p className={styles.bottomText}>
              Пассажирские перевозки по Республике Тыва и междугородние рейсы
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
