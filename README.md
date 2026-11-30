# Bunkanomics

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Timetable image analysis accepts a server-only `OPENAI_API_KEY` (or dedicated `TIMETABLE_ANALYSIS_API_KEY`), with optional `TIMETABLE_ANALYSIS_API_URL` and `TIMETABLE_ANALYSIS_MODEL` settings. The default direct provider is OpenAI's compatible chat-completions API with a vision-capable model. If those keys are not set, the app uses the existing server-side `MANUS_API_KEY` / `MANUS_API_URL` credentials. Never prefix any key with `VITE_` or send it to the browser.

Attendance Q&A uses the same configured provider. Set `OPENAI_API_KEY` in the server `.env` file to enable both timetable image reading and the attendance advice chat. Optional `ATTENDANCE_CHAT_API_KEY`, `ATTENDANCE_CHAT_API_URL`, and `ATTENDANCE_CHAT_MODEL` values can override the chat provider. Restart the server after changing `.env`.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.
