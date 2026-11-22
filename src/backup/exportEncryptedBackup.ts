import { BackupCryptoError, encryptBackup, serializeEncryptedBackup, encryptedBackupLimits } from './crypto.ts'
import { createBackupDocument } from './exportBackup.ts'

export interface EncryptedBackupDownload {
  filename: string
  contents: string
}

/** 05.07: apenas exporta. Nunca persiste senha, chave ou plaintext do backup. */
export async function createEncryptedBackupDownload(password: string): Promise<EncryptedBackupDownload> {
  // Falhar antes de ler dados locais se a senha for inválida.
  if (typeof password !== 'string' ||
      password.length < encryptedBackupLimits.minimumPasswordLength ||
      password.length > encryptedBackupLimits.maximumPasswordLength) {
    throw new BackupCryptoError('INVALID_PASSWORD', 'Use senha entre 12 e 1.024 caracteres.')
  }
  const backup = await createBackupDocument()
  const envelope = await encryptBackup(backup, password)
  const serialized = serializeEncryptedBackup(envelope)
  return {
    filename: `cronossom-backup-protegido-${backup.exportedAt.replace(/[:.]/g, '-')}.json`,
    contents: serialized + '\n',
  }
}