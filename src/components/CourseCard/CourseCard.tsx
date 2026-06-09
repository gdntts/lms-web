import { BookOpenIcon, CalendarIcon, UserPlusIcon } from "../../icons";
import type { Class, Course } from "../../types";
import { formatDate } from "../../utils/format";
import TopicBadge from "../TopicBadge/TopicBadge";
import styles from "./CourseCard.module.css";

interface Props {
  course: Course;
  onEnroll: (cls: Class) => void;
}

export default function CourseCard({ course, onEnroll }: Props) {
  return (
    <article className={styles["course-card"]}>
      {course.image_url ? (
        <img
          className={styles["course-card__image"]}
          src={course.image_url}
          alt={course.title}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      ) : (
        <div className={styles["course-card__image-placeholder"]} aria-hidden>
          <BookOpenIcon />
        </div>
      )}

      <div className={styles["course-card__body"]}>
        <div className={styles["course-card__meta"]}>
          <TopicBadge topic={course.topic} />
        </div>

        <h2 className={styles["course-card__title"]}>{course.title}</h2>
        <p className={styles["course-card__desc"]}>{course.description}</p>

        <div>
          <div className={styles["course-card__classes-heading"]}>
            Turmas disponíveis ({course.classes.length})
          </div>
          <div className={styles["course-card__classes"]}>
            {course.classes.map((cls) => (
              <ClassItem
                key={cls.id}
                cls={cls}
                onEnroll={() => onEnroll(cls)}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

function ClassItem({ cls, onEnroll }: { cls: Class; onEnroll: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const withinPeriod = cls.start_date <= today && today <= cls.end_date;
  const canEnroll = cls.status === "disponivel" && withinPeriod;

  return (
    <div className={styles["class-item"]}>
      <div className={styles["class-item__header"]}>
        <span className={styles["class-item__title"]}>{cls.title}</span>
        <span className={`status-badge status-badge--${cls.status}`}>
          {cls.status === "disponivel" ? "Disponível" : "Encerrado"}
        </span>
      </div>

      <div className={styles["class-item__meta"]}>
        <span className={styles["class-item__meta-item"]}>
          <CalendarIcon size={15} /> {formatDate(cls.start_date)} –{" "}
          {formatDate(cls.end_date)}
        </span>
        <span className={styles["class-item__meta-item"]}>
          <UserPlusIcon size={15} /> {cls.vacancies} vagas
        </span>
      </div>

      <div className={styles["class-item__footer"]}>
        <span />
        {canEnroll ? (
          <button className="btn btn--primary btn--sm" onClick={onEnroll}>
            Matricular-se
          </button>
        ) : (
          <span className={styles["class-item__unavailable"]}>
            {cls.status === "encerrado" ? "Turma encerrada" : "Fora do período"}
          </span>
        )}
      </div>
    </div>
  );
}
