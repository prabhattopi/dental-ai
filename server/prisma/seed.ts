import prisma from '../src/config/db';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Create Admin User
  const password = await bcrypt.hash('password123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'admin@teraleads.com' },
    update: {},
    create: {
      email: 'admin@teraleads.com',
      name: 'Dr. Tera Leads',
      password,
    },
  });
  console.log(`👤 Created User: ${user.email}`);

  // 2. Create Dummy Patient
  const patient = await prisma.patient.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '555-0123',
      dob: new Date('1990-01-01'),
      medicalNotes: 'Patient has sensitivity to cold water. History of cavities.',
    },
  });
  console.log(`🏥 Created Patient: ${patient.name}`);

  console.log('✅ Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });