# Security Summary

**Reviewed Files**: 19
**Issues Resolved**: 2

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Upstream Error Details | `server.ts` | 266 | Raw upstream AI error text was returned directly to clients on HTTP `502` responses. | Low | Fixed | Logged a truncated summary server-side and returned a generic user-friendly retry message instead. |
| Rate-Limit Memory Growth | `server.ts` | 62 | The in-memory per-user request map did not prune expired entries over long uptimes. | Low | Fixed | Added automatic pruning of expired entries whenever the map grows past 500 keys. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `src/lib/api.ts`, `dist/` | `GEMINI_API_KEY` stays strictly in server-side `process.env`; verified absent from compiled `dist/` assets. |
| Authentication & Token Verification | `server.ts`, `src/context/AuthContext.tsx` | All AI endpoints require a Firebase ID token verified via `firebase-admin` (`verifyIdToken`) and reject unauthenticated requests with HTTP `401`. |
| CORS & Origin Policy | `server.ts` | CORS is scoped to `/api`, normalizes `ALLOWED_ORIGINS` and `APP_URL`, allows same-origin reverse-proxy requests, and omits CORS headers for unrecognized external origins without crashing. |
| Database Access Control | `firestore.rules`, `DRAFT_firestore.rules` | Default-deny rules restrict reads and writes to the authenticated owner (`request.auth.uid == userId`), validated live with an unauthenticated probe returning `403 PERMISSION_DENIED` and passing ESLint rules check. |
| Safe Rendering & URL Handling | `src/utils/minecraftStudio.ts`, `src/components/SafeImage.tsx`, `src/pages/` | No raw HTML injection sinks (`innerHTML` / `dangerouslySetInnerHTML`) exist; `safeImageUrl` restricts image URLs to `https://` and bundled `/src/assets/` paths. |
| File Upload Validation | `server.ts`, `src/utils/minecraftStudio.ts` | Validates PNG/JPG/JPEG/WEBP MIME types, max 5 MB per file, and max 4 reference images on both client and server. |
| Dependency Security | `bun.lock`, `package.json` | `bun audit` scanned 494 packages and reported 0 vulnerabilities. |

## PoC Verification

### Upstream Error Detail Suppression

#### Summary
| Field | Value |
|---|---|
| Issue Type | Verbose Upstream Error Disclosure |
| Impact | Low |
| Affected File | `server.ts:266` |
| Test Scenario | Simulated unexpected upstream SDK failure without a `429`/`403`/`404` status code reaching `mapFreeTierGeminiError`. |

#### How It Was Fixed
Replaced raw `err.message` echoing on HTTP `502` responses with a fixed user-facing message while keeping a short server-side error log for troubleshooting.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | An unexpected upstream error reaches `catch (err)` in an AI route handler | Error passed to `mapFreeTierGeminiError` |
| 2 | `server.ts:266` logs a truncated summary only on the server | Internal details stay out of client response |
| 3 | Response returns HTTP `502` with generic message and `UPSTREAM_ERROR` code | **Handled Safely** |

#### Conclusion
**Fix Verified** - Clients no longer receive raw internal SDK or upstream error text on unexpected failures.

### Bounded Rate-Limit Bucket Cleanup

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unbounded In-Memory Map Growth |
| Impact | Low |
| Affected File | `server.ts:62` |
| Test Scenario | Over 500 distinct user/route keys sending requests across multiple rate-limit windows. |

#### How It Was Fixed
Added an inline cleanup pass inside `checkRateLimit` that removes stale timestamp buckets whenever `requestBuckets.size > 500`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives at `checkRateLimit` when `requestBuckets.size > 500` | Cleanup loop triggers |
| 2 | Entries older than `windowMs` are filtered; empty keys are deleted | Memory reclaimed |
| 3 | Current user's rate limit is checked and enforced | **Handled Safely** |

#### Conclusion
**Fix Verified** - Expired rate-limit buckets are evicted automatically during normal traffic.
