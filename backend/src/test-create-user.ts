
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('--- STARTING USER CREATION TEST ---');
    const email = `test_${Date.now()}@example.com`;
    const supaAuthId = `test_id_${Date.now()}`;

    console.log(`Attempting to create user: ${email}`);

    try {
        const result = await prisma.$transaction(async (tx) => {
            const tenant = await tx.tenant.create({
                data: {
                    name: "Test Workspace",
                },
            });
            console.log('Tenant created:', tenant.id);

            const user = await tx.user.create({
                data: {
                    email,
                    supaAuthId,
                    role: 'ADMIN',
                    tenantId: tenant.id,
                    // We rely on default(false) for onboardingCompleted
                    // If this fails, it means the schema in DB doesn't match the client expectation 
                    // or there is another constraint.
                },
            });
            console.log('User created:', user.id);
            console.log('User Onboarding Status:', (user as any).onboardingCompleted);

            return { user, tenant };
        });

        console.log('--- TEST PASSED (Creation) ---');

        console.log('--- TESTING FINISH ONBOARDING ---');
        // Simulate "finishOnboarding" logic locally since we can't import the service easily without Nest context
        // But we can reproduce the logic:

        await prisma.$transaction(async (tx) => {
            const user = await tx.user.findUniqueOrThrow({ where: { id: result.user.id } });
            await tx.tenant.update({ where: { id: user.tenantId }, data: { name: "ACME Corp" } });
            const updatedUser = await tx.user.update({
                where: { id: user.id },
                data: { onboardingCompleted: true }
            });
            console.log('User Updated:', updatedUser.onboardingCompleted);
        });
        console.log('--- TEST PASSED (Finish) ---');

    } catch (error) {
        console.error('--- TEST FAILED ---');
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
