
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('--- CHECKING DATABASE USERS ---');
    const users = await prisma.user.findMany();
    console.log(`Total Users: ${users.length}`);
    users.forEach(u => {
        console.log(`User: ${u.email} | ID: ${u.id} | Role: ${u.role} | Onboarding: ${u.onboardingCompleted}`);
    });
    console.log('-------------------------------');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
