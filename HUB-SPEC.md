# Student hub — build brief for Lovable

**Where:** the existing Lovable project *January CCA Masterclass Checkout*
(it already has the `payments` and `payment_transactions` tables, instalments,
per-registration `access_token`, an admin role and a resend-access-email button).
Building the hub inside it means purchases, access and progress share one database.

**Before this matters:** the live Register button (expertisetoclients.lovable.app) currently
sends buyers to a Paystack shop page, so their payments never reach this database. The checkout
project has to be published and become the place people pay, or the hub has nobody to show.

## Brief to send (one message, plan mode first)

Add a student hub and admin to this project. Keep everything that exists.

**Students**
- Sign in with a one-time email link (no passwords), using the email they paid with.
  Access is granted when a registration with that email has status verified, access_granted
  or partially_paid. The existing access-token link keeps working.
- Dashboard: their courses; each course's modules in order with a "mark complete" tick and a
  progress bar; upcoming live sessions with join links (join links are only ever shown to paid
  students); resources and downloads; recordings once added; the outstanding balance and a pay
  button if they're on instalments; a contact card (hello@confidentcreatoracademy.com,
  WhatsApp +254 768 550 050).
- Empty states everywhere ("No sessions scheduled yet"). No sample or seed data.

**Admin (existing admin role)**
- Courses: create, edit, publish/unpublish.
- Modules/lessons per course: title, order, description, video link, resource link.
- Live sessions per course: title, start time (EAT), join link, recording link.
- Resources: title, type, file upload or link, which course (or all students).
- Students: list of paid registrations per course with progress; add a student manually
  (e.g. paid by M-Pesa) which creates a verified registration and sends the access email.

**Rules**
- Row level security: students read only their own progress and only published content for
  courses they paid for; join links and resources are served by server functions after the
  payment check; admins have full access.
- Use the CCA brand: Cormorant Garamond; colours #FCCDAC, #AE7F62, #613D28, #231810, #080808,
  #625F5D. Mobile-first.

## Connecting it to the website
Nothing technical. When the hub is live, paste its address into
**Pages → Student hub → Student dashboard link** in the website editor. A button appears.
On a paid Lovable plan it can live at hub.confidentcreatoracademy.com
(one CNAME/A record at Hostinger, the same way masterclass.confidentcreatoracademy.com works now).
