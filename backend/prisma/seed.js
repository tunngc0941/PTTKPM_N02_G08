const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean existing data
  await prisma.review.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.availability.deleteMany({});
  await prisma.connection.deleteMany({});
  await prisma.menteeProfile.deleteMany({});
  await prisma.mentorProfile.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Seed Categories
  await prisma.category.createMany({
    data: [
      { name: 'Công nghệ thông tin', type: 'MAJOR' },
      { name: 'Hệ thống thông tin', type: 'MAJOR' },
      { name: 'Khoa học máy tính', type: 'MAJOR' },
      { name: 'Kỹ thuật phần mềm', type: 'MAJOR' },
      { name: 'An toàn thông tin', type: 'MAJOR' },
      { name: 'Kỹ năng giao tiếp', type: 'SKILL' },
      { name: 'Quản lý thời gian', type: 'SKILL' },
      { name: 'Làm việc nhóm', type: 'SKILL' },
      { name: 'ReactJS', type: 'SKILL' },
      { name: 'Node.js', type: 'SKILL' },
      { name: 'Python & AI', type: 'SKILL' }
    ]
  });
  
  const allCats = await prisma.category.findMany({});
  const cnttMajor = allCats.find(c => c.name === 'Công nghệ thông tin');
  const lamViecNhomSkill = allCats.find(c => c.name === 'Làm việc nhóm');
  const quanLyThoiGianSkill = allCats.find(c => c.name === 'Quản lý thời gian');
  const reactSkill = allCats.find(c => c.name === 'ReactJS');

  console.log(`Seeded ${allCats.length} categories`);

  const passwordHash = '$2b$10$Ep.C.j6k6T.Jk84g11yE/exz42l9x.330PZlQc1f7Q1S/PkW1pE2G'; // 123456 / password123

  // 3. Seed Demo Accounts (Required for testing)
  // Admin Demo Account
  const admin = await prisma.user.create({
    data: {
      email: 'admin@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE'
    }
  });
  console.log(`Seeded Admin: ${admin.email}`);

  // Mentor Demo Account
  const mentor = await prisma.user.create({
    data: {
      email: 'mentor@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Giảng viên & Mentor Cố vấn Chuyên môn Khoa CNTT Phenikaa. Hỗ trợ định hướng lập trình Web, Hệ thống và Đồ án tốt nghiệp.',
          mssv: 'MENTOR01',
          approval_status: 'APPROVED',
          majorId: cnttMajor ? cnttMajor.id : null,
          maxMentees: 5,
          skills: {
            connect: [
              ...(lamViecNhomSkill ? [{ id: lamViecNhomSkill.id }] : []),
              ...(reactSkill ? [{ id: reactSkill.id }] : [])
            ]
          }
        }
      }
    }
  });
  console.log(`Seeded Mentor: ${mentor.email}`);

  // Mentee Demo Account
  const mentee = await prisma.user.create({
    data: {
      email: 'mentee@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE',
      menteeProfile: {
        create: {
          bio: 'Sinh viên năm 3, cần tìm Mentor hướng dẫn đồ án.',
          mssv: 'MENTEE01',
          majorId: cnttMajor ? cnttMajor.id : null,
          skills: {
            connect: [
              ...(quanLyThoiGianSkill ? [{ id: quanLyThoiGianSkill.id }] : [])
            ]
          }
        }
      }
    }
  });
  console.log(`Seeded Mentee: ${mentee.email}`);

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
