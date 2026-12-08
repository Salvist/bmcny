import Image from "next/image";
import styles from "./welcome.module.css";

export default function WelcomeTree() {
  return (
    <Image
      className={styles.tree}
      src="/welcome-tree.webp"
      alt=""
      width={405}
      height={444}
      sizes="(min-width: 768px) 340px, 200px"
      preload
    />
  );
}
