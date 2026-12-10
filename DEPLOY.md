# Deploy: UBK School Finance Portal

## 1. Database (Supabase)
- Project: UBK Finance (llrbjakdkxeptljzoecg). Keep it ACTIVE (free projects pause after inactivity; Restore project if paused).
- Tables ubk_kv and ubk_private already exist (see supabase/schema.sql). Do not delete them.

## 2. Hosting settings (Vercel or Netlify)
Required:  UBK_DB_SECRET  = the secret given to you (mark it as Sensitive; Production and Preview).
Do NOT add SUPABASE_URL or SUPABASE_ANON_KEY (the app ignores them).
Optional:  AUTH_SECRET (long random text; sessions stay valid across redeploys if set).

## 3. Deploy
- Vercel: upload this folder or push to GitHub; Vercel detects vercel.json.
- Netlify: push to GitHub and link the site, or run `npx netlify-cli deploy --prod` in this folder.
- Redeploy after every settings change (settings apply to new deployments only).

## 4. Check before handing over
1. Open /api/health  ->  {"ok":true,"database":"reachable"}
2. Sign in as the platform owner -> Schools page appears; Accounts works.
3. Sign in as a school admin -> dashboard, receipts, statement load.
4. Upload the latest backup under Administration > Import backup; check the payment count and total.
5. Change every default password (admin, bursar, viewer, platform owner) on first sign-in.

## 5. Backups
- Export a full backup from Administration weekly and keep it in two private places.
- Backups include login password codes. Treat them like bank details.

## 6. Rollback
- Vercel/Netlify: open the previous deployment and choose Promote / Restore.
- Data: import the last good backup file (Administration > Import backup).
- Database: Supabase keeps daily backups on paid plans; on the free plan rely on your exported backups.

## 7. Languages
- English is the default. Use the Arabic/English button in the top bar (or on the login page). The choice is remembered on that device.
- Arabic covers navigation, the login page and main buttons. Other pages show English until they are translated; have a native speaker review the Arabic before printing school documents.

## 8. Backup file names
Backups are named: <school>_backup_<session>_<term>_<date>_<time>.json
Example: umar_backup_2026-2027_First-Term_2026-11-30_1432.json
Statements and class reports download as PDFs named by kind, class or term and date.

## 9. Starting clean
Do NOT delete data in the app unless you have a backup. To start a school from zero: export a backup, then Administration > Reset all data, then import the backup you want to keep.

## 10. Payment methods and accounts
- Cash: paid at the school office. Receipts say so; no bank account is shown.
- Transfer, POS, cheque: the bursar chooses which school account the money went into. The receipt shows that account and the reference (pupil ID).
- Statement: "Money received by account" shows the amount per account, so each account can be reconciled with its bank statement.
- Older payments recorded before this feature show the primary account and are labelled as not recorded.

## 11. Classes
- Admin can rename a class (pupils and term fees move with it), remove a class (pupils must be moved first; a password is required), and add a class.
- Every rename or removal is written to the class log.

## 12. Payments
- Full balance and half buttons fill the amount.
- Transfer, POS and cheque need a reference.
- The same amount for the same pupil on the same day is refused until checked.
- Amounts must be whole naira above zero and cannot exceed the balance.

## 13. Bank matching (Receipts page)
1. Export the bank statement as CSV (date, description, amount; a type column CR/DR is optional).
2. Paste or choose the file and press Match statement.
3. Only credits are used. Debits, charges and fees are skipped and labelled.
4. Each suggestion shows its strength: strong (reference in description), likely (one payment, date within 3 days), to review (several payments with that amount), or unmatched.
5. Tick the matches to confirm. Nothing is confirmed unless ticked. Confirmed payments are marked as banked and cannot be matched twice.
6. Every confirmation is logged with the credit total, confirmed amount and unmatched amount.

## 14. Faster recording
- The last payment method and account are remembered on each device.
- Enter in the amount box records the payment.

## 15. Student report: next term
- Each pupil's report (Students > Report) shows the balance owing from earlier terms, the fee for the next term, and the amount to pay in the next term.
- It lists every school account to pay into, the pupil ID to use as the reference, and the cash instruction.
- The PDF statement carries the same figures in sections 4 and 5.
- If the next term's fee is not set, the report says so instead of showing a wrong amount.

## 16. Class fees page (admin)
- Menu: Class fees. A grid of every class against First, Second and Third Term.
- Tools: copy First Term into empty cells, raise all filled fees by a percentage, round to ₦500.
- Review: every change is listed with the old and new fee, the number of pupils affected, and the total effect on balances. Changed terms that already have payments are flagged.
- Save needs the admin's password. Pupils with their own fee for a term keep it.
- Each save is logged in the fee history.

## 17. Student statements on A4 (two per page)
- Every statement PDF (single or bulk) prints two student reports per A4 page, one above and one below a dashed cut line.
- Each report has: term position, payments in the term (first three, then a count), closing balance, amount to pay in the next term, school accounts with the pupil ID as reference, cash instruction, verification QR and a bursar signature line.
- Bulk download: five pupils make three pages.
