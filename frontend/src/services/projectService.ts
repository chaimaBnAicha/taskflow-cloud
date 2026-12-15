
import api from "./api";

export type ProjectStatus =
  | "PLANNING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "ON_HOLD";

export interface ProjectRequest {
  name: string;
  description: string;
  startDate: string | null;
  deadline: string | null;
  status: ProjectStatus;
}

export interface ProjectResponse {
  id: number;
  name: string;
  description: string | null;
  startDate: string | null;
  deadline: string | null;
  status: ProjectStatus;
  createdAt: string;
}

const projectService = {
  getAll: async (): Promise<ProjectResponse[]> => {
    const response = await api.get<ProjectResponse[]>("/projects");
    return response.data;
  },

  getById: async (id: number): Promise<ProjectResponse> => {
    const response = await api.get<ProjectResponse>(`/projects/${id}`);
    return response.data;
  },

  create: async (project: ProjectRequest): Promise<ProjectResponse> => {
    const response = await api.post<ProjectResponse>("/projects", project);
    return response.data;
  },

  update: async (
    id: number,
    project: ProjectRequest
  ): Promise<ProjectResponse> => {
    const response = await api.put<ProjectResponse>(
      `/projects/${id}`,
      project
    );
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },
};

export default projectService;
