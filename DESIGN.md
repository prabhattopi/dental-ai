## 1. Schema Design & Modeling
I chose **PostgreSQL** for its ACID compliance, which is critical for medical data.
- **User:** Stores admin credentials. Passwords hashed with `bcrypt`.
- **Patient:** The central entity. `medicalNotes` is a `Text` field to allow lengthy history.
- **Chat:** Linked to Patients via Foreign Key (Cascade Delete).
    - *Trade-off:* Storing chats in SQL is simpler for this scope. For a production scale of millions of messages, I would migrate this specific table to **NoSQL (MongoDB/Cassandra)** for faster write speeds.

## 2. Authentication & Security
- **Strategy:** JWT (JSON Web Tokens) stored in HttpOnly cookies.
- **Why?** Cookies prevent XSS attacks (unlike localStorage).
- **Protection:** `helmet` is used to set secure headers, and `cors` is configured strictly for the frontend origin.

## 3. AI Service Architecture
I decoupled the AI logic into a separate **Python/FastAPI** service instead of embedding it in Node.js.
- **Reasoning:** Python is the native language of AI. This separation allows us to:
    1.  Swap LLM providers (OpenAI/Gemini/Local Llama) without touching the main Node backend.
    2.  Scale the AI service independently (e.g., deploy it to a GPU-optimized instance).
- **Fallback:** The Express backend handles errors gracefully if the Python service is offline.

## 4. Scalability & Trade-offs
- **Current Bottleneck:** The chat polling mechanism (every 5s) is chatty.
- **Future Improvement:** Implement **WebSockets (Socket.io)** for real-time bi-directional communication.
- **Database:** Currently using a single instance. For scale, we would implement Read Replicas for the `GET /patients` endpoint which is read-heavy.