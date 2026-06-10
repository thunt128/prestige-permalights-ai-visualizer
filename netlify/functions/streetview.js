// Netlify serverless function: Google Street View Static API proxy.
//
// The Google API key lives ONLY here, read from the GOOGLE_API_KEY
// environment variable configured in the Netlify dashboard. It is never
// sent to the browser.
//
// GET /.netlify/functions/streetview?address=...&size=640x640&heading=...&pitch=...&fov=...
//   -> returns the house photo as a JPEG (base64 encoded by Netlify)
//   -> returns JSON { error } if no imagery is available for that address

exports.handler = async (event) => {
  const KEY = process.env.GOOGLE_API_KEY;
  if (!KEY) {
    return json(500, { error: "GOOGLE_API_KEY is not configured on the server." });
  }

  const p = event.queryStringParameters || {};
  const address = (p.address || "").trim();
  if (!address) {
    return json(400, { error: "Missing 'address' parameter." });
  }

  const size = p.size || "640x640";
  const heading = p.heading || "";
  const pitch = p.pitch || "0";
  const fov = p.fov || "80";

  const common =
    `location=${encodeURIComponent(address)}` +
    (heading !== "" ? `&heading=${encodeURIComponent(heading)}` : "") +
    `&pitch=${encodeURIComponent(pitch)}` +
    `&fov=${encodeURIComponent(fov)}`;

  try {
    // 1) Check metadata first so we can return a clean error (and avoid
    //    serving Google's grey "no imagery" placeholder image).
    const metaUrl =
      `https://maps.googleapis.com/maps/api/streetview/metadata?${common}&key=${KEY}`;
    const metaRes = await fetch(metaUrl);
    const meta = await metaRes.json();

    if (!meta || meta.status !== "OK") {
      return json(404, {
        error: "No Street View imagery found for that address.",
        status: meta ? meta.status : "UNKNOWN",
      });
    }

    // 2) Fetch the actual image.
    const imgUrl =
      `https://maps.googleapis.com/maps/api/streetview?size=${encodeURIComponent(size)}&${common}&key=${KEY}`;
    const imgRes = await fetch(imgUrl);
    if (!imgRes.ok) {
      return json(502, { error: `Street View request failed (${imgRes.status}).` });
    }

    const buf = Buffer.from(await imgRes.arrayBuffer());
    const contentType = imgRes.headers.get("content-type") || "image/jpeg";

    return {
      statusCode: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
        "Access-Control-Allow-Origin": "*",
      },
      body: buf.toString("base64"),
      isBase64Encoded: true,
    };
  } catch (err) {
    return json(500, { error: "Server error fetching Street View: " + err.message });
  }
};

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
