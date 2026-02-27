// src/routes/institute.routes.js
import { Router } from "express";
import { fetchInstituteProfile } from "../controllers/institute.controller.js";

const router = Router();

// GET /api/institutes/:instituteId
router.get("/:instituteId", fetchInstituteProfile);

export default router;