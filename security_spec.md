# Security Specification & Threat Model

## 1. Data Invariants
1. Portfolio data is isolated under `portfolio_*` collections (`portfolio_profile`, `portfolio_skills`, `portfolio_projects`, `portfolio_education`, `portfolio_certifications`, `portfolio_achievements`, `portfolio_codingProfiles`, `portfolio_experience`, `portfolio_contactMessages`, `portfolio_siteSettings`, `portfolio_mediaFiles`, `portfolio_admins`) so it never collides with Habit Tracker collections in `habit-tracker-8b20e`.
2. Public visitors may only read published/visible portfolio documents (`portfolio_projects` where `isPublished == true`, and `portfolio_skills`, `portfolio_education`, `portfolio_certifications`, `portfolio_achievements`, `portfolio_codingProfiles`, `portfolio_experience` where `isVisible == true`), plus `portfolio_profile/main` and `portfolio_siteSettings/main`.
3. Public visitors may create `portfolio_contactMessages` documents only when `isRead == false`, `createdAt == request.time`, `inquiryType` belongs to the fixed allowlist, and all string fields adhere to strict min/max lengths and email format validation.
4. Public visitors cannot read, list, update, or delete `portfolio_contactMessages` or `portfolio_mediaFiles`.
5. Only verified administrators (`isAdmin()`) may create, update, or delete portfolio content, view unpublished projects, manage contact messages, or manage `portfolio_mediaFiles`.
6. Admin identity verification requires `request.auth != null && request.auth.token.email_verified == true` combined with either an allowlisted owner email or an existing `/portfolio_admins/$(request.auth.uid)` record. Client-side `isAdmin` flags are never trusted.
7. All document IDs (`isValidId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.

## 2. Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Profile Write**: Unauthenticated request attempting `setDoc` on `/portfolio_profile/main` to hijack portfolio owner details.
2. **Unverified Admin Email Spoof**: Signed-in user with `email_verified: false` and spoofed admin email attempting `updateDoc` on `/portfolio_siteSettings/main`.
3. **Contact Message Read Leak**: Unauthenticated or non-admin user calling `getDocs` on `/portfolio_contactMessages` to scrape visitor emails and messages.
4. **Contact Message Shadow Field Injection**: Public visitor submitting `/portfolio_contactMessages/{id}` with extra field `isAdmin: true` or `isRead: true` (must fail `hasOnly` and `isRead == false`).
5. **Contact Message Timestamp Spoofing**: Public visitor submitting `/portfolio_contactMessages/{id}` with backdated client timestamp instead of `request.time`.
6. **Contact Message Resource Exhaustion**: Public visitor submitting a 50KB `message` string into `/portfolio_contactMessages/{id}`.
7. **Unpublished Project Exfiltration**: Public user calling `getDoc` on `/portfolio_projects/draft-1` where `isPublished == false`.
8. **Self-Promoted Admin Escalation**: Signed-in non-admin user attempting `setDoc` on `/portfolio_admins/{uid}` with `role: 'admin'`.
9. **Path ID Poisoning**: Attacker attempting `setDoc` on `/portfolio_contactMessages/a..b..c$123` with invalid characters or >128 char ID.
10. **Project Array Poisoning**: Non-admin or malformed admin payload inserting >12 items into `portfolio_projects.technologies` or non-string array element.
11. **Media Registry Exposure**: Public user calling `getDocs` on `/portfolio_mediaFiles` to enumerate internal storage paths.
12. **Contact Message Tampering**: Public user calling `updateDoc` on an existing `/portfolio_contactMessages/{id}` to mark `isRead: true` or alter message body.
