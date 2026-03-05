import WithChildren from "@/types/WithChildren"
import Link from "next/link"
import { FC } from "react"

type BreadcrumbProps = {
    href: string
}

const Breadcrumb: FC<BreadcrumbProps & WithChildren> = ({ href, children}) => {
    return (
        <div>
            <Link href={href}>{children}</Link>
        </div>
    )
}

export { Breadcrumb }