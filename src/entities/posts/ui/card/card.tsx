'use client'

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FC } from "react";
import styles from './card.module.css';

type PostCardProps = {
    data: {
        id: number
    }
}

const PostCard: FC<PostCardProps> = ({ data }) => {
    const router = useRouter();

    const handleCardClick = () => {
        router.push(`/news/${data.id}`);
    }

    return (
        <div className={styles.card} onClick={handleCardClick}>
            <div className={styles['card__content']}>
                <div className={styles['card__media']}>
                    <Image 
                        src="/card-media.jpg" 
                        alt="card-media" 
                        width={350} 
                        height={240} 
                        className={styles['card__image']} 
                        draggable={false} 
                    />
                </div>
                <div className={styles['card__info']}>
                    <div className={styles['card__tags']}>
                        <div className={styles['card__tags']}>
                            {["Культура"].map((item) => (
                                <div key={item} className={styles['card__tag']}>{item}</div>
                            ))}
                        </div>
                    </div>
                    <div className={styles['card__text']}>
                        <div className={styles['card__title']}>
                            <h1 className={styles['card__title-text']}>
                                #{data.id} Lorem ipsum dolor sit amet consectetur adipisicing elit.
                            </h1>
                        </div>
                        <p className={styles['card__description']}>
                            Lorem ipsum dolor sit amet consectetur adipisicing elit.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export { PostCard };