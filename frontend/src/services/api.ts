import type { AskResponse, UploadResponse } from "../types";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const UPLOAD_TIMEOUT_MS = 120_000;
const ASK_TIMEOUT_MS = 120_000;

async function request(
  path: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.text();
      let detail = body;
      try {
        const parsed: unknown = JSON.parse(body);
        if (
          parsed !== null &&
          typeof parsed === "object" &&
          "detail" in parsed &&
          typeof parsed.detail === "string"
        ) {
          detail = parsed.detail;
        }
      } catch {
        // Use the response body as-is when it isn't JSON.
      }
      throw new Error(
        detail
          ? `Request failed (${response.status}): ${detail}`
          : `Request failed (${response.status}).`,
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("The request took too long. Please try again.");
    }
    if (error instanceof TypeError) {
      throw new Error(
        "Could not reach the API. Check that the backend is running and its CORS origin is configured.",
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item: unknown): item is string => typeof item === "string")
  );
}

export function uploadDocument(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return request(
    "/upload",
    {
      method: "POST",
      body: formData,
    },
    UPLOAD_TIMEOUT_MS,
  ).then((value) => {
    if (
      !isRecord(value) ||
      typeof value.message !== "string" ||
      typeof value.chunks !== "number"
    ) {
      throw new Error("The API returned an invalid upload response.");
    }
    return { message: value.message, chunks: value.chunks };
  });
}

export function askQuestion(question: string): Promise<AskResponse> {
  return request(
    "/ask",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    },
    ASK_TIMEOUT_MS,
  ).then((value) => {
    const topChunks = isRecord(value) ? value.top_chunks : undefined;
    if (
      !isRecord(value) ||
      typeof value.question !== "string" ||
      typeof value.answer !== "string" ||
      typeof value.confidence_score !== "number" ||
      typeof value.retries_used !== "number" ||
      !isStringArray(topChunks)
    ) {
      throw new Error("The API returned an invalid answer response.");
    }
    return {
      question: value.question,
      answer: value.answer,
      confidence_score: value.confidence_score,
      retries_used: value.retries_used,
      top_chunks: topChunks,
    };
  });
}
