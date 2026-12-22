import crudRouter from "./crudRouter.js";

export default crudRouter({
  model: "Project", key: "projects", label: "project", title: "name",
  fields: ["name", "status", "progress", "owner", "dueDate"],
  view: "projects.view", manage: "projects.manage",
});
