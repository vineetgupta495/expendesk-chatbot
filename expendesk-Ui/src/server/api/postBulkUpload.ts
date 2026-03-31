const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface BulkUploadRowResult {
  rowNumber:    number;
  employeeCode: string | null;
  success:      boolean;
  message:      string;
}

export interface BulkUploadSummary {
  successCount: number;
  failCount:    number;
  message:      string;
}

export interface BulkUploadProgressCallbacks {
  onRowResult: (row: BulkUploadRowResult) => void;
  onSummary:   (summary: BulkUploadSummary) => void;
  onComplete:  () => void;
  onError:     (message: string) => void;
}

// ── Auth headers ──────────────────────────────────────────────────────────────

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("token") ?? ""}`,
  "X-Tenant-Id": localStorage.getItem("tenantId") ?? "",
});

const normalizeRowResult = (raw: any): BulkUploadRowResult => ({
  rowNumber:    raw.rowNumber    ?? raw.row_number    ?? 0,
  employeeCode: raw.employeeCode ?? raw.employee_code ?? null,
  success:      raw.success      ?? false,
  message:      raw.message      ?? "",
});

const normalizeSummary = (raw: any): BulkUploadSummary => ({
  successCount: raw.successCount ?? raw.success_count ?? 0,
  failCount:    raw.failCount    ?? raw.fail_count    ?? 0,
  message:      raw.message      ?? "",
});

// ── SSE via fetch POST (same pattern as image upload — auth headers work fine) ─

const PostBulkUpload = (
  file:      File,
  callbacks: BulkUploadProgressCallbacks
): void => {

  const { onRowResult, onSummary, onComplete, onError } = callbacks;

  const formData = new FormData();
  formData.append("file", file, file.name);

  fetch(`${API_BASE_URL}/api/v1/employee/upload-excel`, {
    method:  "POST",
    body:    formData,
    headers: getHeaders(),
  })
    .then(async (res) => {
      if (!res.ok) {
        onError(`Server error: ${res.status} ${res.statusText}`);
        return;
      }
      if (!res.body) {
        onError("No response body from server");
        return;
      }

      const reader  = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let   buffer  = "";
      let   currentEventName = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();

          if (trimmed.startsWith("event:")) {
            currentEventName = trimmed.replace("event:", "").trim();

          } else if (trimmed.startsWith("data:")) {
            const rawData = trimmed.replace("data:", "").trim();
            try {
              switch (currentEventName) {
                case "row_result":
                  onRowResult(normalizeRowResult(JSON.parse(rawData)));
                  break;
                case "summary":
                  onSummary(normalizeSummary(JSON.parse(rawData)));
                  break;
                case "complete":
                  onComplete();
                  break;
                case "error":
                  onError(rawData);
                  break;
              }
            } catch (e) {
              console.error(`Failed to parse SSE "${currentEventName}":`, rawData);
            }
            currentEventName = "";
          }
        }
      }
    })
    .catch((err: Error) => {
      onError(err?.message ?? "Upload request failed");
    });
};

export { PostBulkUpload };