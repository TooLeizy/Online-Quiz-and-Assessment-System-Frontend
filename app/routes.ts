import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  layout("layouts/auth_layout.tsx", [route("login", "routes/login.tsx")]),
  layout("layouts/teacher_layout.tsx", [
    route("teacher/questions", "routes/questions.tsx"),
    route("teacher/questions/new", "routes/new-question.tsx"),
    route("teacher/quizzes", "routes/quizzes.tsx"),
    route("teacher/quizzes/new", "routes/new-quiz.tsx"),
    route("teacher/quizzes/:id/edit", "routes/edit-quiz.tsx"),
  ]),
  route("admin", "routes/admin.tsx"),
  route("student", "routes/student.tsx"),
] satisfies RouteConfig;
