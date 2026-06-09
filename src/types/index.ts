export interface Course {
  id: number;
  title: string;
  description: string;
  topic: Topic;
  image_url: string;
  created_at: string;
  classes: Class[];
}

export interface Class {
  id: number;
  course_id: number;
  title: string;
  description: string;
  vacancies: number;
  status: "disponivel" | "encerrado";
  start_date: string;
  end_date: string;
  created_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface UserCourse {
  id: number;
  title: string;
  description: string;
  topic: Topic;
  image_url: string;
  class_id: number;
  class_title: string;
  start_date: string;
  end_date: string;
  status: string;
  enrolled_at: string;
}

export interface Enrollment {
  id: number;
  user_id: number;
  class_id: number;
  enrolled_at: string;
}

export type Topic =
  | "inovacao"
  | "tecnologia"
  | "marketing"
  | "empreendedorismo"
  | "agro";

export const TOPICS: Topic[] = [
  "inovacao",
  "tecnologia",
  "marketing",
  "empreendedorismo",
  "agro",
];

export const TOPIC_LABELS: Record<Topic, string> = {
  inovacao: "Inovação",
  tecnologia: "Tecnologia",
  marketing: "Marketing",
  empreendedorismo: "Empreendedorismo",
  agro: "Agro",
};
