# MERN Stack URL Shortener — Complete AI made Project Guide

A practical, logic-first development roadmap for building a production-ready **URL Shortener** using the MERN stack. Designed specifically to stand out on a **fresher developer's resume**, this guide focuses on _why_ things work, _how_ to solve real-world engineering problems, and _step-by-step logic_ rather than dumping copy-paste code.

---

## 1. Project Overview & Features

### What Are We Building?

A full-stack web application that converts long, unwieldy URLs into short, shareable links (e.g., `https://short.ly/aB3x9Z`), redirects visitors to the original destination, and tracks detailed analytics on every click.

### Why This Project Stands Out on a Resume

- **Real-world system design:** Demonstrates understanding of hashing/encoding, database indexing, HTTP redirects (`301` vs `302`), and rate limiting.
- **Security best practices:** Uses JWT stored in `HttpOnly` cookies (protecting against XSS) rather than `localStorage`.
- **Data engineering:** Uses **MongoDB Aggregation Pipelines** to compute analytics (clicks per day, top countries/devices) instead of loading thousands of records into Node.js memory.

### Core & Advanced Features

| Category                | Features                                                                                                                   |
| :---------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| **Authentication**      | User registration, login, logout, persistent sessions via `HttpOnly` JWT cookies.                                          |
| **Core URL Shortening** | Auto-generated unique short codes, URL validation, fast redirection, click counter.                                        |
| **Advanced Features**   | Custom aliases (e.g., `/my-portfolio`), link expiration dates, QR code generation, rate limiting, in-memory/Redis caching. |
| **Analytics Dashboard** | Total clicks, unique visitors, clicks over time (charts), device/browser/OS breakdown, referrer tracking.                  |

---

## 2. Folder Structure

Organize the project as a monorepo with separate `backend/` and `frontend/` directories.

### Backend (`backend/`)

```text
backend/
├── src/
│   ├── config/
│   │   ├── db.js               # MongoDB connection setup
│   │   └── env.js              # Centralized environment variable validation
│   ├── controllers/
│   │   ├── auth.controller.js  # Register, login, logout, getMe
│   │   ├── url.controller.js   # Shorten, redirect, getUserUrls, deleteUrl
│   │   └── analytics.controller.js # Aggregation-based stats
│   ├── middlewares/
│   │   ├── auth.middleware.js  # Verify JWT from HttpOnly cookie
│   │   ├── rateLimit.middleware.js # Prevent abuse/spam
│   │   └── error.middleware.js # Global error handler
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Url.model.js
│   │   └── Click.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── url.routes.js
│   │   └── analytics.routes.js
│   ├── utils/
│   │   ├── generateCode.js     # Base62 / NanoID short code generator
│   │   ├── validateUrl.js      # URL format & safety checks
│   │   └── ApiError.js         # Custom error class
│   └── app.js                  # Express app setup (middlewares, routes)
├── server.js                   # Entry point (connect DB, start server)
├── .env
└── package.json
```

### Frontend (`frontend/`)

```text
frontend/
├── src/
│   ├── api/
│   │   └── axios.js            # Axios instance with withCredentials: true
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── UrlForm.jsx         # Input + custom alias + expiration
│   │   ├── UrlCard.jsx         # Short link display, copy button, QR modal
│   │   └── AnalyticsChart.jsx  # Clicks over time visualization
│   ├── context/
│   │   └── AuthContext.jsx     # Global user state & auth actions
│   ├── pages/
│   │   ├── Home.jsx            # Landing + quick shortener
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx       # Manage all user links
│   │   └── Analytics.jsx       # Detailed stats for a single link
│   ├── App.jsx                 # React Router setup
│   └── main.jsx
├── index.html
├── tailwind.config.js
└── package.json
```

---

## 3. Database Schema Design

We use **three collections** in MongoDB. Separating `Click` into its own collection (instead of embedding an array inside `Url`) prevents hitting MongoDB's **16MB document size limit** on viral links.

### 1. `User` Collection

| Field       | Type     | Constraints / Notes                  |
| :---------- | :------- | :----------------------------------- |
| `_id`       | ObjectId | Auto-generated                       |
| `name`      | String   | Required, trimmed                    |
| `email`     | String   | Required, unique, lowercase, indexed |
| `password`  | String   | Required, hashed with `bcryptjs`     |
| `createdAt` | Date     | Auto-generated (`timestamps: true`)  |

### 2. `Url` Collection

| Field         | Type     | Constraints / Notes                                           |
| :------------ | :------- | :------------------------------------------------------------ |
| `_id`         | ObjectId | Auto-generated                                                |
| `originalUrl` | String   | Required                                                      |
| `shortCode`   | String   | Required, **unique**, **indexed** (critical for fast lookups) |
| `customAlias` | Boolean  | Default `false` (tracks if user chose the code)               |
| `userId`      | ObjectId | Ref: `User` (nullable if anonymous shortening is allowed)     |
| `clicks`      | Number   | Default `0` (fast-read counter)                               |
| `expiresAt`   | Date     | Optional. Can use MongoDB **TTL Index** or manual check       |
| `isActive`    | Boolean  | Default `true` (allows soft-disable without deleting stats)   |
| `createdAt`   | Date     | Auto-generated                                                |

### 3. `Click` Collection (For Detailed Analytics)

| Field        | Type     | Constraints / Notes                                       |
| :----------- | :------- | :-------------------------------------------------------- |
| `_id`        | ObjectId | Auto-generated                                            |
| `urlId`      | ObjectId | Ref: `Url`, **indexed**                                   |
| `ipAddress`  | String   | Hashed or anonymized for privacy                          |
| `userAgent`  | String   | Raw browser/device string                                 |
| `deviceType` | String   | Parsed: `mobile`, `desktop`, `tablet`                     |
| `browser`    | String   | Parsed: `Chrome`, `Safari`, `Firefox`, etc.               |
| `referrer`   | String   | Where the click came from (`direct`, `twitter.com`, etc.) |
| `timestamp`  | Date     | Default `Date.now`, **indexed**                           |

---

## 4. REST API Endpoints

### Auth Endpoints (`/api/auth`)

- `POST /api/auth/register` — Create account & set `HttpOnly` cookie.
- `POST /api/auth/login` — Verify credentials & set `HttpOnly` cookie.
- `POST /api/auth/logout` — Clear cookie.
- `GET /api/auth/me` — Return current logged-in user (protected).

### URL Endpoints (`/api/urls`)

- `POST /api/urls/shorten` — Create a short URL.
  - **Request:**
    ```json
    {
      "originalUrl": "https://www.example.com/very/long/path?ref=123",
      "customAlias": "my-link",
      "expiresInDays": 7
    }
    ```
  - **Response (`201 Created`):**
    ```json
    {
      "success": true,
      "data": {
        "shortUrl": "http://localhost:5000/my-link",
        "shortCode": "my-link",
        "originalUrl": "https://www.example.com/very/long/path?ref=123",
        "expiresAt": "2026-12-26T12:00:00.000Z"
      }
    }
    ```
- `GET /api/urls/my-urls` — Get all URLs created by the logged-in user (paginated).
- `DELETE /api/urls/:id` — Delete a URL (verify ownership: `url.userId === req.user.id`).

### Redirection Endpoint (Root Level)

- `GET /:shortCode` — Redirects to `originalUrl` with HTTP `302 Found` (or `301`).

### Analytics Endpoint (`/api/analytics`)

- `GET /api/analytics/:shortCode` — Returns aggregated click data for a specific link.
  - **Response (`200 OK`):**
    ```json
    {
      "totalClicks": 142,
      "clicksByDate": [
        { "date": "2026-12-18", "count": 45 },
        { "date": "2026-12-19", "count": 97 }
      ],
      "devices": [
        { "device": "mobile", "count": 90 },
        { "device": "desktop", "count": 52 }
      ]
    }
    ```

---

## 5. Step-by-Step Development Phases

Follow this exact order. Build and test the **Backend** completely (using Postman/Thunder Client) before touching the **Frontend**.

### Phase 1: Backend Foundation

1. Initialize Node.js project (`npm init -y`), install `express`, `mongoose`, `dotenv`, `cors`, `cookie-parser`.
2. Set up MongoDB Atlas connection in `config/db.js`.
3. Create a global error-handling middleware (`error.middleware.js`) so every route returns consistent JSON errors.

### Phase 2: Authentication System

1. Create `User` model with `bcryptjs` pre-save hook to hash passwords.
2. Build `register`, `login`, and `logout` controllers.
3. On login/register, sign a JWT and attach it to `res.cookie('token', jwtToken, { httpOnly: true, secure: true, sameSite: 'strict' })`.
4. Build `auth.middleware.js` to read `req.cookies.token`, verify it, and attach `req.user` to the request.

### Phase 3: Core URL Shortening & Redirection

1. Create `Url` model with a unique index on `shortCode`.
2. Implement `validateUrl.js` and `generateCode.js`.
3. Build `POST /api/urls/shorten` (protected or optional auth).
4. Build `GET /:shortCode` for redirection + click tracking.

### Phase 4: Analytics & Rate Limiting

1. Create `Click` model.
2. Update `GET /:shortCode` to log a `Click` document asynchronously (don't make the user wait for analytics DB writes before redirecting!).
3. Build `GET /api/analytics/:shortCode` using **MongoDB Aggregation** (`$match`, `$group`, `$sort`).
4. Add `express-rate-limit` to `/api/urls/shorten` and `/api/auth/*`.

### Phase 5: Frontend Setup & Auth UI

1. Initialize React + Vite + Tailwind CSS.
2. Configure Axios (`withCredentials: true` is **mandatory** for `HttpOnly` cookies to be sent).
3. Build `AuthContext.jsx` to check `/api/auth/me` on app load.
4. Build Login and Register pages.

### Phase 6: Dashboard & Analytics UI

1. Build `UrlForm.jsx` with validation, optional custom alias, and expiration selector.
2. Build `Dashboard.jsx` to list user's links with copy-to-clipboard and delete buttons.
3. Build `Analytics.jsx` using a charting library (e.g., `recharts` or `chart.js`) to visualize `clicksByDate` and `devices`.

---

## 6. Core Logic & Problem Solving

### A. Unique Short-Code Generation

**Why:** A 6–7 character alphanumeric code (`a-z`, `A-Z`, `0-9` = 62 characters) gives $62^7 \approx 3.5 \text{ trillion}$ combinations.
**Step-by-Step Logic:**

1. Use `nanoid` (or a custom Base62 generator using `crypto.randomBytes`).
2. Avoid `Math.random()` because it is not cryptographically secure and has higher collision rates.

### B. Collision Handling

**Problem:** What if the randomly generated `shortCode` already exists in MongoDB?
**Step-by-Step Logic:**

1. Generate a 7-character code.
2. Attempt to save the `Url` document.
3. Because `shortCode` has a `unique: true` index, MongoDB will throw a **Duplicate Key Error (`E11000`)** if it already exists.
4. Catch `error.code === 11000` in a `while` loop (max 3–5 retries) and generate a new code.
5. _Note:_ If it's a **custom alias** chosen by the user, do **not** retry—immediately return `409 Conflict` ("Alias already taken").

### C. URL Validation

**Problem:** Users might submit `not-a-url`, `javascript:alert(1)` (XSS risk), or your own shortener domain (infinite redirect loop!).
**Step-by-Step Logic:**

1. Use Node's built-in `new URL(inputUrl)` inside a `try/catch` block.
2. Check `parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:'` (blocks `javascript:` or `file:`).
3. Check that `parsedUrl.hostname` is not your own domain (prevents infinite loops).

### D. Redirection & Click Tracking

**Problem:** Should we use HTTP `301` (Permanent) or `302` (Found/Temporary)?

- **301:** Browsers cache the redirect. Subsequent clicks **never hit your server**, meaning your analytics stop counting!
- **302 (Recommended):** Browsers do not cache it, so every click hits your server and gets counted.

**Step-by-Step Logic for `GET /:shortCode`:**

1. Look up `shortCode` in MongoDB (or cache).
2. If not found → return `404 Not Found`.
3. If `expiresAt` is in the past or `!isActive` → return `410 Gone` ("Link expired").
4. **Fire-and-forget** (or `Promise.all` without blocking): increment `Url.clicks` by 1 and create a `Click` document with parsed `user-agent` and `referrer`.
5. Immediately execute `res.redirect(302, url.originalUrl)`.

---

## 7. Advanced Features

### 1. Custom URLs (Aliases)

- Allow users to pass `customAlias` (e.g., `resume-2026`).
- **Validation:** Enforce regex `/^[a-zA-Z0-9_-]{3,20}$/` and block reserved words (`api`, `login`, `register`, `dashboard`, `admin`).

### 2. Link Expiration

- Store `expiresAt` as a `Date`.
- **Option A (Application-level):** Check `if (url.expiresAt && url.expiresAt < new Date())` during redirection.
- **Option B (Database-level):** Add a MongoDB TTL index (`{ expiresAt: 1 }, { expireAfterSeconds: 0 }`) so MongoDB automatically deletes expired documents.

### 3. Analytics with MongoDB Aggregation

Instead of fetching all `Click` documents into Node.js, let MongoDB do the math:

- **Clicks per day:** `$match` by `urlId` → `$group` by `{ $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } }` → `$sort` by date.
- **Device breakdown:** `$match` by `urlId` → `$group` by `$deviceType` → `$count`.

### 4. Caching (Performance Boost)

- **Why:** Redirection is a **read-heavy** operation (100:1 read-to-write ratio).
- **How:** Use an in-memory cache (`node-cache`) or **Redis**.
  1. On `GET /:shortCode`, check cache first.
  2. **Cache Hit:** Redirect immediately without querying MongoDB.
  3. **Cache Miss:** Query MongoDB, store `{ originalUrl, expiresAt }` in cache with a TTL (e.g., 1 hour), then redirect.

### 5. Rate Limiting

- Use `express-rate-limit` to prevent bots from spamming `POST /api/urls/shorten` (e.g., max 20 requests per 15 minutes per IP).

---

## 8. Real-World Scenarios, Edge Cases & Error Handling

| Scenario / Edge Case           | Why It Happens                                          | Solution                                                                                                |
| :----------------------------- | :------------------------------------------------------ | :------------------------------------------------------------------------------------------------------ |
| **Infinite Redirect Loop**     | User shortens `https://yourapp.com/abc`                 | Reject URLs whose hostname matches `process.env.BASE_URL`.                                              |
| **Missing Protocol**           | User types `google.com` instead of `https://google.com` | Prepend `https://` if no protocol is present before running `new URL()`.                                |
| **Reserved Route Collision**   | User creates custom alias `login` or `api`              | Maintain a `RESERVED_WORDS` array and reject them during validation.                                    |
| **Broken Analytics on Delete** | User deletes a `Url`, leaving orphan `Click` docs       | Delete associated `Click` documents (`Click.deleteMany({ urlId })`) when a `Url` is deleted.            |
| **CORS + Cookies Failing**     | Frontend (`5173`) & Backend (`5000`) on different ports | Set `cors({ origin: process.env.CLIENT_URL, credentials: true })` AND `withCredentials: true` in Axios. |

---

## 9. Testing & Deployment

### Testing Checklist

- **Unit Tests (Jest):** Test `generateCode.js` (length, characters) and `validateUrl.js` (valid, invalid, `javascript:` protocol, self-domain).
- **API Tests (Postman / Supertest):**
  - Register → Login → Verify cookie is set.
  - Shorten URL → Hit `GET /:shortCode` → Verify `302` redirect and `clicks === 1`.
  - Test expired link → Verify `410 Gone`.
  - Test rate limiter → Hit endpoint 21 times → Verify `429 Too Many Requests`.

### Deployment

- **Database:** MongoDB Atlas (Free M0 tier). Whitelist `0.0.0.0/0` for cloud hosting.
- **Backend:** Render or Railway. Set environment variables (`MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `BASE_URL`).
- **Frontend:** Vercel or Netlify. Set `VITE_API_URL` to your deployed backend URL.
- **Important Cookie Note for Production:** When frontend and backend are on different domains (e.g., `vercel.app` and `onrender.com`), cookies require `sameSite: 'none'` and `secure: true`.

---

## 10. Resume Description & Interview Questions

### Resume Bullet Points (Copy & Customize)

> **Full-Stack URL Shortener & Analytics Platform** | _MongoDB, Express.js, React, Node.js, Tailwind CSS_
>
> - Engineered a scalable URL shortener with Base62/NanoID code generation, collision handling, and `302` redirection tracking.
> - Implemented secure JWT authentication using `HttpOnly` cookies and protected API endpoints with IP-based rate limiting.
> - Built an analytics dashboard powered by **MongoDB Aggregation Pipelines** to visualize daily clicks and device/browser metrics.
> - Optimized read-heavy redirection latency by implementing TTL-based caching and database indexing on `shortCode`.

### Common Interview Questions (Be Ready to Answer!)

1. **Why did you use `302` instead of `301` for redirection?**
   - _Answer:_ `301` is cached by the browser, so subsequent clicks bypass my server and break click analytics. `302` forces the browser to hit the server every time.
2. **How do you handle hash/code collisions?**
   - _Answer:_ I enforce a `unique` index on `shortCode` in MongoDB. If an insert throws duplicate key error `E11000`, I catch it and retry generating a new code up to 5 times.
3. **Why store clicks in a separate `Click` collection instead of an array inside `Url`?**
   - _Answer:_ MongoDB has a 16MB document size limit. A viral link with millions of clicks would exceed that limit if stored in an embedded array.
4. **Why `HttpOnly` cookies instead of `localStorage` for JWT?**
   - _Answer:_ `localStorage` is accessible via JavaScript, making it vulnerable to XSS attacks. `HttpOnly` cookies cannot be read by client-side scripts.
