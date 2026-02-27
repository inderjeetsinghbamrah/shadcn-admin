// src/routes/admin.routes.js
import express from "express";
import { createUser } from "../controllers/admin.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create-user", authMiddleware, createUser);

export default router;