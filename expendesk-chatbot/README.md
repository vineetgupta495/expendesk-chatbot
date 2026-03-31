# ExpenseDesk SQL Chatbot

Separate FastAPI service for natural-language-to-SQL chat on ExpenseDesk data.

## What It Does
- Reads schema context from live database metadata (`information_schema`)
- Sends a strict SQL-generation prompt to LM Studio (`/v1/chat/completions`)
- Validates SQL for safety (read-only, no mutating statements, limit enforced)
- Executes query on DB and returns tabular JSON result
- Optionally bootstraps DB from latest `.sql` file in `uploads/` on startup

## Quick Start
1. Create environment file:
   - Copy `.env.example` to `.env`
2. Install dependencies:
   - `pip install -r requirements.txt`
3. Run service:
   - `python -m uvicorn main:app --host 0.0.0.0 --port 8500 --reload`
4. Test health:
   - `GET http://localhost:8500/health`

## API
- `POST /chat` (chatbot-style endpoint)
  - Request:
    ```json
    {
      "message": "Show all customers who ordered in last 7 days",
      "showSql": true,
      "history": []
    }
    ```
  - Response:
    ```json
    {
      "success": true,
      "response": "I found ...",
      "message": "Query processed successfully",
      "sql": "SELECT ... LIMIT 100",
      "rowCount": 10,
      "data": [{ "...": "..." }]
    }
    ```

- `POST /ask`
  - Request:
    ```json
    {
      "question": "Show top 10 employees by claimed amount in current financial year",
      "showSql": true,
      "history": [
        {"role": "user", "content": "Show duplicates for FY 2025-26"},
        {"role": "assistant", "content": "I found 12 matching records."}
      ]
    }
    ```
  - Response:
    ```json
    {
      "success": true,
      "message": "Query processed successfully",
      "answer": "Top employees by claimed amount are ...",
      "sql": "SELECT ... LIMIT 100",
      "rowCount": 10,
      "data": [{ "...": "..." }]
    }
    ```

- `POST /schema/refresh`
  - Rebuilds cached schema context from DB metadata.

- `POST /db/bootstrap-from-uploads`
  - Imports latest SQL dump/query file from `uploads/` into configured DB.

## Notes
- Designed to be attached from `expendesk-Ui` as a separate backend.
- Uses LM Studio OpenAI-compatible APIs; keep LM Studio server running.
