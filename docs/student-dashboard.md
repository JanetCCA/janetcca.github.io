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
- Instalments follow the policy at `/instalment-policy/` (see the tenth round below).


## Added 23 December 2026 (second round)

- **Recorded lessons**: `programme_lessons` (short name, title, YouTube link, notes). Each gets its own tab (Introduction, Day 1, Day 2). Managed in Studio → Programmes → Open lessons and resources. A resource can belong to a lesson, a live session, or the whole programme.
- **Free programmes**: tick "Free for everyone with a CCA account" on a programme. Anyone signed in can open it.
- **Announcement kinds**: update (always shows), masterclass, offer, event, resource, news. Students choose which kinds show on Home (`students.hidden_updates`).
- **Website feed**: `/dashboard-feed.json` (from `src/dashboard-feed.11ty.js`) gives Home the open programmes and three newest articles. No author names.
- **Profile**: WhatsApp number, second phone, private photo (`student-photos` bucket, own folder only), remove a sign-in email (never the one in use). Phones are format-checked, not verified by SMS.
- **Progress**: `student_progress`, set by "Mark as done".
- **Movement** follows calm mode, reduced motion and data saver.

## Third round, 23 December 2026

- **Frame**: no side menu. Same top bar, banner and floating icons (`alive.js`) as the website. The logo opens the website. The website menu says "My dashboard".
- **Programme page**: teacher, class time, what you will be able to do, lessons, named resources, up-next card. Words are edited in Studio > Programmes > Edit details. `#/explore/<slug>` shows a programme not joined yet, taken from the website's own data.
- **Lesson room**: video with its YouTube cover, lesson list, notes, resources, discussion, private notes. A finished video marks itself complete and moves on. Position is remembered per device.
- **Discussion**: `lesson_comments`, read and written only through `open_unit`, `add_comment`, `remove_comment`. Studio tab: Discussions. Private notes (`student_notes`) cannot be read from the Studio.
- **Organisations**: `organisations` (name and kind; legal details optional), `organisation_members` (owner, admin, member), `enrolments.organisation_id`. When a team purchase is built, give each member a normal enrolment that points to the organisation; access, progress and certificates then work unchanged. No seat counts, invitations or tiers exist yet.
- **Phones** are stored with their country code; a trigger tidies Kenyan numbers from the checkout.
- **Carousels**: every moving carousel uses `loop-carousel.js` (`data-cca-carousel`). The whole card opens its article.

## Fourth round, 23 December 2026

- **Programme identity**: `src/assets/img/programmes/`. The `.svg` has the title and moves by itself, `-art.svg` has no words, `.jpg` is for sharing. Set in the programme's `image` and `image_art`.
- **Promotion on Home and in "More from CCA"** (`promo()` in student.js) comes from the programme's own details: `earlybird_ends`, `earlybird_price`, `standard_price`, `seats`, `checkout_url`, `reach`. The countdown removes itself when the early bird date passes. If the first 10 seats go earlier, change `earlybird_ends` and the price notes by hand.
- **Register** in the dashboard opens `checkout_url` (the landing page with `?checkout=1`, which opens the payment pop-up). The checkout itself is unchanged.
- **Student and client accounts**: the switch is in Settings and is remembered on that device (`cca-mode`).
- **Shared pieces**: `partials/footer.njk` + `footer.css`, `partials/loader-css.njk`.
- **Carousels** accept arrows (hold to run), dragging with a flick, and sideways scrolling.

## Fifth round, 23 December 2026

- **Home** no longer has a fixed introduction card. Order: next session you have booked and balances (only if any), Coming up at CCA, My programmes, My resources, Announcements, Free for you, Fresh from the desk. Each programme's own card says what is up next in it.
- **Kinds of member**: free account (welcome tiles), students (programme types masterclass, course, programme, workshop), shop customers (programme type `resource`, shown under My resources). All use the same enrolment records.
- **Live sessions** shows booked sessions with joining links, then public dates of programmes the person has not joined, without links.
- **Announcements**: `audience` is `all`, `balance` or `not_joined`. A programme's announcement reaches only people in it; `not_joined` reaches only people who are not.
- **Certificates**: states are active, revoked, expired. `programmes.cert_valid_months` sets expiry when a certificate is issued. Changes go only through `set_certificate_status` and `delete_certificate` (needs the word DELETE). `certificate_log` keeps a private history; a deleted number can never be reused.
- SQL: migration `certificates_expiry_history_announcement_audience`.

## Website menu, footer and app icon, 23 December 2026

- **Menu**: `site.menu` items can have `children` (Site settings, Menu). An item with no link only opens its dropdown. Desktop opens on hover, tap or keyboard; the phone menu shows everything at once.
- **Student Hub** is gone. `/hub/` only forwards old links to `/dashboard/`.
- **Logo**: `cca-logo-light.svg` and `-dark.svg` are traced from the original PNG, so the small letters stay sharp. The PNGs remain for downloads, certificates and search engines.
- **Footer**: social links and location have their own row (`cf__meet`).
- **Home Screen app**: `partials/app-icons.njk` and `webmanifest.11ty.js`. Light or dark is chosen when the person adds the app.
- **Certificates**: the Studio list uses `search_certificates()` in the database, 50 rows at a time.

## Tenth round, 23 December 2026: instalment policy, payments, calendar

- **Policy**: `/instalment-policy/` (`src/instalment-policy.njk`). Dates live in `programmes`: `balance_due_at`, `grace_ends_at`, `needs_full_payment`. `instalment_state()` works out none, due, grace, extended, forfeited or review. "review" means the person never accepted the policy, so nothing is taken from them automatically.
- **Access**: with `needs_full_payment`, `has_full_programme()` keeps links, workbook and replays closed until paid in full. Older programmes are unchanged.
- **Extensions**: Studio > Students > Open > Edit this enrolment > "Approved more time until". Reopens the balance payment and pauses reminder emails.
- **Reminders**: function `instalment-reminders`, daily at 9 AM EAT; sends one email on 11 January and one on 12 January. Log: `instalment_reminders`.
- **Payments page**: `#/payments`, from the balance button in the top bar. Lines come from `payment_entries`, filled by the checkout connection.
- **Calendar**: function `calendar`, one private address per enrolment (`enrolments.calendar_key`). Meet links appear only when paid in full. Sessions, times and links come from `programme_sessions`, so change them in the Studio. The matching Google Calendar "From Expertise to Clients | CCA Masterclass" is in Janet's account and must be changed by hand if a date moves.
- **Session reminder emails**: function `session-reminders`, every 10 minutes; 9 PM the evening before and one hour before, to people with full access, once each. Log: `session_reminders`.
- **Sample students** (`source_ref` `sample-paid` and `sample-half`, example.com addresses, `is_test`): for previewing the January dashboard. Not counted, never emailed.
- **Lesson page on phones**: the lesson list is folded behind "Show lessons", above the lesson. On computers it stays beside the video.
- **Calendar card**: always adds the whole programme (sessions and implementation days). Computers and iPhones follow the calendar; Google Calendar on phones takes it as a file, because its phone app cannot follow one.
- **Masterclass artwork** (23 December): same fingerprint and door as the landing page cover. Files in `src/assets/img/programmes/`; bump `?v=` in the programme file when they change.

## Top Up Balance, 23 December 2026

- The payment card (`balance()` in student.js) shows the exact balance, the date to pay by and **Top Up Balance**. The browser sends only which programme it is; the server works out the amount.
- Path: dashboard > Supabase function `balance-payment` > checkout `/api/public/studio-balance` > Paystack. Only the checkout holds the Paystack key. The Paystack window offers M-Pesa (prompt to the phone) and card.
- **Registered at the checkout** (`source` = `january-checkout`): charged and recorded in the checkout, then copied here. **Everyone else** (July, or added by hand): recorded here in `balance_checkouts` and `payment_entries`, and `enrolments.amount_paid` goes up by itself.
- Paid only changes after Paystack confirms, through its own message to the checkout, the dashboard asking, or the 10-minute recheck (cron `recheck-balance-payments`). `settle_balance_checkout()` adds a payment once, however often it is told.
- One open checkout per balance, offered again for an hour. A payment that arrives when nothing is owed is not added; it shows as a problem on the Studio overview so it can be refunded.
- Dates come from the programme (`balance_due_at`, `grace_ends_at`) and `enrolments.extended_until`, set in the Studio. A seat past its grace period cannot be topped up unless more time is approved.
- **Till**: "Pay to our M-Pesa till instead" opens a pop-up in the dashboard (`tillPay()`), never the landing page. It shows the till, account name and exact balance, and takes the M-Pesa code. The code waits for approval in the checkout admin (`till-code`), and the pay buttons stay hidden meanwhile. People not registered at the checkout send the code on WhatsApp.
- **RULE for every session list** (Janet, 23 December): always show the title, the supporting line under it, and the full date with start and end time, for example "Tuesday 12 January 2027, 7:00 PM to 8:30 PM EAT". Never a title alone, never only the start time. In the code, use `slot(s)`.
- **About this programme** (Studio > Programmes > Edit details): an empty line starts a new block and its first line is the heading. "Part 1: ..." makes a part card (second line is the dates), and lines starting with "- " become choices ("- Name | small note").

## Two-step verification and signed-in devices, 23 December 2026

- **Where**: dashboard > Settings > Sign-in security (`security()` in student.js), for students, clients and Janet. The Studio bar links to it.
- **The lock is in the database**, not the page: `my_email()` is empty unless the session still exists and, when two-step is on, the app code was given (`session_ok()`). `is_admin()`, `my_student_id()` and `student_portal()` all depend on it. New functions must use `my_email()` or `my_student_id()`, never `auth.jwt()` directly. `student-auth` checks `session_ok()` too. `balance-payment` does not: with only the email sign-in it can still show and start a balance payment, nothing else.
- Two-step belongs to one sign-in email, not the whole student account.
- **Devices** come from `auth.sessions`; `sign_out_device()` takes effect at once. The country is Cloudflare's `cf-ipcountry` header, kept in `device_places` and deleted with the session. No outside location service is used.
- **Lost phone**: Studio > Students > Open > Turn off for this student. For Janet herself, sign in with the other admin email and do the same.
- SQL: migration `two_step_and_devices`.

## People, activity and access, 24 December 2026

- **Studio > People** (`people()` in portal.js, `studio_people()` in the database): every account, unfinished sign-ins, clients without an account, and who can open the Studio. Tags are worked out live: a programme is over when its status is completed or recordings, or its end date has passed.
- **Activity**: `member_activity`, one line per person, thing and day (`note_activity()`): dashboard visit, announcements opened, article finished (comments.js, only when signed in). Named in the privacy policy and in Settings.
- **Delete** shows only for a sign-in that was never finished (`studio_remove_login()` refuses anything ever used).
- **Permissions**: there is one level, Owner (`admins` table). Limited roles are NOT built. When they are, replace `is_admin()` in each rule with a check for that area, never only hide tabs.
- **Two-step setup** is kept in the tab (`cca-2step`) and each setup has a time in its name, because a second start cancels the first one's codes.

## Payments tab and till payments (24 December 2026)
- Studio > Payments (`/studio/#payments`) lists every registration, payments, access-email status, and M-Pesa till payments waiting for approval. It calls the edge function `studio-payments`, which requires `is_admin()` in the caller's own session.
- January payments are approved at the checkout (`/api/public/studio-balance`, actions `payments-list`, `payment-decide`, `payment-email`). Till payments for July and hand-added students are saved here by `record_till_claim()` (ids start with `till:`) and answered by `studio_decide_till()`, which adds the money once only.
- The dashboard's till pop-up asks for name, email, phone and code for everyone, then shows "Thank you, we've received your details."
