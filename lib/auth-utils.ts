import { auth } from "@/auth";
import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";

export const requireAuth = async () => {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth/signin");
  }
  return session;
};

export const requireRole = async (roles: UserRole[]) => {
  const session = await requireAuth();
  if (!roles.includes(session.user.role)) {
    redirect("/dashboard");
  }
  return session;
};

export const isParent = (role: UserRole) => {
  return role === UserRole.PARENT || role === UserRole.ADMIN;
};

export const isChild = (role: UserRole) => {
  return role === UserRole.CHILD;
};
