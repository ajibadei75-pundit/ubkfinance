# UBK School Finance Portal (multi-school, Supabase backend, installable PWA)

Database: Supabase project "UBK Finance" (ref llrbjakdkxeptljzoecg). Tables ubk_kv and ubk_private (locked to public keys).
Required hosting setting: UBK_DB_SECRET (given in chat). Do not add SUPABASE_URL / SUPABASE_ANON_KEY.
Health check: /api/health  ->  {"ok":true,"database":"reachable"}

Roles: super (platform owner: creates and opens schools), admin (own school), bursar, viewer.
Each school's data is stored separately: the first school (umar) uses the original keys; others use state:<school id>.
Logins for other schools are kept apart by school id; emails are unique across the platform.

Terms: First / Second / Third Term per payment and expense; current term and session set by the admin.
School details: name, motto, logo and bank accounts (changing bank details asks for the user's password and is recorded).
