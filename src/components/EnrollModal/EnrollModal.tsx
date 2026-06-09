import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { api } from "../../api";
import {
  CalendarIcon,
  ErrorIcon,
  UserPlusIcon,
  WarningIcon,
} from "../../icons";
import type { Class, Course, User } from "../../types";
import styles from "./EnrollModal.module.css";

const emailSchema = z.string("Digite um e-mail válido");

interface Props {
  course: Course;
  cls: Class;
  findByEmail: (email: string) => User | undefined;
  onClose: () => void;
}

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function EnrollModal({
  course,
  cls,
  findByEmail,
  onClose,
}: Props) {
  const [email, setEmail] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [foundUser, setFoundUser] = useState<User | null>(null);
  const [lookupDone, setLookupDone] = useState(false);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (userId: number) =>
      api.enrollments.create({ userId, classId: cls.id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-courses"] });
    },
  });

  const handleEmailChange = (email: string) => {
    setEmail(email);
    setFoundUser(null);
    setLookupDone(false);
    setEmailErr("");
    mutation.reset();
  };

  const handleSearch = () => {
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) {
      setEmailErr(parsed.error.issues[0].message);
      return;
    }
    const user = findByEmail(email.trim());
    setFoundUser(user ?? null);
    setLookupDone(true);
  };

  const handleEnroll = () => {
    if (!foundUser) return;
    mutation.mutate(foundUser.id);
  };

  const success = mutation.isSuccess;

  return (
    <div
      className={styles["modal-overlay"]}
      onClick={(e) => e.target === e.currentTarget && !success && onClose()}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal
        aria-labelledby="modal-title"
      >
        <div className={styles["modal__header"]}>
          <div>
            <div className={styles["modal__title"]} id="modal-title">
              Matricular-se na Turma
            </div>
            <div className={styles["modal__subtitle"]}>{course.title}</div>
          </div>
          <button
            className={styles["modal__close"]}
            onClick={onClose}
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        <div className={styles["modal__body"]}>
          <div className={styles["class-summary"]}>
            <span className={styles["class-summary__course"]}>
              {course.title}
            </span>
            <span className={styles["class-summary__name"]}>{cls.title}</span>
            <span className={styles["class-summary__detail"]}>
              <CalendarIcon size={15} /> {formatDate(cls.start_date)} –{" "}
              {formatDate(cls.end_date)} · <UserPlusIcon size={15} />{" "}
              {cls.vacancies} vagas
            </span>
          </div>

          {success ? (
            <div className="feedback feedback--success">
              ✅ Matrícula realizada com sucesso! Boa sorte na turma{" "}
              <strong>{cls.title}</strong>.
            </div>
          ) : (
            <>
              <div className="field">
                <label className="label label--req" htmlFor="enroll-email">
                  Seu e-mail cadastrado
                </label>
                <div className={styles["email-row"]}>
                  <input
                    id="enroll-email"
                    type="email"
                    className="input"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    autoFocus
                  />
                  <button
                    className="btn btn--outline"
                    onClick={handleSearch}
                    disabled={!email.trim()}
                  >
                    Buscar
                  </button>
                </div>
                {emailErr && (
                  <span className="hint hint--error">{emailErr}</span>
                )}
              </div>

              {lookupDone && foundUser && (
                <div className={styles["user-found"]}>
                  <div className={styles["user-found__avatar"]}>
                    {foundUser.name[0]}
                  </div>
                  <div className={styles["user-found__info"]}>
                    <div className={styles["user-found__name"]}>
                      {foundUser.name}
                    </div>
                    <div className={styles["user-found__email"]}>
                      {foundUser.email}
                    </div>
                  </div>
                </div>
              )}

              {lookupDone && !foundUser && (
                <div className="feedback feedback--error">
                  <ErrorIcon />
                  <span>
                    E-mail não encontrado. <strong>Cadastre-se</strong> primeiro
                    na aba "Cadastro".
                  </span>
                </div>
              )}

              {mutation.isError && (
                <div className="feedback feedback--error">
                  <WarningIcon />
                  <span>{(mutation.error as Error).message}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className={styles["modal__footer"]}>
          <button className="btn btn--outline" onClick={onClose}>
            {success ? "Fechar" : "Cancelar"}
          </button>
          {!success && (
            <button
              className="btn btn--success"
              onClick={handleEnroll}
              disabled={!foundUser || mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <span className="spinner spinner--sm" /> Matriculando...
                </>
              ) : (
                "Confirmar Matrícula"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
