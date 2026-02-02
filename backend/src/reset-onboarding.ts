
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('--- RESETTING ONBOARDING STATUS ---');
    // Update ALL users to onboardingCompleted = false for testing
    // Use Raw SQL to bypass outdated Prisma Client types
    const result = await prisma.$executeRawUnsafe(`UPDATE "users" SET "onboardingCompleted" = false;`);
    console.log(`Updated users count: ${result}`);
    console.log('-----------------------------------');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
