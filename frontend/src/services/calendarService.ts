
import api from "./api";
import type { CalendarTask } from "../types/calendar";

export const getCalendarTasks = async (
  startDate: string,
  endDate: string
): Promise<CalendarTask[]> => {
  const response = await api.get(
    "/calendar/tasks",
    {
      params: {
        startDate,
        endDate,
      },
    }
  );

  let data = response.data;

  // If the backend returns JSON as a string, parse it.
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      throw new Error("The calendar API returned invalid JSON.");
    }
  }

  // Verify that the response is an array.
  if (!Array.isArray(data)) {
    console.error("Unexpected calendar response:", data);
    throw new Error("The calendar API did not return a task array.");
  }

  return data as CalendarTask[];
};
