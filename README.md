# UBK School Finance Portal (Supabase backend, installable PWA)

Database: Supabase project "UBK Finance" (ref llrbjakdkxeptljzoecg). Tables ubk_kv and ubk_private are already created and locked.
Required setting in Vercel/Netlify:  UBK_DB_SECRET = <secret given in chat>
Do not add SUPABASE_URL / SUPABASE_ANON_KEY settings: this app ignores them on purpose (it uses UBK_SUPABASE_URL / UBK_SUPABASE_ANON_KEY only if you ever need to override).
Check the connection: open /api/health  ->  {"ok":true,"database":"reachable"}
Sign in with the admin login given in chat, change the password, then Administration > Import backup.
