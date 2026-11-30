"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";

// Check if user is superadmin
async function checkSuperAdmin() {
  const session = await auth();
  if (!session || session.user.systemRole !== "SUPERADMIN") {
    throw new Error("Unauthorized");
  }
}

export async function getSystemMetrics() {
  await checkSuperAdmin();
  
  const totalUsers = await prisma.user.count();
  const totalOrgs = await prisma.organization.count();
  const totalDocs = await prisma.document.count();
  
  return {
    totalUsers,
    totalOrgs,
    totalDocs
  };
}

export async function getAllUsers() {
  await checkSuperAdmin();
  
  return await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      systemRole: true,
      createdAt: true,
      _count: {
        select: { memberships: true }
      }
    }
  });
}

export async function getAllOrganizations() {
  await checkSuperAdmin();
  
  return await prisma.organization.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { members: true, documents: true }
      }
    }
  });
}

export async function makeSuperAdmin(userId: string) {
  await checkSuperAdmin();
  
  return await prisma.user.update({
    where: { id: userId },
    data: { systemRole: "SUPERADMIN" }
  });
}

export async function resetUserPassword(userId: string, newPassword: string) {
  await checkSuperAdmin();

  // Same normalisation as the login flow (lib/auth.ts trims the password)
  const password = (newPassword ?? "").trim();
  if (password.length < 8) {
    return { ok: false as const, error: "Le mot de passe doit contenir au moins 8 caractères." };
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) {
    return { ok: false as const, error: "Utilisateur introuvable." };
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  return { ok: true as const };
}

export async function removeSuperAdmin(userId: string) {
  await checkSuperAdmin();
  
  return await prisma.user.update({
    where: { id: userId },
    data: { systemRole: "USER" }
  });
}
