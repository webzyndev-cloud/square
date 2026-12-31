// Binance Square OpenAPI client (serverless-friendly port of
// square-post/scripts/lib.mjs). Works with in-memory image buffers instead
// of files on disk, since Vercel functions have no persistent filesystem.

const BASE_URL_V1 = "https://www.binance.com/bapi/composite/v1/public/pgc/openApi";
const BASE_URL_V2 = "https://www.binance.com/bapi/composite/v2/public/pgc/openApi";

// Keep polling fast so the whole upload + publish flow fits comfortably
// inside the 10s Hobby function limit. Covers are small JPEGs (~100 KB).
const POLL_INTERVAL_MS = 1000;
const MAX_POLL_RETRIES = 8;

async function api(endpoint, apiKey, body, baseUrl = BASE_URL_V2) {
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method: "POST",
    headers: {
      "X-Square-OpenAPI-Key": apiKey,
      "Content-Type": "application/json",
      clienttype: "binanceSkill",
    },
    body: JSON.stringify(body),
  });
  const raw = await res.text();

  // /content/add can return 504 after the post was actually submitted.
  if (endpoint === "/content/add" && res.status === 504) {
    return { id: null, shareLink: null, publishStatus: "success_without_post_id" };
  }

  let json;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error(`API returned non-JSON response: ${res.status} ${res.statusText}`);
  }
  if (json.code !== "000000") {
    throw new Error(`API error [${json.code}]: ${json.message}`);
  }
  return json.data;
}

export async function uploadImageBuffer(apiKey, buffer, imageName, contentType) {
  const { presignedUrl, fileTicket } = await api("/image/presignedUrl", apiKey, { imageName });

  const putRes = await fetch(presignedUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: buffer,
  });
  if (!putRes.ok) {
    throw new Error(`S3 upload failed: ${putRes.status} ${putRes.statusText}`);
  }

  for (let i = 0; i < MAX_POLL_RETRIES; i++) {
    const data = await api("/image/imageStatus", apiKey, { fileTicket });
    if (data.status === 1) return data.imageUrl;
    if (data.status === 2) throw new Error(`Image processing failed: ${data.failedReason}`);
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  throw new Error(`Image processing timed out after ${MAX_POLL_RETRIES} retries`);
}

export async function publishArticle(apiKey, { title, body, coverUrl }) {
  return await api(
    "/content/add",
    apiKey,
    { contentType: 2, bodyTextOnly: body, title, cover: coverUrl },
    BASE_URL_V1,
  );
}

// Upload the cover, then publish the article. Returns the publish result.
export async function postArticle(apiKey, article, coverBuffer, coverContentType) {
  const coverUrl = await uploadImageBuffer(
    apiKey,
    coverBuffer,
    `${article.cover}.jpg`,
    coverContentType,
  );
  const result = await publishArticle(apiKey, {
    title: article.title,
    body: article.body,
    coverUrl,
  });
  return { coverUrl, result };
}
