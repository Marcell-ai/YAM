export interface PasswordCredential {
  salt: string
  verifier: string
}

const ITERATIONS = 120_000
const encoder = new TextEncoder()

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

function fromHex(value: string) {
  if (!/^(?:[0-9a-f]{2})+$/i.test(value))
    throw new Error("Invalid password credential.")
  return Uint8Array.from(value.match(/.{2}/g)!, (byte) =>
    Number.parseInt(byte, 16),
  )
}

async function deriveVerifier(password: string, salt: Uint8Array) {
  if (!globalThis.crypto?.subtle)
    throw new Error("Web Crypto is unavailable in this browser.")
  const saltBuffer = new ArrayBuffer(salt.byteLength)
  new Uint8Array(saltBuffer).set(salt)
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBuffer, iterations: ITERATIONS, hash: "SHA-256" },
    key,
    256,
  )
  return new Uint8Array(bits)
}

export async function createPasswordCredential(
  password: string,
): Promise<PasswordCredential> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const verifier = await deriveVerifier(password, salt)
  return { salt: toHex(salt), verifier: toHex(verifier) }
}

export async function verifyPasswordCredential(
  password: string,
  credential: PasswordCredential,
) {
  const salt = fromHex(credential.salt)
  const expected = fromHex(credential.verifier)
  const actual = await deriveVerifier(password, salt)
  if (actual.length !== expected.length) return false
  let difference = 0
  for (let i = 0; i < actual.length; i++) difference |= actual[i] ^ expected[i]
  return difference === 0
}
