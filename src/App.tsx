import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import "./App.css";
import { api } from "./api";
import Header from "./components/Header/Header";
import CoursesPage from "./pages/CoursesPage/CoursesPage";
import EnrollmentsPage from "./pages/EnrollmentsPage/EnrollmentsPage";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import type { User } from "./types";

type Page = "courses" | "register" | "enrollments";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

function AppContent() {
  const [page, setPage] = useState<Page>("courses");
  const qc = useQueryClient();

  const { data: users = [] } = useQuery({
    queryKey: ["users"],
    queryFn: () => api.users.list(),
    staleTime: 1000 * 30,
  });

  const findByEmail = useCallback(
    (email: string) =>
      users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
    [users],
  );

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleUserCreated = (_user: User) => {
    qc.invalidateQueries({ queryKey: ["users"] });
  };

  return (
    <div className="app">
      <Header page={page} onNavigate={setPage} />
      <main className="main">
        {page === "courses" && (
          <CoursesPage findByEmail={findByEmail} />
        )}
        {page === "register" && <RegisterPage onUserCreated={handleUserCreated} />}
        {page === "enrollments" && <EnrollmentsPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
