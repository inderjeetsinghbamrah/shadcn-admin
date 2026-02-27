import express from 'express';
import prisma from '../../lib/prisma.js';
import {authMiddleware} from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const clerkUserId = req.clerkUserId;
    console.log("Fetching user for clerkUserId:", clerkUserId);

    // 1️⃣ Fetch user with security
    const user = await prisma.user.findUnique({
      where: { clerkUserId },
      include: {
        userSecurity: true,
      },
    });

    if (!user) {
      console.log("User not found in database for clerkUserId:", clerkUserId);
      return res.status(404).json({ message: "User not found" });
    }

    console.log("User found in database:", { id: user.id, role: user.role });

    if (!user.isActive) {
      return res.status(403).json({ message: "User is deactivated" });
    }

    // 2️⃣ Ensure UserSecurity exists
    let security = user.userSecurity;

    if (!security) {
      security = await prisma.userSecurity.create({
        data: {
          userId: user.id,
        },
      });
    }

    // 3️⃣ Create session only if no active session exists
    const activeSession = await prisma.userSession.findFirst({
      where: {
        userId: user.id,
        logoutAt: null,
      },
    });

    if (!activeSession) {
      await prisma.userSession.create({
        data: {
          userId: user.id,
          ipAddress: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
        },
      });
    }

    // 4️⃣ Return minimal secure payload
    return res.json({
      id: user.id,
      role: user.role,
      instituteId: user.instituteId,
      forcePassword: security.forcePassword,
      forceProfile: security.forceProfile,
    });
  } catch (err) {
    console.error("Me route error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
