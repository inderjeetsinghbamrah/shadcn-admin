import express from 'express';
import prisma from '../lib/prisma.js';
import {createClerkClient} from '@clerk/backend';
import {authMiddleware} from './middleware.js';

const clerk = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

const router = express.Router();

router.post("/create-user", authMiddleware, async (req, res) => {
  try {
    const admin = await prisma.user.findUnique({
      where: { clerkUserId: req.clerkUserId },
    });

    if (!admin || admin.role !== "SUPER_ADMIN") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { email, role } = req.body;

    const clerkUser = await clerk.users.createUser({
      emailAddress: [email],
      password: "Temp@123",
    });

    await prisma.user.create({
      data: {
        clerkUserId: clerkUser.id,
        role,
        instituteId: admin.instituteId,
        isActive: true,
      },
    });

    res.json({ success: true });
  } catch (err) {
    console.error("Admin create user error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
});


export default router;
