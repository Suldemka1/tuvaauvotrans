import PublicLayout from "@/app/(public)/layout";
import { NewsSection, ServicesSection, Timetable } from "@/components/public";
import { publicService } from "@/services/publicService";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function Home() {
	const news = await publicService.getLatestNews(5);
	const services = [
		{
			id: "service-troika",
			title: "Карта «Тройка»",
			description:
				"Единый проездной для быстрых оплат и удобного контроля расходов.",
			imageSrc: "/images/troika.png",
			href: "/articles/service-troika",
		},
		{
			id: "service-qr-ticket",
			title: "QR-билет",
			description:
				"Цифровой билет в телефоне для быстрой посадки и проверки.",
			imageSrc: "/images/qr-bilet.png",
			href: "/articles/service-qr-ticket",
		},
	];

	return (
		<PublicLayout>
			<div className={styles.container}>
				<Timetable />

				<section className={styles.intro}>
					<p className={styles["intro-kicker"]}>ООО «Туваавтотранс»</p>
					<h1 className={styles["intro-title"]}>
						Пассажирские перевозки по Республике Тыва и междугородние рейсы
					</h1>
					<p className={styles["intro-text"]}>
						Мы обеспечиваем регулярные маршруты, организуем комфортные поездки
						и работаем над улучшением сервиса для пассажиров по всей республике.
					</p>
				</section>



				{news.length > 0 && (
					<section className={styles["news-section"]}>
						<div className={styles["section-header"]}>
							<h2 className={styles["section-title"]}>Новости компании</h2>
						</div>
						<NewsSection news={news} />
					</section>
				)}

				<section className={styles["services-section"]}>
					<ServicesSection services={services} />
				</section>
			</div>
		</PublicLayout>
	);
}
