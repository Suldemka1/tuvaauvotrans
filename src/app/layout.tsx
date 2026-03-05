import type { Metadata } from "next";
import { AppToolbar } from '@/components/AppToolbar';
import { AntdProvider } from '@/providers/AntdProvider';
import { I18nProvider } from '@/providers/I18nProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import 'antd/dist/reset.css';
import './globals.css';
import { MapProvider } from "@/providers/MapProvider";
import Script from "next/script";

// Принудительно используем динамический рендеринг для всего приложения
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Туваавтотранс",
  description: 'Корпоративный ресурс ООО /"Тываавтотранс/"',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){
    m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
    k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=106627663', 'ym');

ym(106627663, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});`}
        </Script>
      </head>
      <body className="app-body">
        <noscript>
          <div>
            <img
              src="https://mc.yandex.ru/watch/106627663"
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          </div>
        </noscript>
        <I18nProvider>
          <ThemeProvider>
            <AntdProvider>
              <MapProvider>
                {children}
              </MapProvider>
            </AntdProvider>
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
