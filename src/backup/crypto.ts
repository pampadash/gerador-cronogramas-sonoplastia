const ENVELOPE_TYPE = "sonoplastia-encrypted-backup" as const;
const FORMAT_VERSION = 1 as const;
const PAYLOAD_SCHEMA_VERSION = 1 as const;
const KDF_ITERATIONS = 600_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;
const MAX_PASSWORD_LENGTH = 1_024;
const MAX_PLAINTEXT_BYTES = 16 * 1024 * 1024;
const MAX_ENVELOPE_BYTES = 24 * 1024 * 1024;
const MAX_CIPHERTEXT_BYTES = MAX_PLAINTEXT_BYTES + 16;
const BASE64_PATTERN = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

export interface EncryptedBackupEnvelope {
  type: typeof ENVELOPE_TYPE;
  formatVersion: typeof FORMAT_VERSION;
  payloadSchemaVersion: typeof PAYLOAD_SCHEMA_VERSION;
  kdf: {
    name: "PBKDF2";
    hash: "SHA-256";
    iterations: typeof KDF_ITERATIONS;
    salt: string;
  };
  cipher: {
    name: "AES-GCM";
    keyLength: 256;
    iv: string;
    tagLength: 128;
  };
  ciphertext: string;
}

export type BackupCryptoErrorCode =
  | "UNSUPPORTED_ENVIRONMENT"
  | "INVALID_PASSWORD"
  | "INVALID_PAYLOAD"
  | "PAYLOAD_TOO_LARGE"
  | "ENVELOPE_TOO_LARGE"
  | "INVALID_ENVELOPE"
  | "UNSUPPORTED_VERSION"
  | "DECRYPTION_FAILED";

export class BackupCryptoError extends Error {
  readonly code: BackupCryptoErrorCode;

  constructor(code: BackupCryptoErrorCode, message: string) {
    super(message);
    this.name = "BackupCryptoError";
    this.code = code;
  }
}

function cryptoApi(): Crypto {
  if (!globalThis.crypto?.subtle || !globalThis.crypto.getRandomValues) {
    throw new BackupCryptoError(
      "UNSUPPORTED_ENVIRONMENT",
      "Este navegador não oferece os recursos criptográficos necessários. Abra o site em um contexto seguro (HTTPS).",
    );
  }

  return globalThis.crypto;
}

/**
 * Copia os bytes para um ArrayBuffer próprio, compatível com BufferSource.
 * Os valores binários são preservados sem conversões de conteúdo.
 */
function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

function validatePassword(password: string): void {
  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    throw new BackupCryptoError(
      "INVALID_PASSWORD",
      "Use uma senha com pelo menos 12 caracteres e no máximo 1.024 caracteres.",
    );
  }
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;

  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(
      ...bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)),
    );
  }

  return btoa(binary);
}

function fromBase64(
  value: unknown,
  expectedLength?: number,
  maxBytes = MAX_CIPHERTEXT_BYTES,
): Uint8Array {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > Math.ceil((maxBytes + 2) / 3) * 4 ||
    !BASE64_PATTERN.test(value)
  ) {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  let binary: string;

  try {
    binary = atob(value);
  } catch {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  const bytes = Uint8Array.from(
    binary,
    (character) => character.charCodeAt(0),
  );

  if (
    toBase64(bytes) !== value ||
    bytes.byteLength > maxBytes ||
    (expectedLength !== undefined && bytes.byteLength !== expectedLength)
  ) {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  return bytes;
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
  usages: KeyUsage[],
): Promise<CryptoKey> {
  const api = cryptoApi();
  const passwordBytes = new TextEncoder().encode(password);

  const material = await api.subtle.importKey(
    "raw",
    toArrayBuffer(passwordBytes),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return api.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: toArrayBuffer(salt),
      iterations: KDF_ITERATIONS,
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    usages,
  );
}

function hasExactKeys(value: object, expected: string[]): boolean {
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();

  return actual.length === wanted.length &&
    actual.every((key, index) => key === wanted[index]);
}

function validateEnvelope(value: unknown): EncryptedBackupEnvelope {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  if (
    !hasExactKeys(value, [
      "type",
      "formatVersion",
      "payloadSchemaVersion",
      "kdf",
      "cipher",
      "ciphertext",
    ])
  ) {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  const envelope = value as Partial<EncryptedBackupEnvelope>;

  if (
    envelope.type !== ENVELOPE_TYPE ||
    !Number.isInteger(envelope.formatVersion)
  ) {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  if (
    envelope.formatVersion !== FORMAT_VERSION ||
    envelope.payloadSchemaVersion !== PAYLOAD_SCHEMA_VERSION
  ) {
    throw new BackupCryptoError(
      "UNSUPPORTED_VERSION",
      "Esta versão do backup não é compatível com esta versão do aplicativo.",
    );
  }

  const kdf = envelope.kdf;
  const cipher = envelope.cipher;

  if (
    !kdf ||
    typeof kdf !== "object" ||
    !hasExactKeys(kdf, ["name", "hash", "iterations", "salt"]) ||
    kdf.name !== "PBKDF2" ||
    kdf.hash !== "SHA-256" ||
    kdf.iterations !== KDF_ITERATIONS ||
    !cipher ||
    typeof cipher !== "object" ||
    !hasExactKeys(cipher, ["name", "keyLength", "iv", "tagLength"]) ||
    cipher.name !== "AES-GCM" ||
    cipher.keyLength !== 256 ||
    cipher.tagLength !== 128
  ) {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  fromBase64(kdf.salt, SALT_BYTES, SALT_BYTES);
  fromBase64(cipher.iv, IV_BYTES, IV_BYTES);
  const ciphertext = fromBase64(
    envelope.ciphertext,
    undefined,
    MAX_CIPHERTEXT_BYTES,
  );

  if (ciphertext.byteLength < 16) {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  return envelope as EncryptedBackupEnvelope;
}

/** Encrypts the complete JSON payload. Passwords and derived keys are never persisted. */
export async function encryptBackup(
  payload: unknown,
  password: string,
): Promise<EncryptedBackupEnvelope> {
  validatePassword(password);

  const api = cryptoApi();
  let serialized: string | undefined;

  try {
    serialized = JSON.stringify(payload);
  } catch {
    throw new BackupCryptoError(
      "INVALID_PAYLOAD",
      "Os dados não podem ser preparados para o backup.",
    );
  }

  if (typeof serialized !== "string") {
    throw new BackupCryptoError(
      "INVALID_PAYLOAD",
      "Os dados não podem ser preparados para o backup.",
    );
  }

  const plaintext = new TextEncoder().encode(serialized);

  if (plaintext.byteLength > MAX_PLAINTEXT_BYTES) {
    throw new BackupCryptoError(
      "PAYLOAD_TOO_LARGE",
      "O backup excede o limite de 16 MiB.",
    );
  }

  const salt = api.getRandomValues(new Uint8Array(SALT_BYTES));
  const iv = api.getRandomValues(new Uint8Array(IV_BYTES));
  const key = await deriveKey(password, salt, ["encrypt"]);

  const encrypted = await api.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: toArrayBuffer(iv),
      tagLength: 128,
    },
    key,
    toArrayBuffer(plaintext),
  );

  return {
    type: ENVELOPE_TYPE,
    formatVersion: FORMAT_VERSION,
    payloadSchemaVersion: PAYLOAD_SCHEMA_VERSION,
    kdf: {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: KDF_ITERATIONS,
      salt: toBase64(salt),
    },
    cipher: {
      name: "AES-GCM",
      keyLength: 256,
      iv: toBase64(iv),
      tagLength: 128,
    },
    ciphertext: toBase64(new Uint8Array(encrypted)),
  };
}

/** Decrypts and parses the payload. The caller must validate its application schema before import. */
export async function decryptBackup(
  input: string | unknown,
  password: string,
): Promise<unknown> {
  validatePassword(password);

  const api = cryptoApi();
  let parsed: unknown = input;

  if (typeof input === "string") {
    if (
      input.length > MAX_ENVELOPE_BYTES ||
      new TextEncoder().encode(input).byteLength > MAX_ENVELOPE_BYTES
    ) {
      throw new BackupCryptoError(
        "INVALID_ENVELOPE",
        "O arquivo de backup é inválido ou não é compatível.",
      );
    }

    try {
      parsed = JSON.parse(input) as unknown;
    } catch {
      throw new BackupCryptoError(
        "INVALID_ENVELOPE",
        "O arquivo de backup é inválido ou não é compatível.",
      );
    }
  }

  const envelope = validateEnvelope(parsed);
  const salt = fromBase64(envelope.kdf.salt, SALT_BYTES, SALT_BYTES);
  const iv = fromBase64(envelope.cipher.iv, IV_BYTES, IV_BYTES);
  const ciphertext = fromBase64(
    envelope.ciphertext,
    undefined,
    MAX_CIPHERTEXT_BYTES,
  );

  const key = await deriveKey(password, salt, ["decrypt"]);

  let plaintextBuffer: ArrayBuffer;

  try {
    plaintextBuffer = await api.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: toArrayBuffer(iv),
        tagLength: 128,
      },
      key,
      toArrayBuffer(ciphertext),
    );
  } catch {
    throw new BackupCryptoError(
      "DECRYPTION_FAILED",
      "Não foi possível abrir o backup. Confira a senha e a integridade do arquivo.",
    );
  }

  try {
    const plaintext = new TextDecoder("utf-8", { fatal: true }).decode(
      plaintextBuffer,
    );
    return JSON.parse(plaintext) as unknown;
  } catch {
    throw new BackupCryptoError(
      "DECRYPTION_FAILED",
      "Não foi possível abrir o backup. Confira a senha e a integridade do arquivo.",
    );
  }
}

export function serializeEncryptedBackup(
  envelope: EncryptedBackupEnvelope,
): string {
  validateEnvelope(envelope);

  let serialized: string;

  try {
    serialized = JSON.stringify(envelope, null, 2);
  } catch {
    throw new BackupCryptoError(
      "INVALID_ENVELOPE",
      "O arquivo de backup é inválido ou não é compatível.",
    );
  }

  if (
    typeof serialized !== "string" ||
    serialized.length > MAX_ENVELOPE_BYTES ||
    new TextEncoder().encode(serialized).byteLength > MAX_ENVELOPE_BYTES
  ) {
    throw new BackupCryptoError(
      "ENVELOPE_TOO_LARGE",
      "O arquivo de backup excede o limite de 24 MiB.",
    );
  }

  return serialized;
}

export const encryptedBackupLimits = Object.freeze({
  kdfIterations: KDF_ITERATIONS,
  minimumPasswordLength: 12,
  maximumPasswordLength: MAX_PASSWORD_LENGTH,
  maximumPlaintextBytes: MAX_PLAINTEXT_BYTES,
  maximumEnvelopeBytes: MAX_ENVELOPE_BYTES,
});
