import express from 'express';
import prisma from '../../lib/prisma.js';
import {authMiddleware} from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get("/gate", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { clerkUserId: req.clerkUserId },
      include: { userSecurity: true },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "User disabled" });
    }

    // 🔐 Ensure UserSecurity exists
    let security = user.userSecurity;

    if (!security) {
      security = await prisma.userSecurity.create({
        data: { userId: user.id }
      });
    }

    // 📝 Log session
    await prisma.userSession.create({
      data: {
        userId: user.id,
        ipAddress: req.headers["x-forwarded-for"] || req.ip,
      },
    });

    return res.json({
      forcePassword: security.forcePassword,
      forceProfile: security.forceProfile,
    });

  } catch (err) {
    console.error("Security gate error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
