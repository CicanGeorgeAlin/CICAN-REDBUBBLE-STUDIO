const ALLOWED_ORIGIN = "https://cicangeorgealin.github.io";
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }});
    }
    if (request.method !== "POST") return json({error:"Method not allowed."},405,ALLOWED_ORIGIN);
    if (!env.SEO_RATE_LIMIT) return json({error:"The service is temporarily unavailable."},503,ALLOWED_ORIGIN);
    const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
    const limit = await env.SEO_RATE_LIMIT.limit({ key: clientIp });
    if (!limit.success) return json({error:"Too many requests. Please wait a minute and try again."},429,ALLOWED_ORIGIN);
    if (!env.OPENAI_API_KEY) return json({error:"The AI service is not configured yet."},503,ALLOWED_ORIGIN);

    try {
      const form = await request.formData();
      const image = form.get("image");
      if (!(image instanceof File)) return json({error:"Please upload an artwork image."},400,ALLOWED_ORIGIN);
      if (!["image/png","image/jpeg","image/webp"].includes(image.type)) return json({error:"Use PNG, JPG or WebP."},415,ALLOWED_ORIGIN);
      if (image.size < 1 || image.size > MAX_IMAGE_BYTES) return json({error:"Image must be smaller than 8 MB."},413,ALLOWED_ORIGIN);

      const optional = ["context"]
        .map(k => [k, String(form.get(k) || "").slice(0,180)])
        .filter(([,v]) => v.trim());
      const notes = optional.map(([k,v]) => k + ": " + v).join("\n") || "No extra notes supplied.";
      const bytes = new Uint8Array(await image.arrayBuffer());
      let binary = "";
      for (let i=0; i<bytes.length; i+=0x8000) binary += String.fromCharCode(...bytes.subarray(i,i+0x8000));
      const dataUrl = "data:" + image.type + ";base64," + btoa(binary);

      const prompt = `You are an expert Redbubble listing writer. Inspect the uploaded artwork image directly. Base every claim on visible evidence; do not invent characters, brands, locations, materials, meanings, or artist credentials. Identify the central subject, visible details, visual style, palette, mood and likely relevant search intent. The creator may supply one short location or context clue, such as a city, named building, event or subject. Treat this clue as context, not proof: use a place or building keyword only when the creator explicitly names it and it is consistent with the visible artwork; never guess a landmark identity from appearance alone. If the clue conflicts with the image, prioritise what is visibly supported and avoid unsupported claims. Use the clue to make the title, main tag, secondary tags and description more specific where appropriate. Optional creator context (helpful but not guaranteed facts):\n${notes}\n\nReturn a compelling, natural, accurate Redbubble listing as JSON only. Requirements: title under 80 characters and descriptive rather than keyword-stuffed; one concise main tag; exactly 14 additional distinct tags, each relevant to the image, no duplicates or generic filler; one appealing product description of no more than 250 characters including spaces, suitable across Redbubble products, with no unsupported claims. Redbubble allows up to 15 tags total: the main tag plus exactly 14 additional tags. Tags should be short searchable phrases. Do not include hashtags. JSON shape: {"title":"...","main_tag":"...","tags":["...14 items..."],"description":"..."}.`;

      const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          temperature: 0.6,
          max_tokens: 900,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: "You write accurate, image-grounded ecommerce SEO. Never invent visual details. Follow the requested JSON schema exactly." },
            { role: "user", content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: dataUrl, detail: "high" } }
            ]}
          ]
        })
      });
      const payload = await upstream.json();
      if (!upstream.ok) {
        const message = payload?.error?.message || "The AI provider could not process this image.";
        return json({error:message},502,ALLOWED_ORIGIN);
      }
      const raw = payload?.choices?.[0]?.message?.content || "";
      let seo;
      try { seo = JSON.parse(raw); } catch { return json({error:"The AI returned an unreadable result. Please try again."},502,ALLOWED_ORIGIN); }
      const tags = Array.isArray(seo.tags) ? seo.tags.map(x=>String(x).trim()).filter(Boolean) : [];
      const normalized = tags.map(x=>x.toLowerCase());
      const mainTag = String(seo.main_tag || "").trim();
      const allTags = [mainTag, ...tags].map(x=>x.toLowerCase());\n      const title = String(seo.title || "").trim();\n      const description = String(seo.description || "").trim();\n      if (!title || title.length > 80 || !mainTag || !description || description.length > 250 || tags.length !== 14 || new Set(normalized).size !== 14 || new Set(allTags).size !== 15) {
        return json({error:"The AI result did not meet Redbubble limits (title up to 80 characters, 15 unique tags total, description up to 250 characters). Please try again."},502,ALLOWED_ORIGIN);
      }
      return json({seo:{title,main_tag:mainTag,tags,description}},200,ALLOWED_ORIGIN);
    } catch (error) {
      return json({error:"Request could not be processed. " + String(error.message || "").slice(0,180)},500,ALLOWED_ORIGIN);
    }
  }
};
