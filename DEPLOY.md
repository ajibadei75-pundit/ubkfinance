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
