# ArtaChat - Museum Social and AI Companion

## Setup

1.  **Clone & Install**:
    ```bash
    npm install
    ```

2.  **Environment Variables**:
    Copy `.env.local` and populate:
    -   `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase Project URL.
    -   `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase Anon Key.
    -   `OPENAI_API_KEY`: Your Open AI Key (starts with `sk-`).
    -   `DATABASE_URL`: Connection string for migrations (e.g. `postgresql://...`).

3.  **Run Development**:
    ```bash
    npm run dev
    ```

## Product Requirements Document (PRD)

### 1. Product overview
#### 1.1 Purpose
A mobile-first web app that turns a museum visit into an interactive, social experience where artworks are the content. Users identify or add artworks while visiting a museum, then explore them through an AI chat and community commentary. Every interaction is automatically logged into a museum visit session.

#### 1.2 Vision
Make museum visits feel alive: each artwork becomes a persistent page with canonical museum information, visitor perspectives, and an AI companion that explains context and answers questions in real time.

---

### 2. Goals
- Mobile-first UI that feels like a native app
- Fast identification and interaction with artworks on-site
- AI-first exploration with grounded answers
- Social commentary layer around each artwork
- Session logging by museum and date, automatic and effortless
- Scalable architecture

---

### 3. User roles
- **Visitor**: Sign in, Scan/Add artwork, Chat, Comment, View logs.
- **Admin**: Moderate content, Manage platform metrics.
- **Museum Manager**: Verify canonical fields, Upload datasets, View analytics.

---

### 4. Core user journeys
#### 4.1 First-time user
1.  Signs in (Google).
2.  Selects museum for today.
3.  Scans an artwork (or captures image + label).
4.  Chats with AI.
5.  Session is logged automatically.

#### 4.2 Returning user
1.  Selects museum (sees history).
2.  Starts new session.
3.  Revisits past sessions.

---

### 5. Product experience (UX)
- **Primary Color**: Orange (#FF6A00).
- **Navigation**: Bottom Nav (Log, Scan, Profile).
- **Scan**: Camera-first interaction.
- **Artwork Page**: Chat (Primary), Details, Comments.

---

### 6. Information Architecture
- **Log**: Current session, past visits.
- **Scan**: Camera, fallback to "Add Artwork".
- **Profile**: User details, history.

---

### 7. Recognition State Model
- **2A (High confidence)**: Instant open.
- **2B (Medium confidence)**: User selects match.
- **2C (Not found)**: User captures Image + Label.

---

### 8. AI Chat
- **Behavior**: Persistent chat per artwork.
- **Grounding**: Uses canonical label text and visual context.
- **Cost**: Server-side only, rate-limited.

---

### 9. Community Layer
- Comments, Likes, Flagging (Moderation queue).

---

### 10. Data Model (Canonical Fields)
- Museum ID, Title, Artist, Year, Medium, Label Text.
- **Canonical Status**: Separates museum-verified data from user-generated.

---

### 11. Phased Delivery Roadmap
- **Phase 1**: Auth, Museums, Sessions (Done).
- **Phase 2**: Scan/Upload, Log, Chat (In Progress).
- **Phase 3**: Comments, Community.
- **Phase 4**: Advanced Recognition.
- **Phase 5**: Admin Console.
- **Phase 6**: Museum Dashboards.
