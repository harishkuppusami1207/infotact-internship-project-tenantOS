import crudRouter from "./crudRouter.js";

export default crudRouter({
  model: "Task", key: "tasks", label: "task", title: "title",
  fields: ["title", "status", "priority", "assignee", "dueDate"],
  view: "tasks.view", manage: "tasks.assign",
});
