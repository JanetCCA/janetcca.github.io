# Student dashboard

- Pages: `/dashboard/` (and `/account/`, which leads to it). Layout `src/_includes/layouts/portal.njk`, code `src/assets/js/student.js`, styles `src/assets/css/student.css`. No analytics or ad tools load here.
- Studio (`/studio/`, `src/assets/js/portal.js`): Programmes > Sessions and resources, Announcements, Students (original payment details, emails, invitations, "See what they see").
- Everything a student sees comes from one database function, `student_portal()`, in Supabase project cca-academy. Students cannot read the tables. Access needs an enrolment with status `paid` or `partial`.
- One student can have several confirmed emails (`student_emails`). A different payment email is linked with a code sent to that email, or by Janet in the Studio. Never by name or phone. `account_links` keeps the history.
- `payment_records` holds the original checkout details and is written only by the checkout connection.
- Checkout connection: the checkout pushes each change to the `enrol-sync` function, which also asks the checkout for all registrations every 10 minutes. Problems show on the Studio overview.
- Sign-in codes, link codes and invitations: `student-auth` function, sent through Resend (secret `RESEND_API_KEY`).
- Certificates still use `certificates`, `/certificate/` and `/verify/`.
- Bump the `?v=` numbers in the layout and `studio.njk` when `student.js`, `student.css` or `portal.js` change.
- Overdue instalments show a balance only. Nothing is locked automatically until the terms are approved.
