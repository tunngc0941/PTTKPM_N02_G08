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

  // Approved Mentor Accounts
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

  const mentor2 = await prisma.user.create({
    data: {
      email: 'mentor2@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Mentor chuyên về phát triển backend với Node.js và thiết kế REST API cho ứng dụng thực tế.',
          mssv: 'MENTOR03',
          approval_status: 'APPROVED',
          majorId: cnttMajor ? cnttMajor.id : null,
          maxMentees: 4,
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
  console.log(`Seeded Mentor: ${mentor2.email}`);

  // Pending Mentor Accounts for Admin Approval Testing
  const pendingMentor1 = await prisma.user.create({
    data: {
      email: 'pendingmentor1@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'PENDING',
      mentorProfile: {
        create: {
          bio: 'Sinh viên tốt nghiệp ngành Kỹ thuật phần mềm, có kinh nghiệm hỗ trợ mentor cho các bạn mới bắt đầu học lập trình và phát triển dự án.',
          mssv: 'MENTOR02',
          approval_status: 'PENDING',
          majorId: cnttMajor ? cnttMajor.id : null,
          maxMentees: 4,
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
  console.log(`Seeded Pending Mentor: ${pendingMentor1.email}`);

  const pendingMentor2 = await prisma.user.create({
    data: {
      email: 'pendingmentor2@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'PENDING',
      mentorProfile: {
        create: {
          bio: 'Mentor đang chờ phê duyệt để hỗ trợ định hướng kỹ năng làm việc nhóm và quản lý thời gian.',
          mssv: 'MENTOR04',
          approval_status: 'PENDING',
          majorId: cnttMajor ? cnttMajor.id : null,
          maxMentees: 3,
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
  console.log(`Seeded Pending Mentor: ${pendingMentor2.email}`);

  const pendingMentor3 = await prisma.user.create({
    data: {
      email: 'pendingmentor3@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'PENDING',
      mentorProfile: {
        create: {
          bio: 'Mentor dự bị cho khung học tập frontend, hỗ trợ bạn làm quen React, UI/UX và dự án mini.',
          mssv: 'MENTOR05',
          approval_status: 'PENDING',
          majorId: cnttMajor ? cnttMajor.id : null,
          maxMentees: 5,
          skills: {
            connect: [
              ...(reactSkill ? [{ id: reactSkill.id }] : []),
              ...(lamViecNhomSkill ? [{ id: lamViecNhomSkill.id }] : [])
            ]
          }
        }
      }
    }
  });
  console.log(`Seeded Pending Mentor: ${pendingMentor3.email}`);

  // Mentee Demo Accounts
  const mentee = await prisma.user.create({
    data: {
      email: 'mentee@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE'
    }
  });
  console.log(`Seeded Mentee: ${mentee.email}`);

  const mentee2 = await prisma.user.create({
    data: {
      email: 'mentee2@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE'
    }
  });
  console.log(`Seeded Mentee: ${mentee2.email}`);

  // 4. Seed sample matching + mentoring flows for UI/API testing
  await prisma.connection.createMany({
    data: [
      {
        mentee_id: mentee.id,
        mentor_id: mentor.id,
        message: 'Em muốn học ReactJS và làm việc nhóm để hoàn thiện đồ án.',
        status: 'ACCEPTED'
      },
      {
        mentee_id: mentee2.id,
        mentor_id: mentor2.id,
        message: 'Em cần mentor hỗ trợ Node.js và REST API.',
        status: 'PENDING'
      },
      {
        mentee_id: mentee2.id,
        mentor_id: pendingMentor1.id,
        message: 'Em muốn nhờ mentor review kỹ năng quản lý thời gian.',
        status: 'PENDING'
      }
    ]
  });
  console.log('Seeded sample connections for matching test flows');

  const slot1Start = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const slot1End = new Date(Date.now() + 25 * 60 * 60 * 1000);
  const slot2Start = new Date(Date.now() + 48 * 60 * 60 * 1000);
  const slot2End = new Date(Date.now() + 49 * 60 * 60 * 1000);

  const availability1 = await prisma.availability.create({
    data: {
      mentor_id: mentor.id,
      start_time: slot1Start,
      end_time: slot1End,
      is_booked: false
    }
  });

  const availability2 = await prisma.availability.create({
    data: {
      mentor_id: mentor2.id,
      start_time: slot2Start,
      end_time: slot2End,
      is_booked: false
    }
  });
  console.log('Seeded sample availability slots for mentoring test flows');

  await prisma.booking.create({
    data: {
      mentee_id: mentee.id,
      mentor_id: mentor.id,
      availability_id: availability1.id,
      status: 'UPCOMING',
      note: 'Mentee test booking mẫu để kiểm tra lịch hẹn.'
    }
  });

  await prisma.booking.create({
    data: {
      mentee_id: mentee2.id,
      mentor_id: mentor2.id,
      availability_id: availability2.id,
      status: 'UPCOMING',
      note: 'Mentee 2 booking slot mẫu cho mentor 2.'
    }
  });
  console.log('Seeded sample bookings for mentor-mentee scheduling');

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
