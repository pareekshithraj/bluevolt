import { prisma } from './src/lib/prisma';
async function main() {
  await prisma.employeeUser.updateMany({
    where: { email: 'pareekshithraj@schools24.in' },
    data: { role: 'super_admin' }
  });
  console.log('Updated user role to super_admin in Prisma DB successfully!');
}
main().catch(console.error);
