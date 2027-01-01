import {
  generateVAPIDKeys,
  sendNotification,
  setVapidDetails,
} from "web-push";
import { prisma } from "@/lib/prisma";
import { decryptIssuedPassword, encryptIssuedPassword } from "@/lib/security";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

const globalForPush = globalThis as unknown as {
  codiumVapidConfig?: VapidConfig;
};

export async function getVapidConfig(): Promise<VapidConfig> {
  const envPublic = process.env.VAPID_PUBLIC_KEY?.trim();
  const envPrivate = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:hello@codium.school";

  if (envPublic && envPrivate) {
    return { publicKey: envPublic, privateKey: envPrivate, subject };
  }

  if (globalForPush.codiumVapidConfig) {
    return globalForPush.codiumVapidConfig;
  }

  const [pubSetting, privSetting] = await Promise.all([
    prisma.systemSetting.findUnique({ where: { key: "vapid_public_key" } }),
    prisma.systemSetting.findUnique({ where: { key: "vapid_private_key_enc" } }),
  ]);

  const existingPrivate = decryptIssuedPassword(privSetting?.value);
  if (pubSetting?.value && existingPrivate) {
    const cfg = {
      publicKey: pubSetting.value,
      privateKey: existingPrivate,
      subject,
    };
    globalForPush.codiumVapidConfig = cfg;
    return cfg;
  }

  const generated = generateVAPIDKeys();
  const encryptedPriv = encryptIssuedPassword(generated.privateKey);

  await Promise.all([
    prisma.systemSetting.upsert({
      where: { key: "vapid_public_key" },
      update: { value: generated.publicKey },
      create: { key: "vapid_public_key", value: generated.publicKey },
    }),
    prisma.systemSetting.upsert({
      where: { key: "vapid_private_key_enc" },
      update: { value: encryptedPriv },
      create: { key: "vapid_private_key_enc", value: encryptedPriv },
    }),
  ]);

  const cfg = {
    publicKey: generated.publicKey,
    privateKey: generated.privateKey,
    subject,
  };
  globalForPush.codiumVapidConfig = cfg;
  return cfg;
}

export async function sendPushToUsers(
  userIds: string[],
  payload: PushPayload
): Promise<{ sent: number; total: number }> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  if (uniqueIds.length === 0) {
    return { sent: 0, total: 0 };
  }

  try {
    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId: { in: uniqueIds } },
    });
    if (subscriptions.length === 0) {
      return { sent: 0, total: 0 };
    }

    const vapid = await getVapidConfig();
    setVapidDetails(vapid.subject, vapid.publicKey, vapid.privateKey);

    const bodyJson = JSON.stringify({
      title: payload.title,
      body: payload.body,
      url: payload.url || "/app",
      tag: payload.tag || "codium-notification",
    });

    const staleIds: string[] = [];
    let sent = 0;

    await Promise.allSettled(
      subscriptions.map(async (sub) => {
        try {
          await sendNotification(
            {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth,
              },
            },
            bodyJson,
            { TTL: 60 * 60 * 12 }
          );
          sent += 1;
        } catch (err: unknown) {
          const statusCode =
            typeof err === "object" && err !== null && "statusCode" in err
              ? Number((err as { statusCode?: number }).statusCode)
              : 0;
          if (statusCode === 404 || statusCode === 410) {
            staleIds.push(sub.id);
          }
        }
      })
    );

    if (staleIds.length > 0) {
      await prisma.pushSubscription.deleteMany({
        where: { id: { in: staleIds } },
      });
    }

    return { sent, total: subscriptions.length };
  } catch (err) {
    console.error("sendPushToUsers error:", err);
    return { sent: 0, total: 0 };
  }
}
