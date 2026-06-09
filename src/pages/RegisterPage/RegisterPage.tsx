import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";
import { api } from "../../api";
import { WarningIcon } from "../../icons";
import type { User } from "../../types";
import styles from "./RegisterPage.module.css";

const schema = z.object({
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  email: z.string("E-mail inválido"),
});

type FormData = z.infer<typeof schema>;
type FieldErrors = Partial<Record<keyof FormData, string>>;

interface Props {
  onUserCreated: (user: User) => void;
}

export default function RegisterPage({ onUserCreated }: Props) {
  const [form, setForm] = useState<FormData>({ name: "", email: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [created, setCreated] = useState<User | null>(null);

  const mutation = useMutation({
    mutationFn: (data: FormData) => api.users.create(data),
    onSuccess: (user) => {
      onUserCreated(user);
      setCreated(user);
      setForm({ name: "", email: "" });
    },
  });

  const handleChange = (field: keyof FormData, value: string) => {
    setForm((form) => ({ ...form, [field]: value }));
    setErrors((error) => ({ ...error, [field]: undefined }));
    mutation.reset();
    setCreated(null);
  };

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);

    if (!parsed.success) {
      const fieldErrs: FieldErrors = {};

      parsed.error.issues.forEach((err: z.ZodIssue) => {
        const key = err.path[0] as keyof FormData;
        fieldErrs[key] = err.message;
      });

      setErrors(fieldErrs);
      return;
    }
    mutation.mutate(parsed.data);
  };

  return (
    <div className={styles["register-page"]}>
      <div className="page-header">
        <h1>Cadastro de Usuário</h1>
        <p>Crie sua conta para se matricular nos cursos.</p>
      </div>

      <div className={styles["register-card"]}>
        {created && (
          <div className="feedback feedback--success">
            ✅ Conta criada com sucesso! Bem-vindo(a),{" "}
            <strong>{created.name}</strong>. Agora você pode se matricular nos
            cursos.
          </div>
        )}

        {mutation.isError && (
          <div className="feedback feedback--error">
            <WarningIcon /> {(mutation.error as Error).message}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className={styles["register-form"]}
        >
          <div className="field">
            <label className="label label--req" htmlFor="reg-name">
              Nome
            </label>
            <input
              id="reg-name"
              type="text"
              className="input"
              placeholder="Seu nome completo"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              autoComplete="name"
            />
            {errors.name && (
              <span className="hint hint--error">{errors.name}</span>
            )}
          </div>

          <div className="field">
            <label className="label label--req" htmlFor="reg-email">
              E-mail
            </label>
            <input
              id="reg-email"
              type="email"
              className="input"
              placeholder="seu@email.com"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              autoComplete="email"
            />
            {errors.email && (
              <span className="hint hint--error">{errors.email}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <>
                <span className="spinner spinner--sm" /> Cadastrando...
              </>
            ) : (
              "Cadastrar"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
