// src/services/institute.service.js
import prisma from "../../lib/prisma.js";

export const getInstituteProfile = async (instituteId) => {
  if (!instituteId) {
    const error = new Error("INSTITUTE_ID_REQUIRED");
    error.statusCode = 400;
    throw error;
  }

  const institute = await prisma.instituteProfile.findUnique({
    where: { id: instituteId },
    select: {
      id: true,
      instituteCode: true,
      name: true,
      logo: true,
      instituteHeroImage: true,
      yearOfEstb: true,
      shortName: true,
      aboutInstitute: true,
      aboutUs: true,
      history: true,
      mission: true,
      vision: true,
      principalMessage: true,
      principalPhoto: true,

      addressLine1: true,
      addressLine2: true,
      pincode: true,
      contact: true,
      emailID: true,

      state: {
        select: { id: true, name: true },
      },

      city: {
        select: { id: true, name: true },
      },

      district: {
        select: { id: true, name: true },
      },
    },
  });

  if (!institute) {
    const error = new Error("INSTITUTE_NOT_FOUND");
    error.statusCode = 404;
    throw error;
  }

  return institute;
};