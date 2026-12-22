/**
 * One field of a JSON request body sent by the mobile app, as `{ value }`:
 * undefined when the body has no such field, and null when the body isn't
 * JSON at all (the route answers 400).
 */
export async function bodyField(
  request: Request,
  name: string,
): Promise<{ value: unknown } | null> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return null;
  }

  return {
    value:
      body && typeof body === "object" && name in body
        ? (body as Record<string, unknown>)[name]
        : undefined,
  };
}
