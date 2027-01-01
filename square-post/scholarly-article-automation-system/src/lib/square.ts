/**
 * Binance Square OpenAPI client.
 *
 * Endpoints, header names and error codes follow the official "square-post"
 * skill in github.com/binance/binance-skills-hub
 * (skills/binance/square-post/SKILL.md + scripts/lib.mjs):
 *
 *   POST {v2}/image/presignedUrl  -> { presignedUrl, fileTicket }
 *   PUT  {presignedUrl}           -> upload raw bytes, Content-Type: image/png
 *   POST {v2}/image/imageStatus   -> { status: 1 ready | 2 failed, imageUrl }
 *   POST {v1}/content/add         -> { id, shareLink }
 *
 * Article mode is contentType 2 with `title`, `bodyTextOnly` and exactly one
 * `cover` image URL. The API key is only ever read server side and is never
 * logged or returned to the browser.
 */

const BASE_URL_V1 = "https://www.binance.com/bapi/composite/v1/public/pgc/openApi";
const BASE_URL_V2 = "https://www.binance.com/bapi/composite/v2/public/pgc/openApi";
const POLL_INTERVAL_MS = 3000;
const MAX_POLL_RETRIES = 8;

const ERROR_HINTS: Record<string, string> = {
  "220003": "API key not found — check SQUARE_API.",
  "220004": "API key expired — create a new key in the Square Creator Center.",
  "220009": "Daily post limit exceeded for OpenAPI.",
  "220014": "Daily upload limit exceeded.",
  "20002": "Sensitive words detected — edit the copy before posting.",
  "20022": "Sensitive words detected — edit the copy before posting.",
  "20013": "Content length is limited by the API.",
  "20020": "Content body must not be empty.",
  "220011": "Content body must not be empty.",
  "30008": "Account or device posting restriction.",
  "2000001": "Account or device posting restriction.",
  "2000002": "Account or device posting restriction.",
};

export class SquareError extends Error {
  code?: string;
  timeout: boolean;

  constructor(message: string, options: { code?: string; timeout?: boolean } = {}) {
    super(message);
    this.name = "SquareError";
    this.code = options.code;
    this.timeout = options.timeout ?? false;
  }
}

export type PublishResult =
  | { ok: true; id: string | null; link: string | null; note?: string }
  | { ok: false; error: string; code?: string; timeout: boolean };

export function squareKey(): string {
  return (process.env.SQUARE_API ?? "").trim();
}

export function squareKeyConfigured(): boolean {
  return squareKey().length > 0;
}

/** DRY_RUN is on unless it is explicitly set to "false". */
export function dryRunEnabled(): boolean {
  return process.env.DRY_RUN !== "false";
}

export function maskKey(key: string): string {
  if (!key) return "not set";
  if (key.length <= 9) return `${key.slice(0, 2)}…`;
  return `${key.slice(0, 5)}…${key.slice(-4)}`;
}

function isTimeout(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" || error.name === "AbortError")
  );
}

async function api<T>(
  endpoint: string,
  apiKey: string,
  body: unknown,
  baseUrl: string,
  timeoutMs: number,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "X-Square-OpenAPI-Key": apiKey,
        "Content-Type": "application/json",
        clienttype: "binanceSkill",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (error) {
    if (isTimeout(error)) {
      throw new SquareError(`Square API timed out on ${endpoint}.`, { timeout: true });
    }
    throw new SquareError(
      `Could not reach Square API on ${endpoint}: ${
        error instanceof Error ? error.message : "unknown network error"
      }`,
    );
  }

  const raw = await res.text();

  if (endpoint === "/content/add" && res.status === 504) {
    return { id: null, shareLink: null, publishStatus: "success_without_post_id" } as T;
  }

  let json: { code?: string; message?: string; data?: T };
  try {
    json = JSON.parse(raw) as { code?: string; message?: string; data?: T };
  } catch {
    throw new SquareError(
      `Square API returned a non-JSON response on ${endpoint} (HTTP ${res.status}).`,
      { code: String(res.status) },
    );
  }

  if (json.code !== "000000") {
    const code = json.code ?? "unknown";
    const hint = ERROR_HINTS[code];
    throw new SquareError(
      `Square API error [${code}]: ${json.message ?? "no message"}${hint ? ` — ${hint}` : ""}`,
      { code },
    );
  }
  return json.data as T;
}

async function uploadImage(
  apiKey: string,
  image: { buffer: Buffer; name: string; mime: string },
): Promise<string> {
  const presigned = await api<{ presignedUrl: string; fileTicket: string }>(
    "/image/presignedUrl",
    apiKey,
    { imageName: image.name },
    BASE_URL_V2,
    15000,
  );

  let upload: Response;
  try {
    upload = await fetch(presigned.presignedUrl, {
      method: "PUT",
      headers: { "Content-Type": image.mime },
      body: new Uint8Array(image.buffer),
      signal: AbortSignal.timeout(20000),
    });
  } catch (error) {
    if (isTimeout(error)) {
      throw new SquareError("Image upload timed out.", { timeout: true });
    }
    throw new SquareError(
      `Image upload failed: ${error instanceof Error ? error.message : "network error"}`,
    );
  }
  if (!upload.ok) {
    throw new SquareError(`Image upload failed with HTTP ${upload.status}.`);
  }

  for (let i = 0; i < MAX_POLL_RETRIES; i += 1) {
    const status = await api<{ status: number; imageUrl?: string; failedReason?: string }>(
      "/image/imageStatus",
      apiKey,
      { fileTicket: presigned.fileTicket },
      BASE_URL_V2,
      15000,
    );
    if (status.status === 1 && status.imageUrl) return status.imageUrl;
    if (status.status === 2) {
      throw new SquareError(`Image processing failed: ${status.failedReason ?? "unknown reason"}`);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  throw new SquareError("Image processing timed out while polling.", { timeout: true });
}

export async function publishArticle(input: {
  title: string;
  text: string;
  cover: { buffer: Buffer; name: string; mime: string };
}): Promise<PublishResult> {
  const key = squareKey();
  if (!key) {
    return { ok: false, error: "SQUARE_API is not set.", timeout: false };
  }

  try {
    const coverUrl = await uploadImage(key, input.cover);
    const result = await api<{ id?: string | number; shareLink?: string; publishStatus?: string }>(
      "/content/add",
      key,
      {
        contentType: 2,
        title: input.title,
        bodyTextOnly: input.text,
        cover: coverUrl,
      },
      BASE_URL_V1,
      20000,
    );
    const id = result?.id != null ? String(result.id) : null;
    return {
      ok: true,
      id,
      link: result?.shareLink ?? null,
      note: id ? undefined : "Square accepted the post but returned no id (504 after submit).",
    };
  } catch (error) {
    if (error instanceof SquareError) {
      return { ok: false, error: error.message, code: error.code, timeout: error.timeout };
    }
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unknown Square API failure.",
      timeout: false,
    };
  }
}
