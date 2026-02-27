// src/services/admin.service.js

import prisma from "../../lib/prisma.js";
import clerk from "../../lib/clerk.js";
import pkg from "@prisma/client";
const { UserRole } = pkg;

class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const createUserByAdmin = async (
  creatorClerkId,
  email,
  role,
  instituteIdFromRequest
) => {
  const creator = await prisma.user.findUnique({
    where: { clerkUserId: creatorClerkId },
  });

  if (!creator) {
    throw new AppError("Unauthorized", 403);
  }

  // Prevent duplicate DB user
  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    throw new AppError("User already exists", 409);
  }

  // 🔐 SUPER_ADMIN can only create ADMIN
  if (creator.role === UserRole.SUPER_ADMIN) {
    if (role !== UserRole.INSTITUTE_ADMIN) {
      throw new AppError("Invalid role assignment", 400);
    }

    if (!instituteIdFromRequest) {
      throw new AppError("Institute is required", 400);
    }

    return await createUser(email, role, instituteIdFromRequest, creator.id);
  }

  // 🔐 ADMIN can only create users in his institute
  if (creator.role === UserRole.INSTITUTE_ADMIN) {
    if (
      role === UserRole.INSTITUTE_ADMIN ||
      role === UserRole.SUPER_ADMIN
    ) {
      throw new AppError("Forbidden role assignment", 403);
    }

    return await createUser(email, role, creator.instituteId, creator.id);
  }

  throw new AppError("Forbidden", 403);
};


// 🔥 Internal creator with rollback + transaction
const createUser = async (email, role, instituteId, creatorId) => {
  let clerkUser;

  try {
    // 1️⃣ Create Clerk user (invite-based)
    clerkUser = await clerk.users.createUser({
      emailAddress: [email],
      skipPasswordRequirement: true,
    });

    // 2️⃣ Create DB user in transaction
    const dbUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          clerkUserId: clerkUser.id,
          email,
          role,
          instituteId,
          isActive: true,
        },
      });

      // Optional: Audit log
      await tx.auditLog.create({
        data: {
          action: "CREATE_USER",
          performedBy: creatorId,
          targetUserId: user.id,
        },
      });

      return user;
    });

    return { success: true, data: dbUser };

  } catch (error) {

    // Rollback Clerk if DB fails
    if (clerkUser?.id) {
      await clerk.users.deleteUser(clerkUser.id);
    }

    if (error instanceof AppError) throw error;

    throw new AppError("User creation failed", 500);
  }
};