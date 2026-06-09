import { useCallback, useState } from "react";
import type { User } from "../types";

const KEY = "dot_lms_users";

function load(): User[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function useLocalUsers() {
  const [users, setUsers] = useState<User[]>(load);

  const addUser = useCallback((user: User) => {
    setUsers((prev) => {
      const next = [...prev, user];
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const findByEmail = useCallback(
    (email: string) =>
      users.find((user) => user.email.toLowerCase() === email.toLowerCase()),
    [users],
  );

  return { users, addUser, findByEmail };
}
