import { ReactNode } from "react";
import styles from "./layout.module.css";

export default function BlankLayout({ children }: { children: ReactNode }) {
  return <div className={styles.wrapper}>{children}</div>;
}



