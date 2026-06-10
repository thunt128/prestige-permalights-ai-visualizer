// Netlify serverless function: Google Gemini image generation proxy.
//
// Takes a house photo + a description of where lights should go and asks
// Gemini's image model ("Nano Banana") to repaint the photo with realistic
// permanent roofline lighting. The GOOGLE_API_KEY is read from the server
// environment and never exposed to the browser.
//
// POST /.netlify/functions/generate
//   body: { "image": "<base64 jpeg/png, no data: prefix>", "mimeType": "image/jpeg",
//           "areas": "roofline, eaves, windows", "notes": "warm white, even spacing" }
//   -> { "image": "<base64 png>", "mimeType": "image/png" }   on success
//   -> { "error": "..." }                                     on failure
//
// The client falls back to its built-in canvas overlay editor whenever this
// returns an error (for example if the key lacks Generative Language access).

const MODELS = [
  "gemini-2.5-flash-image",
  "gemini-2.5-flash-image-preview",
  "gemini-2.0-flash-preview-image-generation",
];

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Use POST." });
  }

  const KEY = process.env.GOOGLE_API_KEY;
  if (!KEY) {
    return json(500, { error: "GOOGLE_API_KEY is not configured on the server." });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (e) {
    return json(400, { error: "Invalid JSON body." });
  }

  const imageB64 = body.image;
  const mimeType = body.mimeType || "image/jpeg";
  if (!imageB64) {
    return json(400, { error: "Missing 'image' (base64) in request body." });
  }

  const areas = (body.areas || "roofline and eaves").toString();
  const notes = (body.notes || "").toString();

  const prompt =
    "You are editing a real photograph of a house to show a preview of " +
    "professionally installed PERMANENT exterior architectural lighting. " +
    "Add small, evenly spaced, downward-facing permanent LED light points " +
    "following these areas of the home: " + areas + ". " +
    (notes ? ("Style preferences: " + notes + ". ") : "") +
    "The lights should be warm-white by default, crisp and realistic, evenly " +
    "spaced along the eaves and rooflines like a high-end permanent lighting " +
    "system, with a subtle warm glow. Render it as a believable nighttime/dusk " +
    "scene so the lights are clearly visible. Keep the house, landscaping, and " +
    "perspective exactly the same as the original photo. Do not add text, " +
    "watermarks, people, or holiday decorations. Output only the edited image.";

  let lastErr = "No model responded.";

  for (const model of MODELS) {
    try {
      const url =
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${KEY}`;
      const payload = {
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: imageB64 } },
            ],
          },
        ],
        generationConfig: { responseModalities: ["IMAGE"] },
      };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        lastErr =
          (data && data.error && data.error.message) ||
          `Model ${model} returned ${res.status}.`;
        // Try the next model name (some keys only have certain models).
        continue;
      }

      const out = extractImage(data);
      if (out) {
        return json(200, { image: out.data, mimeType: out.mimeType, model });
      }

      lastErr = "Model " + model + " did not return an image.";
    } catch (err) {
      lastErr = "Request to " + model + " failed: " + err.message;
    }
  }

  return json(502, { error: lastErr });
};

function extractImage(data) {
  const cands = (data && data.candidates) || [];
  for (const c of cands) {
    const parts = (c.content && c.content.parts) || [];
    for (const part of parts) {
      const inline = part.inline_data || part.inlineData;
      if (inline && inline.data) {
        return {
          data: inline.data,
          mimeType: inline.mime_type || inline.mimeType || "image/png",
        };
      }
    }
  }
  return null;
}

function json(statusCode, obj) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
    body: JSON.stringify(obj),
  };
}
