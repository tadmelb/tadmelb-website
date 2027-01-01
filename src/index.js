const TO = "tadmelbconstruction@gmail.com";
const FROM = "quotes@tadmelb.com.au";
const JOBS = new Set(["Fencing","Gate / automation","Decking","Pergola / carport","Tradie supply-only package","Other"]);
const json=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const clean=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/quote") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ok:false,error:"Method not allowed"},405);
    const origin=request.headers.get("origin");
    if (origin && new URL(origin).host !== url.host) return json({ok:false,error:"Invalid origin"},403);
    let d;
    try { d = await request.json(); } catch { return json({ok:false,error:"Invalid request"},400); }
    if (clean(d.company,100)) return json({ok:true}); // honeypot: silently drop bots
    const name=clean(d.name,100), phone=clean(d.phone,30), suburb=clean(d.suburb,80),
          job=clean(d.job,60), msg=clean(d.msg,3000), email=clean(d.email,120);
    if (!name || !suburb || !JOBS.has(job)) return json({ok:false,error:"Please complete name, suburb and job type."},400);
    if ((phone.match(/\d/g)||[]).length < 8) return json({ok:false,error:"Please enter a valid phone number."},400);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ok:false,error:"Please enter a valid email, or leave it blank."},400);
    const text=[`Name: ${name}`,`Phone: ${phone}`,email?`Email: ${email}`:null,`Suburb: ${suburb}`,`Job type: ${job}`,"",msg||"(no extra details)"].filter(x=>x!==null).join("\n");
    try {
      const payload={to:TO,from:{email:FROM,name:"TADMELB Website"},subject:`Quote request — ${job} in ${suburb}`,text};
      if (email) payload.replyTo=email;
      await env.EMAIL.send(payload);
      return json({ok:true});
    } catch (e) {
      console.error("quote email failed", e && (e.code||e.message||e));
      return json({ok:false,error:"Sorry, sending failed. Please call 0424 163 678 or email us directly."},502);
    }
  }
};
