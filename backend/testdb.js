const { PrismaClient } = require('./src/generated/prisma/client');

const prisma = new PrismaClient();

async function main() {
  // 1. Create a user
  const newUser = await prisma.user.create({
    data: {
      name: 'Aditya',
      email: 'aditya@example.com',
      password: 'securepassword',
    },
  });
  console.log('User created:', newUser);

  // 2. Fetch all users
  const users = await prisma.user.findMany();
  console.log('All users:', users);
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
