import { PrismaClient } from './generated/client';

const prisma = new PrismaClient();

const serviceCategories = [
  { name: 'Roofing', slug: 'roofing', description: 'Roof repair, replacement, and installation' },
  { name: 'Landscaping', slug: 'landscaping', description: 'Lawn care, garden design, and maintenance' },
  { name: 'Pool Services', slug: 'pool-services', description: 'Pool cleaning, repair, and maintenance' },
  { name: 'HVAC', slug: 'hvac', description: 'Heating, ventilation, and air conditioning services' },
  { name: 'Plumbing', slug: 'plumbing', description: 'Pipe repair, installation, and maintenance' },
  { name: 'Electrical', slug: 'electrical', description: 'Electrical installation, repair, and upgrades' },
  { name: 'Carpentry', slug: 'carpentry', description: 'Custom woodwork and construction' },
  { name: 'Painting', slug: 'painting', description: 'Interior and exterior painting services' },
  { name: 'Masonry', slug: 'masonry', description: 'Brickwork, stonework, and concrete' },
  { name: 'Flooring', slug: 'flooring', description: 'Floor installation and refinishing' },
];

async function main() {
  console.log('Starting seed...');

  // Seed service categories
  for (const category of serviceCategories) {
    await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }

  console.log('Service categories seeded');

  // Create a test admin user
  const bcrypt = require('bcrypt');
  const adminPassword = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@bluecollar.com' },
    update: {},
    create: {
      email: 'admin@bluecollar.com',
      passwordHash: adminPassword,
      role: 'ADMIN',
      phone: '555-0000',
    },
  });

  console.log('Admin user created (admin@bluecollar.com / admin123)');
  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
