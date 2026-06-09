import type { Course, Enrollment, User, UserCourse } from "../types";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const hasBody = options?.body != null;
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ title: "Erro desconhecido" }));
    throw new Error(body.title || `Erro ${res.status}`);
  }

  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const api = {
  courses: {
    list(params?: { title?: string }) {
      const qs = new URLSearchParams();

      if (params?.title) qs.set("title", params.title);
      const query = qs.toString() ? `?${qs}` : "";
      return request<Course[]>(`/courses${query}`);
    },
  },

  users: {
    list() {
      return request<User[]>("/users");
    },

    create(data: { name: string; email: string }) {
      return request<User>("/users", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },

    getCourses(id: number) {
      return request<UserCourse[]>(`/users/${id}/courses`);
    },
  },

  enrollments: {
    create(data: { userId: number; classId: number }) {
      return request<Enrollment>("/enrollments", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
  },
};
