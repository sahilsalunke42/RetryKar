import { db } from "../prisma/db";
import { generateSecret } from "../scripts/generateSecret";
import { encryptSecret } from "../scripts/encryption";

export interface WebHookPayload {
  userId: string;
  url: string;
}

export const createWebhook = async (input: WebHookPayload) => {
  const { url, userId } = input;

  // 1. Basic input validation
  if (!url?.trim()) {
    throw new Error("URL is required");
  }

  if (!userId) {
    throw new Error("User ID is required");
  }

  // 2. URL validation
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error("Invalid URL");
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed");
  }

  // 3. Check duplicate URL for this user
  const existingWebhook = await db.orm.public.Webhook.whereUnique({
    userId,
    url,
  }).first();

  if (existingWebhook) {
    throw new Error("Webhook URL already registered");
  }

  // 4. Generate signing secret
  const secret = generateSecret();

  // 5. Encrypt signing secret
  const encryptedSecret = encryptSecret(secret);

  // 6. Save webhook
  const webhook = await db.orm.public.Webhook.create({
    userId,
    url,
    secret: encryptedSecret,
  });

  // 7. Return plaintext secret only once
  return {
    webhook: {
      id: webhook.id,
      url: webhook.url,
      isActive: webhook.isActive,
      createdAt: webhook.createdAt,
    },
    secret,
  };
};

export const getWebhooks = async (userId: string) => {
  if (!userId?.trim()) {
    throw new Error("User ID is required");
  }

  const user = await db.orm.public.User.whereUnique({ id: userId }).first();

  if (!user) {
    throw new Error("User not found");
  }

  return await db.orm.public.Webhook
    .where({ userId })
    .select("id", "url", "isActive", "createdAt")
    .all();
};
