import { analyzeBackupJson, type BackupAnalysis } from './analyzeBackup.ts'
import { BackupCryptoError, decryptBackup, encryptedBackupLimits } from './crypto.ts'
import { MAX_BACKUP_JSON_BYTES } from './importBackup.ts'

/** 05.08: descriptografa e prepara a mesma prévia usada pelo importador JSON atômico. */
export async function analyzeEncryptedBackupText(
  envelopeText: string,
  password: string,
): Promise<{ json: string; analysis: BackupAnalysis }> {
  if (typeof envelopeText !== 'string' || envelopeText.trim().length === 0) {
    throw new BackupCryptoError('INVALID_ENVELOPE', 'Selecione um arquivo de backup criptografado válido.')
  }
  if (new TextEncoder().encode(envelopeText).byteLength > encryptedBackupLimits.maximumEnvelopeBytes) {
    throw new BackupCryptoError('ENVELOPE_TOO_LARGE', 'O envelope criptografado excede 24 MiB.')
  }

  // Primeiro autentica AES-GCM; nenhum dado local é escrito nesta fase.
  const decrypted: unknown = await decryptBackup(envelopeText, password)
  const json = JSON.stringify(decrypted)
  if (typeof json !== 'string' || new TextEncoder().encode(json).byteLength > MAX_BACKUP_JSON_BYTES) {
    throw new BackupCryptoError('PAYLOAD_TOO_LARGE', 'O conteúdo recuperado excede 16 MiB.')
  }
  const analysis = await analyzeBackupJson(json)
  return { json, analysis }
}
