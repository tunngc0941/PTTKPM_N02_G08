const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean existing data
  await prisma.mentorProfile.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Seed Categories
  await prisma.category.createMany({
    data: [
      { name: 'Công nghệ thông tin', type: 'MAJOR' },
      { name: 'Hệ thống thông tin', type: 'MAJOR' },
      { name: 'Khoa học máy tính', type: 'MAJOR' },
      { name: 'Kỹ năng giao tiếp', type: 'SKILL' },
      { name: 'Quản lý thời gian', type: 'SKILL' },
      { name: 'Làm việc nhóm', type: 'SKILL' }
    ]
  });
  
  const allCats = await prisma.category.findMany({});
  const cnttMajor = allCats.find(c => c.name === 'Công nghệ thông tin');
  const htttMajor = allCats.find(c => c.name === 'Hệ thống thông tin');
  const lamViecNhomSkill = allCats.find(c => c.name === 'Làm việc nhóm');
  const quanLyThoiGianSkill = allCats.find(c => c.name === 'Quản lý thời gian');
  const giaoTiepSkill = allCats.find(c => c.name === 'Kỹ năng giao tiếp');

  console.log(`Seeded ${allCats.length} categories`);

  // 3. Seed Users
  // Mock bcrypt hash for "password123"
  const passwordHash = '$2b$10$Ep.C.j6k6T.Jk84g11yE/exz42l9x.330PZlQc1f7Q1S/PkW1pE2G';

  // Seed Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@st.phenikaa-uni.edu.vn',
      password_hash: passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE'
    }
  });
  console.log(`Seeded Admin: ${admin.email} (ID: ${admin.id})`);

  // Seed Mentee
  const mentee = await prisma.user.create({
    data: {
      email: '21010001@st.phenikaa-uni.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE'
    }
  });
  console.log(`Seeded Mentee: ${mentee.email} (ID: ${mentee.id})`);

  // Seed Mentor waiting for approval
  const mentorPending = await prisma.user.create({
    data: {
      email: '21010002@st.phenikaa-uni.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'PENDING',
      mentorProfile: {
        create: {
          bio: 'Sinh viên K18 ICT Phenikaa, mong muốn chia sẻ kinh nghiệm học tập và định hướng ngành CNTT.',
          mssv: '21010002',
          approval_status: 'PENDING',
          majorId: cnttMajor ? cnttMajor.id : null,
          skills: {
            connect: lamViecNhomSkill ? [{ id: lamViecNhomSkill.id }] : []
          }
        }
      }
    }
  });
  console.log(`Seeded Pending Mentor: ${mentorPending.email} (ID: ${mentorPending.id})`);

  // Seed already approved Mentor
  const mentorApproved = await prisma.user.create({
    data: {
      email: '21010003@st.phenikaa-uni.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Lập trình viên Full-stack với 3 năm kinh nghiệm phát triển phần mềm.',
          mssv: '21010003',
          approval_status: 'APPROVED',
          majorId: cnttMajor ? cnttMajor.id : null,
          maxMentees: 2,
          skills: {
            connect: [
              ...(lamViecNhomSkill ? [{ id: lamViecNhomSkill.id }] : []),
              ...(quanLyThoiGianSkill ? [{ id: quanLyThoiGianSkill.id }] : [])
            ]
          }
        }
      }
    }
  });
  console.log(`Seeded Approved Mentor: ${mentorApproved.email} (ID: ${mentorApproved.id})`);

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
