import {Webhook} from 'svix';
import prisma from '../../lib/prisma.js';

export default async function clerkWebhook(req, res) {
  try {
    const payload = req.rawBody;
    const headers = req.headers;

    const svix_id = headers["svix-id"];
    const svix_timestamp = headers["svix-timestamp"];
    const svix_signature = headers["svix-signature"];

    if (!svix_id || !svix_timestamp || !svix_signature) {
      return res.status(400).json({ error: "Missing svix headers" });
    }

    const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
    let evt;
    try {
      evt = wh.verify(JSON.stringify(payload), {
        "svix-id": svix_id,
        "svix-timestamp": svix_timestamp,
        "svix-signature": svix_signature,
      });
    } catch (err) {
      console.error("Webhook verification failed:", err);
      return res.status(400).json({ error: "Webhook verification failed" });
    }

    const { id, email_addresses } = evt.data;
    const email = email_addresses?.[0]?.email_address;

    if (evt.type === "user.created") {
      const user = await prisma.user.create({
        data: {
          clerkUserId: id,
          email,
          role: "FACULTY", // default role
        },
      });

      await prisma.userSecurity.create({
        data: { userId: user.id },
      });
    }

    if (evt.type === "user.deleted") {
      await prisma.user.delete({
        where: { clerkUserId: id },
      });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}