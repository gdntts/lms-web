import { useState } from "react";
import styles from "./Header.module.css";

type Page = "courses" | "register" | "enrollments";

interface Props {
  page: Page;
  onNavigate: (p: Page) => void;
}

const NAV_ITEMS: { id: Page; label: string }[] = [
  { id: "courses", label: "Cursos" },
  { id: "register", label: "Cadastro" },
  { id: "enrollments", label: "Minhas Matrículas" },
];

export default function Header({ page, onNavigate }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (page: Page) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <header className={styles.header}>
      <div className={styles["header__inner"]}>
        <button
          className={styles["header__brand"]}
          onClick={() => navigate("courses")}
          aria-label="Ir para página inicial"
        >
          <img
            src="/logo.svg"
            alt="LMS"
            className={styles["header__logo-svg"]}
          />
        </button>

        <nav
          className={`${styles["header__nav"]} ${menuOpen ? styles["is-open"] : ""}`}
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`${styles["header__nav-btn"]} ${page === item.id ? styles.active : ""}`}
              onClick={() => navigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          className={styles["header__hamburger"]}
          aria-label="Abrir menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
