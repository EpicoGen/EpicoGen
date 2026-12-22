# EPICOGEN Security Specification

## 1. Data Invariants
- A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId`. Email and `createdAt` are immutable after creation.
- A `UserSettings` document at `/userSettings/{userId}` can only be read or written by `request.auth.uid == userId`.
- A `GenerationRecord` at `/generations/{userId}/items/{generationId}` can only be read, listed, created, updated, or deleted by `request.auth.uid == userId`, with `resource.data.userId == request.auth.uid` enforced in `allow list`.
- Completed generations (`status == 'completed'`) are terminal and cannot be altered by client updates (users may only delete their own history record).
- `GenerationRequestLog` records at `/generationRequests/{requestId}` are append-only by the authenticated caller and cannot be modified or deleted.
- Large binary images and base64 blobs are never stored in Firestore documents; only bounded HTTPS URLs (`<= 1000` chars) and Storage paths (`<= 300` chars) are permitted.

## 2. Adversarial Test Matrix ("Dirty Dozen")
1. **Cross-user profile read**: Authenticated user A attempts `get /users/userB`. Expected: Denied.
2. **Identity spoofing on generation create**: User A creates `/generations/userA/items/g1` with `userId: 'userB'`. Expected: Denied.
3. **Shadow field injection on profile update**: User A adds `isAdmin: true` to `/users/userA`. Expected: Denied by `hasOnly`.
4. **Immutable field tamper**: User A attempts to change `createdAt` or `email` on `/users/userA`. Expected: Denied.
5. **Blanket history list**: User A lists `/generations/userB/items`. Expected: Denied.
6. **Base64 blob poisoning**: User A writes `imageUrl: 'data:image/png;base64,...'` into Firestore. Expected: Denied by `^https://.*` URL check.
7. **Oversized ID poisoning**: User A creates doc with 200-character `generationId`. Expected: Denied by `isValidId`.
8. **Invalid enum status**: User A creates generation with `status: 'hacked'`. Expected: Denied.
9. **Terminal state overwrite**: User A updates a `status: 'completed'` generation record's prompt/imageUrl. Expected: Denied.
10. **Client timestamp forgery**: User A creates generation with a backdated `createdAt`. Expected: Denied by `incoming().createdAt == request.time`.
11. **Request log mutation**: User A updates an existing `/generationRequests/r1` record. Expected: Denied.
12. **Unauthenticated read/write**: Unauthenticated client accesses any collection. Expected: Denied by default-deny and `isSignedIn()`.
