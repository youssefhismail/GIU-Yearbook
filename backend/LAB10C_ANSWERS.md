# Lab 10C: Authentication with Laravel Sanctum

## Questions

**Question 1: Why store a hash?**
If the database leaks, the attacker only gets bcrypt hashes (`$2y$12$...`), not the passwords people may reuse elsewhere.
A hash cannot be reversed, but it is deterministic for a given salt: at login, Laravel hashes the typed password with the salt and cost stored inside the hash and compares the results (`Hash::check`, called by `Auth::attempt`).

**Question 2: Public and protected routes.**
Public: `POST /api/auth/login`, `GET /api/students`, `GET /api/students/{id}`.
Protected (`auth:sanctum`): `GET /api/auth/me`, `POST /api/auth/logout`, `POST/PUT/PATCH/DELETE /api/students...` and `POST /api/students/{id}/photo`.
A visitor gets **401**: the server does not know who they are (authentication failed). 403 would mean "we know who you are, and you are not allowed", which is authorization.

**Question 3: The `Set-Cookie` of A4.**
Two cookies: `XSRF-TOKEN=...; expires=...; path=/; samesite=lax` and `laravel_session=...; expires=...; path=/; httponly; samesite=lax`.
`HttpOnly` stops JavaScript from reading `laravel_session`.
`XSRF-TOKEN` must stay readable, because the frontend has to copy it into the `X-XSRF-TOKEN` header. A script on another site cannot read it, so it proves the request came from our own page.

**Question 4: Can a signed-in student delete another student?**
Yes, with the current routes any signed-in user can change or delete any student.
That is an **authorization** problem: we know who they are, but we never check what they may do.
Rule: a user may update or delete a student only if `$user->student_id === $student->id` (a `StudentPolicy`, with `$this->authorize('update', $student)` in the controller). Anybody else gets 403.

**Question 5: Is a session compatible with REST?**
Not strictly. REST says each request carries everything the server needs, and a session keeps the user's state on the server.
In practice the request still carries the session cookie, and the server looks the state up in the `sessions` table.
A JWT carries the claims (user id, expiry) inside the signed token, so the server only checks the signature and needs no session store.

**Question 6: `document.cookie`.**
`laravel_session` is `HttpOnly`, so the browser hides it from JavaScript. `XSRF-TOKEN` is not.
An injected script can read the XSRF token, but it cannot steal the session id and use it from another machine.
It can still send requests from inside the page while the user is there (the browser attaches the cookie). `HttpOnly` limits XSS, it does not prevent it.

## Step 10: Cookie session or JWT?

| | Session cookie (Sanctum SPA) | JWT |
|---|---|---|
| Client holds | Random session id; the data lives in the `sessions` table | A signed token with the claims |
| Kept in | `HttpOnly` cookie | `localStorage` or memory |
| Sent by | The browser, automatically | Our interceptor (`Authorization: Bearer`) |
| XSS can steal it? | No | Yes, if in `localStorage` |
| CSRF possible? | Yes, so the CSRF token is needed | Not by default |
| Logout / revoke | Delete the session: instant | Valid until it expires, unless there is a blocklist |
| Best for | Our own SPA on the same site | Mobile apps, other servers, third parties |

1. **Why a session cookie fits this app.** The Angular app and the API are one project on one site, the frontend already uses `withCredentials`, and Laravel supports it out of the box. The session id never reaches JavaScript, and logging out or locking a user out is instant.
2. **A mobile app and a partner server also call the API.** Mobile apps and servers have no browser cookie jar or same-site origin, so I would add tokens: Sanctum API tokens (revocable, stored in the database) or a JWT. The Angular app could stay on cookie sessions. If it switched to tokens, it would store the token and add an `HttpInterceptor` that sets `Authorization: Bearer <token>`, and the CSRF step would go away.
3. **A stolen laptop.** Session: delete that user's rows in `sessions` (or change the password, which ends other sessions). The thief loses access with the next request. JWT: the token stays valid until it expires, unless the server keeps a blocklist or rotates the signing key. With short access tokens plus refresh tokens, the thief keeps access until the access token expires (minutes) once the refresh token is revoked.
4. **XSS or CSRF.** Session cookie: CSRF is the bigger worry, because the browser attaches the cookie by itself. It is stopped by the `X-XSRF-TOKEN` check and `SameSite=Lax`. JWT in `localStorage`: XSS is the bigger worry, because a script can read and exfiltrate the token. It is reduced by escaping output (Angular does this by default), a Content-Security-Policy and short token lifetimes.

## Reflection

1. Authentication answers "who are you?" and fails with **401**. Authorization answers "may you do this?" and fails with **403**.
2. The browser attaches cookies to every request automatically, even one started by another site, so the server needs a second proof that only our page can produce (the token copied from a cookie into a header). A Bearer token is only sent when our code adds it, so another site cannot make the browser send it.
3. The cookie has the `HttpOnly` flag. That does not make the app immune to XSS: an injected script can still send requests from inside the page while the user is on it, and it can read anything shown in the page.
4. `auth:sanctum` is middleware: it runs before the controller, finds the user from the session (or a token), and answers 401 if there is none.
5. In development the frontend (`:4200`) and the API (`:8000`) are different origins. Angular only adds `X-XSRF-TOKEN` to relative URLs, and the proxy puts both on one origin, which also removes CORS.
6. A JWT is valid on its own signature: the server stores nothing it could delete. Revoking it needs a blocklist (server state again) or very short lifetimes.
7. `/api/auth/me` is how the frontend asks "is my cookie still a valid session?". The Angular `authGuard` calls `checkSession()`. A 200 lets the user into `/profile`, a 401 makes the guard redirect to `/login`.
