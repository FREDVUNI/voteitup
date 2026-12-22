import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

// Sets a known password on the existing demo school-admin and voter
// accounts so the credentials in the README always work. These are public
// demo credentials for a local/sandbox database, not a real secret.
const DEMO_PASSWORD = 'Demo1234!';
const DEMO_EMAILS = ['admin@greenvalley.edu', 'voter1@greenvalley.edu'];

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  for (const email of DEMO_EMAILS) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.warn(`Skipping ${email} — no such user.`);
      continue;
    }
    await prisma.user.update({ where: { email }, data: { passwordHash } });
    console.log(`Password set for ${email}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
