const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding process...');

  // 1. Clean existing data in order of foreign key dependencies
  console.log('🧹 Cleaning existing data...');
  await prisma.auditLog.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.message.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.availability.deleteMany({});
  await prisma.connection.deleteMany({});
  await prisma.menteeProfile.deleteMany({});
  await prisma.mentorProfile.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Seed Categories (Majors & Skills)
  console.log('📂 Seeding Categories (Majors & Skills)...');
  await prisma.category.createMany({
    data: [
      // Majors
      { name: 'Công nghệ thông tin', type: 'MAJOR' },
      { name: 'Khoa học máy tính', type: 'MAJOR' },
      { name: 'Kỹ thuật phần mềm', type: 'MAJOR' },
      { name: 'Hệ thống thông tin', type: 'MAJOR' },
      { name: 'An toàn thông tin', type: 'MAJOR' },
      { name: 'Trí tuệ nhân tạo', type: 'MAJOR' },
      // Skills
      { name: 'ReactJS & Web Frontend', type: 'SKILL' },
      { name: 'Node.js & Backend API', type: 'SKILL' },
      { name: 'Python & Machine Learning', type: 'SKILL' },
      { name: 'Java & Spring Boot Architecture', type: 'SKILL' },
      { name: 'An toàn thông tin & Pentest', type: 'SKILL' },
      { name: 'Quản lý thời gian & Lập kế hoạch', type: 'SKILL' },
      { name: 'Làm việc nhóm & Agile/Scrum', type: 'SKILL' },
      { name: 'Kỹ năng giao tiếp & Thuyết trình', type: 'SKILL' },
      { name: 'Thiết kế UI/UX & Figma', type: 'SKILL' },
      { name: 'Giải thuật & Đồ án tốt nghiệp', type: 'SKILL' }
    ]
  });

  const allCats = await prisma.category.findMany({});
  const getCat = (name) => allCats.find(c => c.name === name);

  const majorCNTT = getCat('Công nghệ thông tin');
  const majorKHMT = getCat('Khoa học máy tính');
  const majorKTPM = getCat('Kỹ thuật phần mềm');
  const majorHTTT = getCat('Hệ thống thông tin');
  const majorATTT = getCat('An toàn thông tin');
  const majorAI   = getCat('Trí tuệ nhân tạo');

  const skillReact   = getCat('ReactJS & Web Frontend');
  const skillNode    = getCat('Node.js & Backend API');
  const skillPython  = getCat('Python & Machine Learning');
  const skillJava    = getCat('Java & Spring Boot Architecture');
  const skillSecurity= getCat('An toàn thông tin & Pentest');
  const skillTime    = getCat('Quản lý thời gian & Lập kế hoạch');
  const skillAgile   = getCat('Làm việc nhóm & Agile/Scrum');
  const skillComm    = getCat('Kỹ năng giao tiếp & Thuyết trình');
  const skillUIUX    = getCat('Thiết kế UI/UX & Figma');
  const skillThesis  = getCat('Giải thuật & Đồ án tốt nghiệp');

  console.log(`✅ Seeded ${allCats.length} categories`);

  // Default password hash for all demo accounts: "123456"
  const passwordHash = '$2b$10$nZylG3WsTMNIU6LXrB53res6bObtAfP.slJ2Z.YdpemBM94DIHPF6';

  // 3. Seed Admin Account
  console.log('👤 Seeding Admin account...');
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE'
    }
  });

  // 4. Seed APPROVED Mentor Accounts (Mentor 1 to Mentor 5)
  console.log('👨‍🏫 Seeding Approved Mentors (Mentor 1 - Mentor 5)...');
  const mentor1 = await prisma.user.create({
    data: {
      email: 'mentor@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Mentor 1 - Giảng viên & Cố vấn Chuyên môn Khoa CNTT Phenikaa. Hỗ trợ định hướng lập trình Web, Node.js và Đồ án tốt nghiệp.',
          mssv: 'MENTOR01',
          approval_status: 'APPROVED',
          majorId: majorCNTT?.id,
          maxMentees: 5,
          average_rating: 4.9,
          skills: {
            connect: [skillReact, skillNode, skillAgile, skillThesis].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentor2 = await prisma.user.create({
    data: {
      email: 'mentor2@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Mentor 2 - Cố vấn chuyên sâu về Kỹ thuật phần mềm, Java Spring Boot và Kiến trúc hệ thống Enterprise.',
          mssv: 'MENTOR02',
          approval_status: 'APPROVED',
          majorId: majorKTPM?.id,
          maxMentees: 3,
          average_rating: 4.7,
          skills: {
            connect: [skillJava, skillNode, skillAgile].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentor3 = await prisma.user.create({
    data: {
      email: 'mentor3@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Mentor 3 - Cố vấn Trí tuệ nhân tạo, Python & Machine Learning. Hỗ trợ sinh viên làm nghiên cứu khoa học và đồ án AI.',
          mssv: 'MENTOR03',
          approval_status: 'APPROVED',
          majorId: majorAI?.id,
          maxMentees: 4,
          average_rating: 5.0,
          skills: {
            connect: [skillPython, skillThesis, skillComm].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentor4 = await prisma.user.create({
    data: {
      email: 'mentor4@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Mentor 4 - Chuyên gia An toàn thông tin. Cố vấn các đề tài về an ninh mạng, bảo mật ứng dụng và kiểm thử xâm nhập.',
          mssv: 'MENTOR04',
          approval_status: 'APPROVED',
          majorId: majorATTT?.id,
          maxMentees: 3,
          average_rating: 4.8,
          skills: {
            connect: [skillSecurity, skillNode, skillTime].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentor5 = await prisma.user.create({
    data: {
      email: 'mentor5@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Mentor 5 - Cố vấn Hệ thống thông tin, quy trình Agile/Scrum, thiết kế UI/UX và quản lý thời gian.',
          mssv: 'MENTOR05',
          approval_status: 'APPROVED',
          majorId: majorHTTT?.id,
          maxMentees: 5,
          average_rating: 0.0,
          skills: {
            connect: [skillAgile, skillTime, skillComm, skillUIUX].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  // 5. Seed PENDING Mentor Accounts (3 accounts for Admin Approval Demo)
  console.log('⏳ Seeding Pending Mentors (Mentor Pending 1 - 3 for Admin Approval)...');
  const mentorPending1 = await prisma.user.create({
    data: {
      email: 'mentor_pending1@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'PENDING',
      mentorProfile: {
        create: {
          bio: 'Mentor Pending 1 - Đăng ký cố vấn Cloud & DevOps (Docker, Kubernetes, CI/CD Pipeline).',
          mssv: 'MENTOR_P01',
          approval_status: 'PENDING',
          majorId: majorKTPM?.id,
          maxMentees: 3,
          average_rating: 0.0,
          skills: {
            connect: [skillNode, skillAgile].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentorPending2 = await prisma.user.create({
    data: {
      email: 'mentor_pending2@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'PENDING',
      mentorProfile: {
        create: {
          bio: 'Mentor Pending 2 - Đăng ký cố vấn UI/UX Design, thiết kế Figma và xây dựng Design System.',
          mssv: 'MENTOR_P02',
          approval_status: 'PENDING',
          majorId: majorHTTT?.id,
          maxMentees: 4,
          average_rating: 0.0,
          skills: {
            connect: [skillUIUX, skillComm].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentorPending3 = await prisma.user.create({
    data: {
      email: 'mentor_pending3@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'PENDING',
      mentorProfile: {
        create: {
          bio: 'Mentor Pending 3 - Đăng ký cố vấn Khoa học dữ liệu, Data Pipeline và SQL/NoSQL Database.',
          mssv: 'MENTOR_P03',
          approval_status: 'PENDING',
          majorId: majorKHMT?.id,
          maxMentees: 3,
          average_rating: 0.0,
          skills: {
            connect: [skillPython, skillNode].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  // 6. Seed REJECTED Mentor Account
  const mentorRejected = await prisma.user.create({
    data: {
      email: 'mentor_rejected@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTOR',
      status: 'ACTIVE',
      mentorProfile: {
        create: {
          bio: 'Mentor Rejected - Hồ sơ chưa đủ điều kiện cố vấn.',
          mssv: 'MENTOR_R01',
          approval_status: 'REJECTED',
          majorId: majorCNTT?.id,
          maxMentees: 2,
          average_rating: 0.0
        }
      }
    }
  });

  // 7. Seed Mentee Accounts (Mentee 1 to Mentee 5)
  console.log('🎓 Seeding Mentees (Mentee 1 - Mentee 5)...');
  const mentee1 = await prisma.user.create({
    data: {
      email: 'mentee@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE',
      menteeProfile: {
        create: {
          bio: 'Mentee 1 - Sinh viên KTPM, định hướng theo Fullstack Web Developer (ReactJS + Node.js).',
          mssv: '21010001',
          majorId: majorKTPM?.id,
          skills: {
            connect: [skillReact, skillNode].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentee2 = await prisma.user.create({
    data: {
      email: 'mentee2@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE',
      menteeProfile: {
        create: {
          bio: 'Mentee 2 - Sinh viên CNTT, quan tâm đến Machine Learning và tối ưu Cơ sở dữ liệu.',
          mssv: '21010002',
          majorId: majorCNTT?.id,
          skills: {
            connect: [skillPython, skillThesis].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentee3 = await prisma.user.create({
    data: {
      email: 'mentee3@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE',
      menteeProfile: {
        create: {
          bio: 'Mentee 3 - Sinh viên KHMT, đam mê kiến trúc Backend và Distributed System.',
          mssv: '21010003',
          majorId: majorKHMT?.id,
          skills: {
            connect: [skillJava, skillNode].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentee4 = await prisma.user.create({
    data: {
      email: 'mentee4@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE',
      menteeProfile: {
        create: {
          bio: 'Mentee 4 - Sinh viên HTTT, định hướng vị trí Business Analyst & UI/UX Designer.',
          mssv: '21010004',
          majorId: majorHTTT?.id,
          skills: {
            connect: [skillUIUX, skillTime].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  const mentee5 = await prisma.user.create({
    data: {
      email: 'mentee5@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'ACTIVE',
      menteeProfile: {
        create: {
          bio: 'Mentee 5 - Sinh viên ATTT, tìm kiếm Mentor cố vấn thực tập và đồ án An ninh mạng.',
          mssv: '21010005',
          majorId: majorATTT?.id,
          skills: {
            connect: [skillSecurity].filter(Boolean).map(s => ({ id: s.id }))
          }
        }
      }
    }
  });

  // 8. Seed Blocked User (For Admin Management Demo)
  const userBlocked = await prisma.user.create({
    data: {
      email: 'spammer@st.phenikaa.edu.vn',
      password_hash: passwordHash,
      role: 'MENTEE',
      status: 'BLOCKED'
    }
  });

  // 9. Seed Connections
  console.log('🔗 Seeding Connections...');
  await prisma.connection.createMany({
    data: [
      {
        mentee_id: mentee1.id,
        mentor_id: mentor1.id,
        status: 'ACCEPTED',
        message: 'Em xin chào Mentor 1! Em rất mong được Mentor cố vấn về Web Development ạ.'
      },
      {
        mentee_id: mentee1.id,
        mentor_id: mentor2.id,
        status: 'ACCEPTED',
        message: 'Em chào Mentor 2, em muốn xin cố vấn về kiến trúc Spring Boot ạ.'
      },
      {
        mentee_id: mentee2.id,
        mentor_id: mentor1.id,
        status: 'ACCEPTED',
        message: 'Dạ em chào Mentor 1, em xin đăng ký làm mentee ạ.'
      },
      {
        mentee_id: mentee5.id,
        mentor_id: mentor4.id,
        status: 'ACCEPTED',
        message: 'Em chào Mentor 4, em xin tư vấn đề tài An toàn thông tin ạ.'
      },
      {
        mentee_id: mentee2.id,
        mentor_id: mentor3.id,
        status: 'PENDING',
        message: 'Em chào Mentor 3, em đang làm đồ án AI và rất mong được nhận hướng dẫn ạ.'
      },
      {
        mentee_id: mentee3.id,
        mentor_id: mentor1.id,
        status: 'PENDING',
        message: 'Em xin gửi yêu cầu kết nối nhờ Mentor 1 tư vấn định hướng học tập ạ.'
      },
      {
        mentee_id: mentee4.id,
        mentor_id: mentor2.id,
        status: 'REJECTED',
        message: 'Em xin đăng ký học học phần Java ạ.',
        reject_reason: 'Hiện tại Mentor đã nhận đủ số lượng Mentee trong kỳ học này.'
      }
    ]
  });

  // 10. Dynamic Timestamps for Availabilities and Bookings
  console.log('📅 Seeding Availabilities & Bookings...');
  const now = new Date();
  
  const tomorrow9am = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow9am.setHours(9, 0, 0, 0);
  const tomorrow1030am = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow1030am.setHours(10, 30, 0, 0);

  const tomorrow10am = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow10am.setHours(10, 0, 0, 0);
  const tomorrow1130am = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow1130am.setHours(11, 30, 0, 0);

  const tomorrow14pm = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow14pm.setHours(14, 0, 0, 0);
  const tomorrow1530pm = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow1530pm.setHours(15, 30, 0, 0);

  const tomorrow16pm = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow16pm.setHours(16, 0, 0, 0);
  const tomorrow17pm = new Date(now.getTime() + 24 * 3600 * 1000);
  tomorrow17pm.setHours(17, 0, 0, 0);

  const nextDay10am = new Date(now.getTime() + 48 * 3600 * 1000);
  nextDay10am.setHours(10, 0, 0, 0);
  const nextDay1130am = new Date(now.getTime() + 48 * 3600 * 1000);
  nextDay1130am.setHours(11, 30, 0, 0);

  const nextDay15pm = new Date(now.getTime() + 48 * 3600 * 1000);
  nextDay15pm.setHours(15, 0, 0, 0);
  const nextDay1630pm = new Date(now.getTime() + 48 * 3600 * 1000);
  nextDay1630pm.setHours(16, 30, 0, 0);

  const past3Days9am = new Date(now.getTime() - 3 * 24 * 3600 * 1000);
  past3Days9am.setHours(9, 0, 0, 0);
  const past3Days1030am = new Date(now.getTime() - 3 * 24 * 3600 * 1000);
  past3Days1030am.setHours(10, 30, 0, 0);

  const past5Days14pm = new Date(now.getTime() - 5 * 24 * 3600 * 1000);
  past5Days14pm.setHours(14, 0, 0, 0);
  const past5Days1530pm = new Date(now.getTime() - 5 * 24 * 3600 * 1000);
  past5Days1530pm.setHours(15, 30, 0, 0);

  const past4Days10am = new Date(now.getTime() - 4 * 24 * 3600 * 1000);
  past4Days10am.setHours(10, 0, 0, 0);
  const past4Days1130am = new Date(now.getTime() - 4 * 24 * 3600 * 1000);
  past4Days1130am.setHours(11, 30, 0, 0);

  // Mentor 1 Availabilities
  const availM1_1 = await prisma.availability.create({
    data: { mentor_id: mentor1.id, start_time: tomorrow9am, end_time: tomorrow1030am, is_booked: true }
  });
  const availM1_2 = await prisma.availability.create({
    data: { mentor_id: mentor1.id, start_time: tomorrow14pm, end_time: tomorrow1530pm, is_booked: false }
  });
  const availM1_3 = await prisma.availability.create({
    data: { mentor_id: mentor1.id, start_time: nextDay10am, end_time: nextDay1130am, is_booked: false }
  });
  const availM1_4 = await prisma.availability.create({
    data: { mentor_id: mentor1.id, start_time: past3Days9am, end_time: past3Days1030am, is_booked: true }
  });
  const availM1_5 = await prisma.availability.create({
    data: { mentor_id: mentor1.id, start_time: past5Days14pm, end_time: past5Days1530pm, is_booked: true }
  });
  const availM1_6 = await prisma.availability.create({
    data: { mentor_id: mentor1.id, start_time: tomorrow16pm, end_time: tomorrow17pm, is_booked: false }
  });

  // Mentor 2 Availabilities
  const availM2_1 = await prisma.availability.create({
    data: { mentor_id: mentor2.id, start_time: tomorrow10am, end_time: tomorrow1130am, is_booked: true }
  });
  const availM2_2 = await prisma.availability.create({
    data: { mentor_id: mentor2.id, start_time: nextDay15pm, end_time: nextDay1630pm, is_booked: false }
  });
  const availM2_3 = await prisma.availability.create({
    data: { mentor_id: mentor2.id, start_time: past4Days10am, end_time: past4Days1130am, is_booked: true }
  });

  // Mentor 4 Availabilities
  const availM4_1 = await prisma.availability.create({
    data: { mentor_id: mentor4.id, start_time: nextDay10am, end_time: nextDay1130am, is_booked: true }
  });

  // 11. Seed Bookings
  const booking1 = await prisma.booking.create({
    data: {
      mentee_id: mentee1.id,
      mentor_id: mentor1.id,
      availability_id: availM1_1.id,
      status: 'UPCOMING',
      note: 'Cần tư vấn về mô hình thiết kế Microservices và phân chia DB cho đồ án KTPM.'
    }
  });

  const booking2 = await prisma.booking.create({
    data: {
      mentee_id: mentee1.id,
      mentor_id: mentor1.id,
      availability_id: availM1_4.id,
      status: 'COMPLETED',
      note: 'Tư vấn lộ trình học tập ReactJS, Node.js và chọn đề tài đồ án tốt nghiệp.'
    }
  });

  const booking3 = await prisma.booking.create({
    data: {
      mentee_id: mentee2.id,
      mentor_id: mentor1.id,
      availability_id: availM1_5.id,
      status: 'COMPLETED',
      note: 'Hướng dẫn tối ưu câu lệnh Prisma ORM và đánh chỉ mục SQLite Database.'
    }
  });

  const booking4 = await prisma.booking.create({
    data: {
      mentee_id: mentee1.id,
      mentor_id: mentor2.id,
      availability_id: availM2_1.id,
      status: 'UPCOMING',
      note: 'Hỏi kinh nghiệm phỏng vấn và lộ trình làm chủ Spring Boot Framework.'
    }
  });

  const booking5 = await prisma.booking.create({
    data: {
      mentee_id: mentee2.id,
      mentor_id: mentor2.id,
      availability_id: availM2_3.id,
      status: 'COMPLETED',
      note: 'Review CV cá nhân và tư vấn cách xây dựng portfolio dự án Java Backend.'
    }
  });

  const booking6 = await prisma.booking.create({
    data: {
      mentee_id: mentee5.id,
      mentor_id: mentor4.id,
      availability_id: availM4_1.id,
      status: 'UPCOMING',
      note: 'Tư vấn bảo mật ứng dụng Web và rà quét lỗ hổng OWASP Top 10.'
    }
  });

  const booking7 = await prisma.booking.create({
    data: {
      mentee_id: mentee3.id,
      mentor_id: mentor1.id,
      availability_id: availM1_6.id,
      status: 'CANCELLED',
      note: 'Sinh viên bận trùng lịch thi học phần đột xuất của Khoa.'
    }
  });

  // 12. Seed Reviews for Completed Bookings
  console.log('⭐ Seeding Reviews & Ratings...');
  await prisma.review.create({
    data: {
      booking_id: booking2.id,
      mentee_id: mentee1.id,
      mentor_id: mentor1.id,
      rating: 5,
      comment: 'Mentor 1 tư vấn vô cùng tâm huyết, chi tiết và giúp em định hướng rõ ràng lộ trình làm đồ án!'
    }
  });

  await prisma.review.create({
    data: {
      booking_id: booking3.id,
      mentee_id: mentee2.id,
      mentor_id: mentor1.id,
      rating: 5,
      comment: 'Buổi tư vấn tuyệt vời, Mentor 1 chỉ ra đúng lỗi sai trong kiến trúc DB giúp em tiết kiệm rất nhiều thời gian.'
    }
  });

  await prisma.review.create({
    data: {
      booking_id: booking5.id,
      mentee_id: mentee2.id,
      mentor_id: mentor2.id,
      rating: 4,
      comment: 'Mentor 2 hướng dẫn sửa CV rất chi tiết, đưa ra nhiều lời khuyên thực tế khi đi phỏng vấn thực tập.'
    }
  });

  // Recalculate average ratings for mentors
  const avgM1 = await prisma.review.aggregate({ where: { mentor_id: mentor1.id }, _avg: { rating: true } });
  if (avgM1._avg.rating) {
    await prisma.mentorProfile.update({
      where: { userId: mentor1.id },
      data: { average_rating: Math.round(avgM1._avg.rating * 10) / 10 }
    });
  }

  const avgM2 = await prisma.review.aggregate({ where: { mentor_id: mentor2.id }, _avg: { rating: true } });
  if (avgM2._avg.rating) {
    await prisma.mentorProfile.update({
      where: { userId: mentor2.id },
      data: { average_rating: Math.round(avgM2._avg.rating * 10) / 10 }
    });
  }

  // 13. Seed Chat Messages
  console.log('💬 Seeding Chat Messages...');
  await prisma.message.createMany({
    data: [
      {
        sender_id: mentee1.id,
        receiver_id: mentor1.id,
        content: 'Em chào Mentor 1 ạ! Em vừa đăng ký lịch tư vấn sáng mai lúc 9h00 ạ.',
        created_at: new Date(now.getTime() - 2 * 3600 * 1000)
      },
      {
        sender_id: mentor1.id,
        receiver_id: mentee1.id,
        content: 'Chào em, Mentor đã nhận được thông tin lịch hẹn. Em nhớ chuẩn bị sẵn các câu hỏi về phần Microservices nhé!',
        created_at: new Date(now.getTime() - 90 * 60 * 1000)
      },
      {
        sender_id: mentee1.id,
        receiver_id: mentor1.id,
        content: 'Vâng ạ, em đã đính kèm ghi chú chi tiết trong đơn đặt lịch rồi ạ. Em cảm ơn Mentor 1!',
        created_at: new Date(now.getTime() - 60 * 60 * 1000)
      },
      {
        sender_id: mentor1.id,
        receiver_id: mentee1.id,
        content: 'Tốt lắm, sáng mai gặp em đúng giờ nhé.',
        created_at: new Date(now.getTime() - 30 * 60 * 1000)
      },
      {
        sender_id: mentee2.id,
        receiver_id: mentor1.id,
        content: 'Dạ em chào Mentor 1, Mentor có thể xem giúp em đoạn code query Prisma này được không ạ?',
        created_at: new Date(now.getTime() - 24 * 3600 * 1000)
      },
      {
        sender_id: mentor1.id,
        receiver_id: mentee2.id,
        content: 'Chào Mentee 2, em gửi đoạn code hoặc link repository qua đây cho Mentor xem nhé.',
        created_at: new Date(now.getTime() - 20 * 3600 * 1000)
      }
    ]
  });

  // 14. Seed Audit Logs for Admin View
  console.log('📝 Seeding Audit Logs...');
  await prisma.auditLog.createMany({
    data: [
      {
        userId: adminUser.id,
        action: 'APPROVE_MENTOR',
        entity: 'MentorProfile',
        entityId: mentor1.id,
        ipAddress: '127.0.0.1',
        details: 'Duyệt hồ sơ Mentor 1 thành công.'
      },
      {
        userId: adminUser.id,
        action: 'APPROVE_MENTOR',
        entity: 'MentorProfile',
        entityId: mentor2.id,
        ipAddress: '127.0.0.1',
        details: 'Duyệt hồ sơ Mentor 2 thành công.'
      },
      {
        userId: adminUser.id,
        action: 'BLOCK_USER',
        entity: 'User',
        entityId: userBlocked.id,
        ipAddress: '127.0.0.1',
        details: 'Khóa tài khoản spammer@st.phenikaa.edu.vn do vi phạm quy định gửi tin nhắn rác.'
      }
    ]
  });

  console.log('🎉 Seeding completed successfully!');
  console.log('----------------------------------------------------');
  console.log('🔑 ACCOUNTS CREATED FOR TESTING DEMO (Password: 123456):');
  console.log(' - ADMIN:            admin@st.phenikaa.edu.vn');
  console.log(' - APPROVED MENTORS: mentor@st.phenikaa.edu.vn (Mentor 1)');
  console.log('                     mentor2@st.phenikaa.edu.vn');
  console.log('                     mentor3@st.phenikaa.edu.vn');
  console.log('                     mentor4@st.phenikaa.edu.vn');
  console.log('                     mentor5@st.phenikaa.edu.vn');
  console.log(' - PENDING MENTORS:  mentor_pending1@st.phenikaa.edu.vn');
  console.log('                     mentor_pending2@st.phenikaa.edu.vn');
  console.log('                     mentor_pending3@st.phenikaa.edu.vn');
  console.log(' - REJECTED MENTOR:  mentor_rejected@st.phenikaa.edu.vn');
  console.log(' - MENTEES:          mentee@st.phenikaa.edu.vn (Mentee 1)');
  console.log('                     mentee2@st.phenikaa.edu.vn');
  console.log('                     mentee3@st.phenikaa.edu.vn');
  console.log('                     mentee4@st.phenikaa.edu.vn');
  console.log('                     mentee5@st.phenikaa.edu.vn');
  console.log(' - BLOCKED USER:     spammer@st.phenikaa.edu.vn');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
