import PublicHeader from "@/widget/public/header/header"
import {Footer} from "@/components/public"
import localFont from "next/font/local"
import styles from './layout.module.css'
import {AppToolbar} from "@/components/AppToolbar";
import Image from "next/image"

// Принудительно используем динамический рендеринг
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ttTravelsNext = localFont({
    variable: '--font-tt-travels-next',
    display: 'swap',
    src: [
        {path: './fonts/tt-travels-next/TT Travels Next Trial Thin.ttf', weight: '100', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Thin Italic.ttf', weight: '100', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial ExtraLight.ttf', weight: '200', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial ExtraLight Italic.ttf', weight: '200', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Light.ttf', weight: '300', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Light Italic.ttf', weight: '300', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Regular.ttf', weight: '400', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Italic.ttf', weight: '400', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Medium.ttf', weight: '500', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Medium Italic.ttf', weight: '500', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial DemiBold.ttf', weight: '600', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial DemiBold Italic.ttf', weight: '600', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Bold.ttf', weight: '700', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Bold Italic.ttf', weight: '700', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial ExtraBold.ttf', weight: '800', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial ExtraBold Italic.ttf', weight: '800', style: 'italic'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Black.ttf', weight: '900', style: 'normal'},
        {path: './fonts/tt-travels-next/TT Travels Next Trial Black Italic.ttf', weight: '900', style: 'italic'}
    ]
})

const PublicLayout = ({children}: { children: React.ReactNode }) => {
    return (
        <div className={`${styles.layout} ${ttTravelsNext.className}`}>
            <div className={"background_center"}>

            </div>
            <AppToolbar/>
            <PublicHeader/>
            <main className={styles.content}>
                {children}
            </main>
            <Footer/>
        </div>
    )
}

export default PublicLayout