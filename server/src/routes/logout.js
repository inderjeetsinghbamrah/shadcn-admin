import express from 'express';
import prisma from '../../lib/prisma.js';
import {authMiddleware} from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post("/", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { clerkUserId: req.clerkUserId },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await prisma.userSession.updateMany({
      where: { userId: user.id, logoutAt: null },
      data: { logoutAt: new Date() },
    });

    res.json({ success: true });
  } catch (err) {
    console.error("Logout error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
