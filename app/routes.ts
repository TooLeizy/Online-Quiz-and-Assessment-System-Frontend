import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  layout("layouts/auth_layout.tsx", [route("login", "routes/login.tsx")]),
  layout("layouts/teacher_layout.tsx", [
    route("teacher/questions", "routes/questions.tsx"),
    route("teacher/questions/new", "routes/new-question.tsx"),
    route("teacher/questions/:id/edit", "routes/edit-question.tsx"),
    route("teacher/quizzes", "routes/quizzes.tsx"),
    route("teacher/quizzes/new", "routes/new-quiz.tsx"),
    route("teacher/quizzes/:id/edit", "routes/edit-quiz.tsx"),
    route("teacher/classes", "routes/classes.tsx"),
    route("teacher/classes/:classId", "routes/class-students.tsx"),
    route("teacher/quizzes/:quizId/settings", "routes/quiz-settings.tsx"),
    route("teacher/quizzes/:quizId/assign", "routes/assign-quiz.tsx"),
    route("teacher/assignments", "routes/assignment-history.tsx"),
    route("teacher/assignments/:assignmentId/results", "routes/teacher-results.tsx"),
  ]),
  layout("layouts/admin_layout.tsx", [
    route("admin", "routes/admin.tsx"),
    route("admin/classes", "routes/admin-classes.tsx"),
    route("admin/teachers", "routes/admin-teachers.tsx"),
    route("admin/students", "routes/admin-students.tsx"),
  ]),
  route("student", "routes/student.tsx"),
  layout("layouts/student_layout.tsx", [
    route("student/assignments", "routes/student-assignments.tsx"),
    route("student/assignments/:assignmentId/attempt", "routes/student-attempt.tsx"),
    route("student/assignments/:assignmentId/result", "routes/student-result.tsx"),
  ]),
] satisfies RouteConfig;
