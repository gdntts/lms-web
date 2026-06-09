import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../../api";
import StateMessage from "../../components/StateMessage/StateMessage";
import UserSearch from "../../components/UserSearch/UserSearch";
import { BookOpenIcon, CalendarIcon } from "../../icons";
import type { User, UserCourse } from "../../types";
import { TOPIC_LABELS } from "../../types";
import { formatDate } from "../../utils/format";
import styles from "./EnrollmentsPage.module.css";

export default function EnrollmentsPage() {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["users"],
    queryFn: () => api.users.list(),
    staleTime: 1000 * 60,
  });

  const {
    data: enrollments,
    isLoading,
    isError,
    error,
  } = useQuery<UserCourse[]>({
    queryKey: ["user-courses", selectedUser?.id],
    queryFn: () => api.users.getCourses(selectedUser!.id),
    enabled: !!selectedUser,
    staleTime: 1000 * 30,
  });

  return (
    <div>
      <div className="page-header">
        <h1>Minhas Matrículas</h1>
        <p>
          Selecione um usuário para visualizar os cursos em que está
          matriculado.
        </p>
      </div>

      <div className={styles["enrollments-search"]}>
        <UserSearch
          users={users}
          selectedUser={selectedUser}
          onSelect={setSelectedUser}
          onClear={() => setSelectedUser(null)}
        />
      </div>

      {!selectedUser && (
        <StateMessage variant="empty" icon="👆">
          Selecione um usuário para ver suas matrículas.
        </StateMessage>
      )}

      {selectedUser && isLoading && (
        <StateMessage variant="loading">Carregando matrículas...</StateMessage>
      )}

      {selectedUser && isError && (
        <StateMessage variant="error">{(error as Error).message}</StateMessage>
      )}

      {selectedUser && !isLoading && !isError && enrollments?.length === 0 && (
        <StateMessage variant="empty" icon="📋">
          <span>
            <strong>{selectedUser.name}</strong> ainda não está matriculado(a)
            em nenhum curso.
          </span>
        </StateMessage>
      )}

      {selectedUser && !isLoading && enrollments && enrollments.length > 0 && (
        <>
          <p className={styles["enrollment-count"]}>
            <strong>{enrollments.length}</strong> matrícula
            {enrollments.length !== 1 ? "s" : ""} encontrada
            {enrollments.length !== 1 ? "s" : ""} para{" "}
            <strong>{selectedUser.name}</strong>.
          </p>
          <div className={styles["enrollment-list"]}>
            {enrollments.map((uc) => (
              <EnrollmentCard key={uc.class_id} uc={uc} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function EnrollmentCard({ uc }: { uc: UserCourse }) {
  return (
    <div className={styles["enrollment-card"]}>
      <div className={styles["enrollment-card__image-wrap"]}>
        {uc.image_url ? (
          <img
            className={styles["enrollment-card__image"]}
            src={uc.image_url}
            alt={uc.title}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div
            className={styles["enrollment-card__image-placeholder"]}
            aria-hidden
          >
            <BookOpenIcon />
          </div>
        )}
      </div>

      <div className={styles["enrollment-card__body"]}>
        <span className={styles["enrollment-card__topic"]}>
          {uc.topic in TOPIC_LABELS ? TOPIC_LABELS[uc.topic] : uc.topic}
        </span>
        <div className={styles["enrollment-card__course"]}>{uc.title}</div>
        <div className={styles["enrollment-card__class"]}>
          <BookOpenIcon /> {uc.class_title}
        </div>

        <div className={styles["enrollment-card__dates"]}>
          <span className={styles["date-icon-row"]}>
            <CalendarIcon />
            {formatDate(uc.start_date)} – {formatDate(uc.end_date)}
          </span>
        </div>

        <div className={styles["enrollment-card__footer"]}>
          <span>
            Matriculado em{" "}
            {new Date(uc.enrolled_at).toLocaleDateString("pt-BR")}
          </span>
          <span className={`status-badge status-badge--${uc.status}`}>
            {uc.status === "disponivel" ? "Disponível" : "Encerrado"}
          </span>
        </div>
      </div>
    </div>
  );
}
