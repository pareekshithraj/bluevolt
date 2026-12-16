import { prisma } from './src/lib/prisma';
async function main() {
  await prisma.employeeRoleDefinition.updateMany({
    where: { key: 'super_admin' },
    data: {
      featureAccess: 'dashboard,crm,crm_manage,applicants,ops,expenses,payroll,reviews,documents,announcements,meetings,resources,chat,employees,access,sign_documents'
    }
  });
  console.log('Updated super_admin in Prisma DB successfully!');
}
main().catch(console.error);
