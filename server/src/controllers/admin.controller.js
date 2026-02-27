// src/controllers/admin.controller.js

import { createUserByAdmin } from "../services/admin.service.js";

export const createUser = async (req, res) => {
  try {
    const creatorClerkId = req.user?.clerkUserId;
    const { email, role, instituteId } = req.body;

    if (!email || !role) {
      return res.status(400).json({
        success: false,
        message: "Email and role are required",
      });
    }

    const result = await createUserByAdmin(
      creatorClerkId,
      email,
      role,
      instituteId
    );

    return res.status(201).json(result);

  } catch (error) {
    console.error(error);

    if (error.message === "FORBIDDEN") {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    if (error.message === "INVALID_ROLE") {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }

    if (error.message === "INSTITUTE_REQUIRED") {
      return res.status(400).json({ success: false, message: "Institute is required" });
    }

    return res.status(500).json({
      success: false,
      message: "User creation failed",
    });
  }
};