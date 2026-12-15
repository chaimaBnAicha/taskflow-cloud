
export interface CalendarTask {
    id: number;
    title: string;
    description: string | null;
    status: "TODO" | "IN_PROGRESS" | "COMPLETED";
    priority: "LOW" | "MEDIUM" | "HIGH";
    startDate: string | null;
    dueDate: string | null;
    createdAt: string;
    project?: {
        id: number;
        name: string;
    } | null;
}
