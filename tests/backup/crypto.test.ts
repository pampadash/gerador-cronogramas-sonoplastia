import assert from "node:assert/strict";
import { test } from "node:test";
import { decryptBackup, encryptBackup, serializeEncryptedBackup, BackupCryptoError } from "../../src/backup/crypto.ts";

const password = "senha-de-teste-segura-2026";
const fixture = {
  schedules: [{ id: "schedule-1", title: "Culto sábado", text: "Hino: ação — fé\nhttps://example.test" }],
  metadata: { schemaVersion: 1 },
};

test("encrypts the full payload and restores it with the correct password", async () => {
  const envelope = await encryptBackup(fixture, password);
  const serialized = serializeEncryptedBackup(envelope);
  assert.equal(envelope.type, "sonoplastia-encrypted-backup");
  assert.equal(envelope.kdf.iterations, 600_000);
  assert.equal(envelope.cipher.keyLength, 256);
  assert.equal(serialized.includes("Culto sábado"), false);
  assert.equal(serialized.includes("example.test"), false);
  assert.deepEqual(await decryptBackup(serialized, password), fixture);
});

test("rejects an incorrect password without returning plaintext", async () => {
  const envelope = await encryptBackup(fixture, password);
  await assert.rejects(() => decryptBackup(envelope, "outra-senha-incorreta"), (error: unknown) => {
    assert.ok(error instanceof BackupCryptoError);
    assert.equal(error.code, "DECRYPTION_FAILED");
    assert.equal(error.message.includes("senha-de-teste"), false);
    return true;
  });
});

test("rejects ciphertext tampering", async () => {
  const envelope = await encryptBackup(fixture, password);
  const ciphertext = envelope.ciphertext;
  const first = ciphertext[0] === "A" ? "B" : "A";
  const altered = { ...envelope, ciphertext: first + ciphertext.slice(1) };
  await assert.rejects(() => decryptBackup(altered, password), { code: "DECRYPTION_FAILED" });
});

test("rejects malformed and unsupported envelopes before key derivation", async () => {
  await assert.rejects(() => decryptBackup("{not json", password), { code: "INVALID_ENVELOPE" });
  await assert.rejects(() => decryptBackup({ type: "wrong" }, password), { code: "INVALID_ENVELOPE" });
  const envelope = await encryptBackup(fixture, password);
  await assert.rejects(() => decryptBackup({ ...envelope, schedules: fixture.schedules }, password), { code: "INVALID_ENVELOPE" });
  await assert.rejects(() => decryptBackup({ ...envelope, kdf: { ...envelope.kdf, privateData: "not allowed" } }, password), { code: "INVALID_ENVELOPE" });
  await assert.rejects(() => decryptBackup({ ...envelope, formatVersion: 999 }, password), { code: "UNSUPPORTED_VERSION" });
  await assert.rejects(() => decryptBackup({ ...envelope, kdf: { ...envelope.kdf, iterations: 9_999_999_999 } }, password), { code: "INVALID_ENVELOPE" });
});

test("rejects short passwords and oversized plaintext", async () => {
  await assert.rejects(() => encryptBackup(fixture, "curta"), { code: "INVALID_PASSWORD" });
  await assert.rejects(() => encryptBackup({ text: "x".repeat(16 * 1024 * 1024) }, password), { code: "PAYLOAD_TOO_LARGE" });
});

test("rejects altered salt, IV, and truncated ciphertext", async () => {
  const envelope = await encryptBackup(fixture, password);
  const alterFirst = (value: string) => (value[0] === "A" ? "B" : "A") + value.slice(1);
  await assert.rejects(() => decryptBackup({ ...envelope, kdf: { ...envelope.kdf, salt: alterFirst(envelope.kdf.salt) } }, password), { code: "DECRYPTION_FAILED" });
  await assert.rejects(() => decryptBackup({ ...envelope, cipher: { ...envelope.cipher, iv: alterFirst(envelope.cipher.iv) } }, password), { code: "DECRYPTION_FAILED" });
  await assert.rejects(() => decryptBackup({ ...envelope, ciphertext: envelope.ciphertext.slice(0, -4) }, password), { code: "DECRYPTION_FAILED" });
});

test("rejects invalid base64 and malformed cryptographic field lengths", async () => {
  const envelope = await encryptBackup(fixture, password);
  await assert.rejects(() => decryptBackup({ ...envelope, ciphertext: "***not-base64***" }, password), { code: "INVALID_ENVELOPE" });
  await assert.rejects(() => decryptBackup({ ...envelope, cipher: { ...envelope.cipher, iv: "AA==" } }, password), { code: "INVALID_ENVELOPE" });
  await assert.rejects(() => decryptBackup({ ...envelope, kdf: { ...envelope.kdf, salt: "AA==" } }, password), { code: "INVALID_ENVELOPE" });
});


test("rejects payloads that cannot be represented as JSON", async () => {
  await assert.rejects(
    () => encryptBackup(undefined, password),
    { code: "INVALID_PAYLOAD" },
  );

  await assert.rejects(
    () => encryptBackup(123n, password),
    { code: "INVALID_PAYLOAD" },
  );

  const circular: { self?: unknown } = {};
  circular.self = circular;

  await assert.rejects(
    () => encryptBackup(circular, password),
    { code: "INVALID_PAYLOAD" },
  );
});

test("rejects empty, too-short, and over-limit passwords", async () => {
  await assert.rejects(
    () => encryptBackup(fixture, ""),
    { code: "INVALID_PASSWORD" },
  );

  await assert.rejects(
    () => encryptBackup(fixture, "12345678901"),
    { code: "INVALID_PASSWORD" },
  );

  await assert.rejects(
    () => encryptBackup(fixture, "a".repeat(1025)),
    { code: "INVALID_PASSWORD" },
  );
});

test("accepts a password at the minimum length", async () => {
  const boundaryPassword = "a".repeat(12);
  const envelope = await encryptBackup(fixture, boundaryPassword);

  assert.deepEqual(
    await decryptBackup(envelope, boundaryPassword),
    fixture,
  );
});

test("rejects unsupported payload schema versions", async () => {
  const envelope = await encryptBackup(fixture, password);

  await assert.rejects(
    () => decryptBackup(
      { ...envelope, payloadSchemaVersion: 999 },
      password,
    ),
    { code: "UNSUPPORTED_VERSION" },
  );
});

test("rejects serialized envelopes that exceed the input limit", async () => {
  const oversizedInput = " ".repeat(24 * 1024 * 1024 + 1);

  await assert.rejects(
    () => decryptBackup(oversizedInput, password),
    { code: "INVALID_ENVELOPE" },
  );
});

test("validates envelopes before serializing them", async () => {
  const envelope = await encryptBackup(fixture, password);

  assert.throws(
    () => serializeEncryptedBackup({
      ...envelope,
      unexpectedField: true,
    } as never),
    { code: "INVALID_ENVELOPE" },
  );

  assert.throws(
    () => serializeEncryptedBackup({
      ...envelope,
      formatVersion: 999,
    } as never),
    { code: "UNSUPPORTED_VERSION" },
  );
});

test("rejects non-canonical base64 and ciphertext shorter than the GCM tag", async () => {
  const envelope = await encryptBackup(fixture, password);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

  const salt = envelope.kdf.salt;
  assert.ok(salt.endsWith("=="));

  const finalDataIndex = alphabet.indexOf(salt[salt.length - 3]);
  const nonCanonicalIndex = (finalDataIndex & 48) | ((finalDataIndex & 15) === 0 ? 1 : 0);
  const nonCanonicalSalt =
    salt.slice(0, -3) + alphabet[nonCanonicalIndex] + "==";

  await assert.rejects(
    () => decryptBackup({
      ...envelope,
      kdf: { ...envelope.kdf, salt: nonCanonicalSalt },
    }, password),
    { code: "INVALID_ENVELOPE" },
  );

  await assert.rejects(
    () => decryptBackup({ ...envelope, ciphertext: "AA==" }, password),
    { code: "INVALID_ENVELOPE" },
  );
});
