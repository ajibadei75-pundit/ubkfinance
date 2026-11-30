// Supabase backend. The URL and anon key are public by design; the data is locked
// behind secret-checked SQL functions, so UBK_DB_SECRET is what protects it.
const URL0 = (process.env.UBK_SUPABASE_URL || "https://llrbjakdkxeptljzoecg.supabase.co").replace(/\/$/, "");
const KEY = process.env.UBK_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxscmJqYWtka3hlcHRsanpvZWNnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5ODEyNjcsImV4cCI6MjExMTU1NzI2N30.SSm7SYIurpSKxSztpTPrs_l8T_bD2doTcZA0gs8NJbk";

export function supabaseDb() {
  const secret = process.env.UBK_DB_SECRET;
  if (!secret) return null;
  const headers = { apikey: KEY, "content-type": "application/json" };
  if (!KEY.startsWith("sb_")) headers.Authorization = "Bearer " + KEY;
  const rpc = async (fn, args) => {
    let r;
    try {
      r = await fetch(`${URL0}/rest/v1/rpc/${fn}`, { method: "POST", headers, body: JSON.stringify({ p_secret: secret, ...args }), signal: AbortSignal.timeout(8000) });
    } catch (e) {
      throw new Error("fetch failed: " + ((e.cause && e.cause.code) || e.message));
    }
    const t = await r.text();
    if (!r.ok) throw new Error("Supabase " + r.status + " " + t.slice(0, 100));
    return t ? JSON.parse(t) : null;
  };
  return {
    seed: secret,
    get: (k) => rpc("ubk_get", { p_key: k }),
    set: (k, v) => rpc("ubk_set", { p_key: k, p_value: v }),
    del: (k) => rpc("ubk_del", { p_key: k }),
  };
}
