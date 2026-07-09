# Meeting Action Item Extractor

An internal enterprise AI solution designed to automate the creation of Minutes of Meeting (MoM) from meeting transcripts. The application processes meeting transcripts, extracts structured information (action items, decisions, and risks) using Ollama Cloud models, and provides a polished dashboard for review, management, and PDF export.

---

## 🚀 Quick Launch Guide (From GitHub)

Follow these steps to set up and run the application locally.

### Prerequisites
*   **Python 3.12+**
*   **Node.js 18+**
*   **PostgreSQL** (installed locally)

---

### Step 0: Set Up Local Database

1.  Open your PostgreSQL management tool (e.g., pgAdmin) or terminal, connect to your PostgreSQL instance, and create a new database:
    ```sql
    CREATE DATABASE mom_extractor;
    ```
2.  Ensure you have a user with permission to access this database. Note down the user credentials (username, password, and port—by default `5432`).
3.  The database schema tables will be automatically created by SQLAlchemy when the backend server boots for the first time.

---

### Step 1: Clone and Set Up the Backend

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```

2.  Create a virtual environment and activate it:
    *   **Windows (PowerShell):**
        ```powershell
        python -m venv venv
        .\venv\Scripts\activate
        ```
    *   **Mac/Linux:**
        ```bash
        python -m venv venv
        source venv/bin/activate
        ```

3.  Install the required Python dependencies:
    ```bash
    pip install -r requirements.txt
    # OR manually if requirements.txt is not yet generated:
    # pip install fastapi uvicorn sqlalchemy psycopg2-binary pydantic requests python-dotenv python-multipart
    ```

4.  **Create the Environment File (`.env`)**
    Copy the sample configuration (or create a new `.env` file inside the `backend` folder) and fill in your details:
    ```ini
    # PostgreSQL connection URL (e.g. url-encode special characters like / to %2F in your password)
    POSTGRES_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/mom_extractor

    # Ollama API Configuration
    OLLAMA_BASE_URL=https://ollama.com
    OLLAMA_MODEL=gemma3:12b

    # API Key for cloud-hosted Ollama models
    OLLAMA_API_KEY=YOUR_OLLAMA_CLOUD_API_KEY
    ```

5.  Start the FastAPI backend server:
    ```bash
    uvicorn main:app --reload
    ```
    *The backend server will run on `http://127.0.0.1:8000`.*

---

### Step 2: Set Up and Run the Frontend

1.  Open a new terminal window and navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```

2.  Install the Node package dependencies:
    ```bash
    npm install
    ```

3.  Start the local development server:
    ```bash
    npm run dev
    ```
    *The frontend dashboard will run on `http://localhost:5173`.*

---

## 🔑 Demo Access

When launching the frontend, you will be greeted by the enterprise login page. Use either of these credentials:

| Username | Password | Role |
| :--- | :--- | :--- |
| **`admin`** | `password` | Project Manager |
| **`demo`** | `demo123` | Analyst |

---

## 🛠️ Simplified Application Workflow

```
[ Upload Transcript ] (.txt file via drag-and-drop or file selector)
         │
         ▼
[ FastAPI Backend ] (Reads file contents, decodes transcript text)
         │
         ▼
[ Ollama Cloud API ] (Processes transcript using 'gemma3:12b' model)
         │
         ▼
[ Structured Extraction ] (Formats result block, extracts Summary, Actions, Decisions, Risks)
         │
         ├──► [ PostgreSQL Database ] (Saves all records; supports cascading deletes)
         │
         ▼
[ Frontend Dashboard ] (Presents interactive tabs, priority badges, and search filter)
         │
         ▼
[ Export PDF ] (Generates multi-page, formatted PDF MoM reports on demand)
```

1.  **Authentication:** The user logs in securely using enterprise dummy credentials. The active session is persisted in `localStorage`.
2.  **Upload:** User uploads a raw meeting transcript `.txt` file, naming the session.
3.  **Extraction:** The backend routes the transcript to the Ollama Cloud API using the robust `gemma3:12b` model. Structured JSON output is cleaned of markdown styling and parsed.
4.  **Persistence:** Structured summaries, decisions, action items, and risks are stored inside PostgreSQL.
5.  **Interactive Viewer:** The React interface lists all past meetings, permits direct search query filtering, and presents individual details via tabbed categorization.
6.  **PDF Export:** With a single click, a custom-designed enterprise PDF is built containing color-coded breakdowns and headers.
7.  **Data Deletion:** Clean row-level deletion triggers an API call that cleanses database entries utilizing database-level cascades.
