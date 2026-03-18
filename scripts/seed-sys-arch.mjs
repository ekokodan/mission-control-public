import { ConvexHttpClient } from "convex/browser";
const client = new ConvexHttpClient(process.env.CONVEX_URL || "http://127.0.0.1:3210");

async function main() {
  await client.mutation("classroom:upsertLesson", {
    trackSlug: "system-architecture",
    slug: "apis-contracts-between-systems",
    title: "APIs: The Contracts Between Systems",
    subtitle: "REST, HTTP, and why your Flask routes matter more than you think",
    order: 1,
    estimatedMinutes: 20,
    difficulty: "beginner",
    content: "APIs as contracts — HTTP methods, status codes, and route design shape reliability.",
    generatedBy: "molt-initial-seed",
    keyTakeaways: [
      "An API is a contract — specific behavior for specific inputs",
      "HTTP methods have semantic meaning",
      "Status codes signal what happened without parsing the body",
      "Good design makes wrong usage obvious"
    ],
    practicePrompt: "Look at your YourBrand Flask routes. Any using POST where GET would be better?",
    blocks: [
      { type: "text", markdown: "## Your Flask App Already Has an API. Is It Good?\n\nEvery `@app.route('/students')` is a promise. Send a request, get students. But what separates good from fragile? **A clear contract.** It tells callers what to send, what to expect, and what happens when things break. A bad API is a guessing game." },
      { type: "text", markdown: "## HTTP Methods Mean Something\n\n| Method | Meaning | Idempotent? |\n|--------|---------|------------|\n| GET | Read, no side effects | Yes |\n| POST | Create new | No |\n| PUT | Replace entirely | Yes |\n| PATCH | Partial update | No* |\n| DELETE | Remove | Yes |\n\n**Idempotent** = calling twice gives same result as once. GET 10x? Same. POST 10x? 10 duplicates. Networks are unreliable — retries happen. Non-idempotent POST retry = duplicates. That's why payment APIs use idempotency keys." },
      { type: "callout", variant: "warning", markdown: "Never: `GET /delete-student/<id>`. A web crawler or prefetching browser could trigger deletion. DELETE operations must use DELETE (or at minimum POST). GET should never modify state." },
      { type: "quiz", question: "Route that marks a lesson complete. Which HTTP method?", options: ["GET /lessons/complete/<id>", "POST /lessons/<id>/complete", "PUT /lessons/<id>", "PATCH /lessons/<id>/complete"], correctIndex: 1, explanation: "Marking complete = creating a completion record (new event). POST because: not idempotent (triggers notifications/points), creating a new resource. PUT implies replacing the lesson. A completion is a new event, not a field update." },
      { type: "text", markdown: "## Status Codes: Not Just 200\n\n**2xx:** 200 OK, 201 Created, 204 No Content\n**4xx:** 400 Bad Request, 401 Not Authenticated, 403 Not Authorized, 404 Not Found, 409 Conflict, 422 Validation Failed, 429 Rate Limited\n**5xx:** 500 Internal Error, 503 Unavailable\n\nStatus codes are the first thing a client reads — before parsing the body. Fast signal." },
      { type: "code", language: "python", code: "@app.route('/api/students/<int:id>', methods=['GET'])\ndef get_student(id):\n    student = db.get_student(id)\n    if not student:\n        return jsonify({\"error\": \"Not found\"}), 404\n    return jsonify(student), 200\n\n@app.route('/api/students', methods=['POST'])\ndef create_student():\n    data = request.get_json()\n    if not data or not data.get('name'):\n        return jsonify({\"error\": \"Name required\"}), 422\n    if db.student_exists(email=data.get('email')):\n        return jsonify({\"error\": \"Email exists\"}), 409\n    return jsonify(db.create_student(data)), 201", description: "Proper status codes in Flask" },
      { type: "callout", variant: "tip", markdown: "201 for POST (creation), not 200. 204 for DELETE. Small details that signal a well-designed API." },
      { type: "text", markdown: "## Design Principles\n\n**Resource-oriented URLs:** `/api/students/123/sessions` not `/api/getStudentSessions?id=123`\n\n**Consistent response shape:** Always `{data, error}`. Never guess the structure.\n\n**Pagination from day one:** Even with 25 students. Adding it later breaks clients.\n\n**Versioning:** `/api/v1/students`. When contracts change, v2 coexists." },
      { type: "quiz", question: "Parent should only see their children's data. Where does enforcement belong?", options: ["Frontend — hide in React", "API — check parent_id", "Database — row-level security", "Both API and database"], correctIndex: 3, explanation: "Frontend bypassed with one curl command. API auth is minimum. Database RLS is gold standard — buggy API code still can't leak data. Defense in depth. Critical for platforms handling minors' data." },
      { type: "reflection", prompt: "Convex handles routes, auth, and subscriptions automatically. What do you gain vs. raw Flask? What control do you lose?" },
      { type: "text", markdown: "## APIs Are Everywhere\n\nConvex mutations, Flask endpoints, OpenAI/Claude APIs, Google Drive/Calendar, YourAgent channels — all contracts between systems. The shift: stop thinking 'backend stuff,' start thinking **contracts.** Clear, consistent, honest about failures." },
      { type: "checkpoint", question: "Parent GETs /api/students/456/progress but 456 belongs to another parent. Return?", options: ["200 with empty data", "403 Forbidden", "404 Not Found", "401 Unauthorized"], correctIndex: 2, explanation: "403 confirms student 456 EXISTS — attackers enumerate IDs. 404 reveals nothing: from this parent's view, the student doesn't exist. 'Authorization opacity' prevents info leakage. 200-empty leaks the endpoint works. 401 means not logged in (wrong)." }
    ]
  });
  console.log("✅ system-architecture/apis-contracts-between-systems");
}

main().then(() => process.exit()).catch(e => { console.error(e); process.exit(1); });
