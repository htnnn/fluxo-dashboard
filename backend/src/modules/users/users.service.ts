
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async findBySupabaseId(supaAuthId: string): Promise<User | null> {
        console.log(`[BACKEND] Looking up User by Supabase ID: ${supaAuthId}`);
        const user = await this.prisma.user.findUnique({
            where: { supaAuthId },
            include: { tenant: true },
        });
        console.log(`[BACKEND] Found User:`, user ? `Yes (Role: ${user.role})` : 'No');
        return user;
    }

    async createUserWithTenant(email: string, supaAuthId: string, tenantName?: string) {
        // Transaction to create Tenant + User
        return this.prisma.$transaction(async (tx) => {
            const tenant = await tx.tenant.create({
                data: {
                    name: tenantName || `${email.split('@')[0]}'s Workspace`,
                },
            });

            const user = await tx.user.create({
                data: {
                    email,
                    supaAuthId,
                    role: 'ADMIN',
                    tenantId: tenant.id,
                    // Rely on @default(false) in schema to avoid Prisma Runtime Error if client is outdated
                },
            });

            return { user, tenant };
        });
    }

    async finishOnboarding(userId: string, tenantName: string, niche: string) {
        return this.prisma.$transaction(async (tx) => {
            // 1. Get user to find tenantId
            const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });

            // 2. Update Tenant Name (and potentially niche if we had a field for it)
            await tx.tenant.update({
                where: { id: user.tenantId },
                data: { name: tenantName }
            });

            return tx.user.update({
                where: { id: userId },
                // @ts-ignore: Pending Prisma Client generation (restart server)
                data: { onboardingCompleted: true }
            });
        });
    }

    async checkSystemSetup(): Promise<boolean> {
        // Check if ANY admin has completed onboarding
        const setupAdmin = await this.prisma.user.findFirst({
            where: {
                role: 'ADMIN',
                // @ts-ignore
                onboardingCompleted: true
            }
        });
        return !!setupAdmin;
    }

    async adminExists(): Promise<boolean> {
        // Check if ANY admin exists in the system
        const admin = await this.prisma.user.findFirst({
            where: { role: 'ADMIN' }
        });
        return !!admin;
    }
}
