
import api from "./api";

export interface GeneratedTask {
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate: string | null;
}

export interface GeneratedPhase {
  name: string;
  description: string;
  tasks: GeneratedTask[];
}

export interface GeneratedProjectPlan {
  projectName: string;
  summary: string;
  phases: GeneratedPhase[];
}

const aiService = {
  generateProjectPlan: async (
    projectId: number
  ): Promise<GeneratedProjectPlan> => {
    const response = await api.post<GeneratedProjectPlan>(
      `/projects/${projectId}/generate-plan`
    );

    return response.data;
  },
};

export default aiService;
