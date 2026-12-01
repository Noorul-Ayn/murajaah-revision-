/** A link from the build's settings, used only if it is a well-formed https address. */
export function safeHttpsUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Where this copy of the app has moved to (VITE_MOVED_TO), if it has. */
export const MOVED_TO = safeHttpsUrl(import.meta.env.VITE_MOVED_TO as string | undefined)
