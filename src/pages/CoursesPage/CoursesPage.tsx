import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { api } from "../../api";
import CourseCard from "../../components/CourseCard/CourseCard";
import CourseFilters from "../../components/CourseFilters/CourseFilters";
import EnrollModal from "../../components/EnrollModal/EnrollModal";
import StateMessage from "../../components/StateMessage/StateMessage";
import type { Class, Course, Topic, User } from "../../types";
import styles from "./CoursesPage.module.css";

interface Props {
  findByEmail: (email: string) => User | undefined;
}

interface EnrollTarget {
  course: Course;
  cls: Class;
}

export default function CoursesPage({ findByEmail }: Props) {
  const [search, setSearch] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<Topic[]>([]);
  const [enrollTarget, setEnrollTarget] = useState<EnrollTarget | null>(null);

  const {
    data: courses = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["courses"],
    queryFn: () => api.courses.list(),
    staleTime: 1000 * 60,
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchTitle = !term || course.title.toLowerCase().includes(term);
      const matchTopic =
        selectedTopics.length === 0 || selectedTopics.includes(course.topic);
      return matchTitle && matchTopic;
    });
  }, [courses, search, selectedTopics]);

  const toggleTopic = (topic: Topic) =>
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic],
    );

  return (
    <div>
      <div className="page-header">
        <h1>Cursos Disponíveis</h1>
        <p>Explore os cursos com turmas abertas para matrícula.</p>
      </div>

      <CourseFilters
        search={search}
        onSearchChange={setSearch}
        selectedTopics={selectedTopics}
        onTopicToggle={toggleTopic}
      />

      {isLoading && (
        <StateMessage variant="loading">Carregando cursos...</StateMessage>
      )}

      {isError && (
        <StateMessage variant="error">{(error as Error).message}</StateMessage>
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <StateMessage variant="empty" icon="🔍">
          Nenhum curso encontrado com os filtros aplicados.
        </StateMessage>
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <div className={styles["courses-grid"]}>
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEnroll={(cls) => setEnrollTarget({ course, cls })}
            />
          ))}
        </div>
      )}

      {enrollTarget && (
        <EnrollModal
          course={enrollTarget.course}
          cls={enrollTarget.cls}
          findByEmail={findByEmail}
          onClose={() => setEnrollTarget(null)}
        />
      )}
    </div>
  );
}
