'use client'

import {useState} from "react";
import {useRouter, usePathname} from "next/navigation";
import {Drawer, Button} from "antd";
import {MenuOutlined, CloseOutlined} from "@ant-design/icons";
import useBreakpoint from "antd/es/grid/hooks/useBreakpoint";
import {GlassmorphismNav} from "@/components/public";
import Link from "next/link";
import stylesNav from "@/components/public/GlassmorphismNav.module.css";
import styles from './header.module.css';

type NavSubItem = {
    label: string;
    href: string;
};

type NavItem = {
    label: string;
    href: string;
    subItems?: NavSubItem[];
};

const navItems: NavItem[] = [
    {label: 'О компании', href: '/about'},
    {label: 'Услуги', href: '/services'},
    {label: 'Новости', href: '/news'},
    {label: 'Статьи', href: '/articles'},
    {label: 'Контакты', href: '/contacts'},
];

export const Header = () => {
    const router = useRouter();
    const screens = useBreakpoint();
    const isMobile = !screens.lg;
    const [open, setOpen] = useState(false);
    usePathname();

    const handleNavClick = (href?: string) => {
        if (href) router.push(href);
        setOpen(false);
    };

    return (
        <header className={styles.header}>
            <div className={styles['header__content']}>
                {!isMobile && (
                    <div className={styles['header__nav']}>
                        <GlassmorphismNav/>
                    </div>
                )}

                {isMobile && (
                    <Button
                        className={styles['header__burger']}
                        type="text"
                        icon={<MenuOutlined/>}
                        onClick={() => setOpen(true)}
                    />
                )}
            </div>

            {isMobile && (
                <Drawer
                    placement="right"
                    onClose={() => setOpen(false)}
                    open={open}
                    closeIcon={<CloseOutlined/>}
                    className={styles.drawer}
                >
                    <nav className={stylesNav.nav} style={{width: '100%'}}>
                        <div className={stylesNav['nav__container']}
                             style={{flexDirection: 'column', alignItems: 'stretch'}}>
                            {navItems.map((item, index) => {
                                if (item.subItems?.length) {
                                    return (
                                        <div key={`${item.href}-${index}`}
                                             style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                                            <Link
                                                href={item.href}
                                                className={stylesNav['nav__item']}
                                                style={{justifyContent: 'flex-start', width: '100%'}}
                                                onClick={() => setOpen(false)}
                                            >
                                                <span className={stylesNav['nav__label']}>{item.label}</span>
                                            </Link>
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: 6,
                                                paddingLeft: 12
                                            }}>
                                                {item.subItems.map((subItem, subIndex) => (
                                                    <Link
                                                        key={`${subItem.href}-${subIndex}`}
                                                        href={subItem.href}
                                                        className={stylesNav['nav__dropdown-item']}
                                                        style={{justifyContent: 'flex-start'}}
                                                        onClick={() => setOpen(false)}
                                                    >
                                                        <span className={stylesNav['nav__label']}>{subItem.label}</span>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <Link
                                        key={`${item.href}-${index}`}
                                        href={item.href}
                                        className={stylesNav['nav__item']}
                                        style={{justifyContent: 'flex-start', width: '100%'}}
                                        onClick={() => setOpen(false)}
                                    >
                                        <span className={stylesNav['nav__label']}>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>
                </Drawer>
            )}
        </header>
    )
}

export default Header;
