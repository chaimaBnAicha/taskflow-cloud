
import api from "./api";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface TaskRequest {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string | null;
  dueDate: string | null;
  projectId?: number | null;
}

export interface TaskResponse {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string | null;
  dueDate: string | null;
  createdAt: string;
  projectId: number | null;
}

const taskService = {
  getAll: async (): Promise<TaskResponse[]> => {
    const response = await api.get<TaskResponse[]>("/tasks");
    return response.data;
  },

  getById: async (id: number): Promise<TaskResponse> => {
    const response = await api.get<TaskResponse>(`/tasks/${id}`);
    return response.data;
  },

  getByProject: async (projectId: number): Promise<TaskResponse[]> => {
    const response = await api.get<TaskResponse[]>(
      `/tasks/project/${projectId}`
    );
    return response.data;
  },

  create: async (task: TaskRequest): Promise<TaskResponse> => {
    const response = await api.post<TaskResponse>("/tasks", task);
    return response.data;
  },

  update: async (
    id: number,
    task: TaskRequest
  ): Promise<TaskResponse> => {
    const response = await api.put<TaskResponse>(`/tasks/${id}`, task);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};

export default taskService;
