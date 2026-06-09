import type { Topic } from "../../types";
import { TOPIC_LABELS } from "../../types";
import styles from "./TopicBadge.module.css";

interface Props {
  topic: Topic;
}

export default function TopicBadge({ topic }: Props) {
  return (
    <span
      className={`${styles["topic-badge"]} ${styles[`topic-badge--${topic}`]}`}
    >
      {TOPIC_LABELS[topic]}
    </span>
  );
}
