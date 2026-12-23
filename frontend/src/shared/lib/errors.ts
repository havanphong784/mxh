import { ApiError } from "../api/client";

/** Return a safe, user-facing Vietnamese error message for UI display. */
export function formatErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof TypeError) return "Không kết nối được. Kiểm tra mạng rồi thử lại.";
  if (
    error instanceof ApiError &&
    error.status < 500 &&
    error.message &&
    error.message.length < 280
  )
    return error.message;
  const message = error instanceof Error ? error.message : "";
  return /[À-ỹ]/u.test(message) && message.length < 280 ? message : fallback;
}
