import type { Topic } from "../../types";
import { TOPICS, TOPIC_LABELS } from "../../types";
import styles from "./CourseFilters.module.css";

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  selectedTopics: Topic[];
  onTopicToggle: (t: Topic) => void;
}

export default function CourseFilters({
  search,
  onSearchChange,
  selectedTopics,
  onTopicToggle,
}: Props) {
  return (
    <div className={styles["filters-bar"]}>
      <div className={styles["filters-bar__search"]}>
        <input
          type="search"
          className="input input--search"
          placeholder="Buscar por título..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Buscar cursos"
        />
      </div>

      <div>
        <div className={styles["filters-bar__section-label"]}>
          Filtrar por tema
        </div>
        <div className={styles["topic-chips"]}>
          {TOPICS.map((topic) => (
            <label
              key={topic}
              className={`${styles["topic-chip"]} ${selectedTopics.includes(topic) ? styles["is-checked"] : ""}`}
            >
              <input
                type="checkbox"
                checked={selectedTopics.includes(topic)}
                onChange={() => onTopicToggle(topic)}
              />
              {TOPIC_LABELS[topic]}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
