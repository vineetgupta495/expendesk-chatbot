import axios from "axios";

export interface SqlChatbotHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export interface SqlChatbotRequest {
  question: string;
  showSql?: boolean;
  history?: SqlChatbotHistoryItem[];
}

export interface SqlChatbotResponse {
  success: boolean;
  message: string;
  answer?: string;
  sql?: string;
  rowCount: number;
  data: Array<Record<string, unknown>>;
  flow?: string[];
}

export interface SqlChatbotExcelRequest {
  rows: Array<Record<string, unknown>>;
  question?: string;
  fileName?: string;
}

const resolveChatbotBaseUrl = (): string => {
  const configured = import.meta.env.VITE_SQL_CHATBOT_URL;
  if (configured && configured.trim()) {
    return configured.trim();
  }

  if (typeof window !== "undefined") {
    const host = window.location.hostname || "localhost";
    const protocol = window.location.protocol === "https:" ? "https" : "http";
    return `${protocol}://${host}:8500`;
  }

  return "http://localhost:8500";
};

const chatbotBaseUrl = resolveChatbotBaseUrl();

const chatbotApi = axios.create({
  baseURL: chatbotBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

chatbotApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const tenantId = localStorage.getItem("tenantId");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (tenantId) {
    config.headers["X-Tenant-Id"] = tenantId;
  }
  return config;
});

export const askSqlChatbot = async (
  payload: SqlChatbotRequest
): Promise<SqlChatbotResponse> => {
  const response = await chatbotApi.post<SqlChatbotResponse>("/ask", payload);
  return response.data;
};

const parseFileNameFromContentDisposition = (contentDisposition?: string): string | null => {
  if (!contentDisposition) {
    return null;
  }
  const match = contentDisposition.match(/filename=\"?([^\";]+)\"?/i);
  return match?.[1] || null;
};

export const downloadSqlChatbotExcel = async (payload: SqlChatbotExcelRequest): Promise<void> => {
  const response = await chatbotApi.post("/export/excel", payload, {
    responseType: "blob",
  });

  const blob = new Blob([response.data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const fileName =
    parseFileNameFromContentDisposition(response.headers?.["content-disposition"]) || "expense_results.xlsx";
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
