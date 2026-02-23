import { ROLES, type Role } from "./roles";

export const ACCESS = {
    ADMIN_AREA: [ROLES.SUPER_ADMIN, ROLES.INSTITUTE_ADMIN] as Role[],
    SUPERADMIN_ONLY: [ROLES.SUPER_ADMIN] as Role[],
    INSTITUTE_PORTAL: [ROLES.INSTITUTE_ADMIN, ROLES.FACULTY] as Role[],
} as const;
