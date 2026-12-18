# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Shared Items (`/sharedItems/{itemId}`)**: Every document must have a valid `ownerUid` matching `request.auth.uid`, strict key allowlisting, bounded string lengths, `imageUrl` restricted to `""` or `https://...`, and server-enforced `createdAt`/`updatedAt == request.time`. Only the creator or an Admin can update or delete a record.
2. **User Workspace Config (`/userConfigs/{userId}`)**: Strictly private per-user document (`userId == request.auth.uid`). Never stores OAuth access tokens or refresh tokens; only stores non-secret spreadsheet metadata (`spreadsheetId`, `spreadsheetTitle`, `spreadsheetUrl`, `selectedTab`).
3. **Give & Grow Projects (`/projects/{projectId}`)**: Publicly readable for calendar display (`visibility == 'public'`), writable exclusively by verified Admin (`isAdmin()`).
4. **Registrations (`/registrations/{registrationId}`) & Ideas (`/ideas/{ideaId}`)**: Authenticated verified users can create records only under their own `submittedByUid == request.auth.uid` with `createdAt == request.time`. Reading/listing all records is restricted to Admin (or the original submitter).

## 2. The "Dirty Dozen" Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Unauthenticated create** on `/sharedItems/item-1` (no `request.auth`).
2. **Unverified email create** on `/sharedItems/item-2` (`email_verified == false`).
3. **Identity spoofing** on `/sharedItems/item-3` (`ownerUid` != `request.auth.uid`).
4. **Shadow field injection** on `/sharedItems/item-4` (extra key `isAdmin: true`).
5. **Client timestamp forgery** on `/sharedItems/item-5` (`createdAt` != `request.time`).
6. **Oversized string DoW attack** on `/sharedItems/item-6` (`title` > 120 chars or `description` > 1000 chars).
7. **Invalid ID poisoning** on `/sharedItems/bad$id` (fails `isValidId`).
8. **XSS / `javascript:` URI injection** on `/sharedItems/item-8` (`imageUrl: "javascript:alert(1)"`).
9. **Cross-user update** on `/sharedItems/item-1` by non-owner non-admin user.
10. **Immutable `ownerUid` / `createdAt` mutation** during update on `/sharedItems/item-1`.
11. **Admin email spoof without verification** (`email == "sasitorn.drdeer@gmail.com"`, `email_verified == false`) writing `/projects/month-01`.
12. **Unauthorized list/read** on `/registrations` by a non-admin user querying all departments without `submittedByUid == request.auth.uid`.
