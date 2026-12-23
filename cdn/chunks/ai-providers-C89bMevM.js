async function g(e) {
  switch (e.provider) {
    case "openai":
      return m(e);
    case "gemini":
      return p(e);
    case "anthropic":
      return l(e);
    default:
      return { success: !1, content: "", error: `Unknown provider: ${e.provider}` };
  }
}
async function m(e) {
  const s = "https://api.openai.com/v1/chat/completions", a = e.images?.length ? [
    ...e.images.map((t) => ({
      type: "image_url",
      image_url: { url: `data:${t.mediaType};base64,${t.base64}`, detail: "high" }
    })),
    { type: "text", text: e.userPrompt }
  ] : e.userPrompt, o = {
    model: e.model,
    messages: [
      { role: "system", content: e.systemPrompt },
      { role: "user", content: a }
    ],
    temperature: e.temperature ?? 0.3,
    max_tokens: e.maxTokens ?? 4096
  };
  try {
    const t = await fetch(s, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${e.apiKey}`
      },
      body: JSON.stringify(o)
    });
    if (!t.ok) {
      const r = await t.text().catch(() => "");
      return { success: !1, content: "", error: c("OpenAI", t.status, r) };
    }
    const n = await t.json();
    return {
      success: !0,
      content: n.choices?.[0]?.message?.content || "",
      usage: n.usage ? {
        promptTokens: n.usage.prompt_tokens,
        completionTokens: n.usage.completion_tokens
      } : void 0
    };
  } catch (t) {
    return { success: !1, content: "", error: i("OpenAI", t) };
  }
}
async function p(e) {
  const s = `https://generativelanguage.googleapis.com/v1beta/models/${e.model}:generateContent?key=${e.apiKey}`, a = [];
  if (e.images?.length)
    for (const t of e.images)
      a.push({ inlineData: { mimeType: t.mediaType, data: t.base64 } });
  a.push({ text: e.userPrompt });
  const o = {
    systemInstruction: { parts: [{ text: e.systemPrompt }] },
    contents: [{ parts: a }],
    generationConfig: {
      temperature: e.temperature ?? 0.3,
      maxOutputTokens: e.maxTokens ?? 4096
    }
  };
  try {
    const t = await fetch(s, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(o)
    });
    if (!t.ok) {
      const r = await t.text().catch(() => "");
      return { success: !1, content: "", error: c("Gemini", t.status, r) };
    }
    const n = await t.json();
    return {
      success: !0,
      content: n.candidates?.[0]?.content?.parts?.[0]?.text || "",
      usage: n.usageMetadata ? {
        promptTokens: n.usageMetadata.promptTokenCount || 0,
        completionTokens: n.usageMetadata.candidatesTokenCount || 0
      } : void 0
    };
  } catch (t) {
    return { success: !1, content: "", error: i("Gemini", t) };
  }
}
async function l(e) {
  const s = "https://api.anthropic.com/v1/messages", a = e.images?.length ? [
    ...e.images.map((t) => ({
      type: "image",
      source: { type: "base64", media_type: t.mediaType, data: t.base64 }
    })),
    { type: "text", text: e.userPrompt }
  ] : e.userPrompt, o = {
    model: e.model,
    system: e.systemPrompt,
    messages: [{ role: "user", content: a }],
    max_tokens: e.maxTokens ?? 4096,
    temperature: e.temperature ?? 0.3
  };
  try {
    const t = await fetch(s, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": e.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true"
      },
      body: JSON.stringify(o)
    });
    if (!t.ok) {
      const r = await t.text().catch(() => "");
      return { success: !1, content: "", error: c("Anthropic", t.status, r) };
    }
    const n = await t.json();
    return {
      success: !0,
      content: n.content?.[0]?.text || "",
      usage: n.usage ? {
        promptTokens: n.usage.input_tokens,
        completionTokens: n.usage.output_tokens
      } : void 0
    };
  } catch (t) {
    return { success: !1, content: "", error: i("Anthropic", t) };
  }
}
function c(e, s, a) {
  let o = "";
  try {
    const t = JSON.parse(a);
    o = t.error?.message || t.error?.status || t.message || "";
  } catch {
    o = a.slice(0, 200);
  }
  switch (s) {
    case 401:
      return `Invalid API key for ${e}. Check your key in AI Settings.`;
    case 403:
      return `Access denied by ${e}. ${o || "Check API key permissions."}`;
    case 429:
      return `Rate limited by ${e}. Please wait a moment and try again.`;
    case 500:
    case 502:
    case 503:
      return `${e} server error (${s}). Please try again later.`;
    default:
      return `${e} error ${s}: ${o || "Unknown error"}`;
  }
}
function i(e, s) {
  return s.name === "TypeError" && s.message?.includes("fetch") ? `Network error: unable to reach ${e} API. Check your internet connection.` : s.message?.includes("CORS") || s.message?.includes("cors") ? `CORS error calling ${e}. This provider may not support direct browser calls.` : `Network error calling ${e}: ${s.message || "Unknown error"}`;
}
export {
  g as c
};
