import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from "node:crypto";

const ALGORITHM = "aes-256-gcm";

const getEncryptionKey = (): Buffer => {
  const key = process.env.WEBHOOK_ENCRYPTION_KEY;

  if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error("Invalid webhook encryption key");
  }

  return Buffer.from(key, "hex");
};

export const encryptSecret = (secret: string): string => {
  const key = getEncryptionKey();
  const iv = randomBytes(12);

  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(secret, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    "v1",
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
};

export const decryptSecret = (encryptedSecret: string): string => {
  const [version, ivHex, authTagHex, encryptedHex] =
    encryptedSecret.split(":");

  if (
    version !== "v1" ||
    !ivHex ||
    !authTagHex ||
    !encryptedHex
  ) {
    throw new Error("Invalid encrypted secret format");
  }

  const key = getEncryptionKey();
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const encrypted = Buffer.from(encryptedHex, "hex");

  if (iv.length !== 12 || authTag.length !== 16) {
    throw new Error("Invalid encryption parameters");
  }

  const decipher = createDecipheriv(ALGORITHM, key, iv);

  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
};