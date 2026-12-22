import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import FormModal from "../components/FormModal";
import { projectFields, taskFields } from "../components/forms";
import { createProject, createTask, updateTask } from "../api/resourcesApi";

// Modals + actions shared by the dashboards (new project, new task, assign task).
export default function useEditors(data, reload) {
  const { token } = useAuth();
  const [kind, setKind] = useState(null);
  const [actionError, setActionError] = useState("");
  const names = (data?.team || []).map((u) => u.name);

  const close = () => setKind(null);

  async function patchTask(id, patch) {
    setActionError("");
    try {
      await updateTask(token, id, patch);
      await reload();
    } catch (err) {
      setActionError(err.message);
    }
  }

  const modal =
    kind === "project" ? (
      <FormModal
        title="New project" submitLabel="Create project" fields={projectFields(names)}
        initial={{ status: "planning", progress: 0 }} onClose={close}
        onSubmit={async (v) => {
          await createProject(token, { name: v.name, status: v.status, progress: Number(v.progress), owner: v.owner, dueDate: v.dueDate || null });
          await reload();
        }}
      />
    ) : kind === "task" ? (
      <FormModal
        title="New task" submitLabel="Create task" fields={taskFields(names)} initial={{ priority: "medium" }} onClose={close}
        onSubmit={async (v) => {
          await createTask(token, { title: v.title, priority: v.priority, assignee: v.assignee, dueDate: v.dueDate || null });
          await reload();
        }}
      />
    ) : null;

  return { newProject: () => setKind("project"), newTask: () => setKind("task"), patchTask, actionError, modal };
}