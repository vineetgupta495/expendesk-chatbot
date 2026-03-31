// buildConversationFromTaskList.ts

export interface QueryItem {
  task_id: number;
  query_id: number;
  query_text: string;
  query_by: string;
  query_on: string;
  query_response?: string | null;
  response_by?: string | null;
  response_on?: string | null;
  task_status?: string;
}

export const buildConversationFromTaskList = (taskList: any[]): QueryItem[] => {
  if (!Array.isArray(taskList)) return [];

  return taskList.flatMap(task =>
    (task.queries || []).map((q: any) => ({
      task_id: task.task_id,
      query_id: q.query_id,
      query_text: q.query_text,
      query_by: q.query_by,
      query_on: q.query_on,
      query_response: q.query_response ?? null,
      response_by: q.response_by ?? null,
      response_on: q.response_on ?? null,
      task_status: q.task_status,
    }))
  );
};
