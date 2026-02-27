// src/controllers/institute.controller.js
import { getInstituteProfile } from "../services/institute.service.js";

export const fetchInstituteProfile = async (req, res, next) => {
  try {
    // temporary fallback if you still want hardcoded
    const instituteId =
      req.params.instituteId || "cmkvi1ngp00018mf7b3heldu2";

    const institute = await getInstituteProfile(instituteId);

    res.json(institute);
  } catch (err) {
    next(err);
  }
};