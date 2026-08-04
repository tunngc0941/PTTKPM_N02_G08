const prisma = require('./prismaClient');

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://127.0.0.1:${PORT}/api`;

async function runTests() {
  console.log('=== STARTING MATCHING & CONNECTION API VERIFICATION TESTS ===');
  let exitCode = 0;

  // Track created test ids for cleanup
  const createdUserIds = [];
  const createdConnectionIds = [];

  try {
    // Helper to log test status
    const assertResponse = (res, expectedStatus, testName, expectedMsgSubstr = '') => {
      if (res.status !== expectedStatus) {
        console.error(`❌ ${testName} FAILED: Expected status ${expectedStatus}, got ${res.status}`);
        console.error('   Response body:', res.body);
        exitCode = 1;
        return false;
      }
      if (expectedMsgSubstr && !JSON.stringify(res.body).toLowerCase().includes(expectedMsgSubstr.toLowerCase())) {
        console.error(`❌ ${testName} FAILED: Expected message to contain "${expectedMsgSubstr}", got:`, res.body);
        exitCode = 1;
        return false;
      }
      console.log(`✅ ${testName} PASSED`);
      return true;
    };

    // Helper for requests
    const request = async (path, options = {}) => {
      const url = `${BASE_URL}${path}`;
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      };
      
      const response = await fetch(url, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined
      });
      
      let body;
      try {
        body = await response.json();
      } catch (e) {
        body = null;
      }

      return { status: response.status, body };
    };

    // Wait for the dev server to start
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Get categories to link in test
    const categories = await prisma.category.findMany({});
    const cnttMajor = categories.find(c => c.name.includes('Công nghệ thông tin') && c.type === 'MAJOR') || categories.find(c => c.type === 'MAJOR');
    const skillLamViecNhom = categories.find(c => c.name.includes('Làm việc nhóm') && c.type === 'SKILL') || categories.find(c => c.type === 'SKILL');
    const skillQuanLyThoiGian = categories.find(c => c.name.includes('Quản lý thời gian') && c.type === 'SKILL') || categories.filter(c => c.type === 'SKILL')[1];

    if (!cnttMajor || !skillLamViecNhom || !skillQuanLyThoiGian) {
      throw new Error('Required seeded categories not found in database. Seed the database first.');
    }

    console.log('--- Setting up dynamic test data ---');
    const passwordHash = '$2b$10$Ep.C.j6k6T.Jk84g11yE/exz42l9x.330PZlQc1f7Q1S/PkW1pE2G';

    // 1. Create 4 active, approved mentors
    const mentorsData = [
      { email: 'test.mentor.a@phenikaa.edu.vn', mssv: 'TEST000A', maxMentees: 1 },
      { email: 'test.mentor.b@phenikaa.edu.vn', mssv: 'TEST000B', maxMentees: 3 },
      { email: 'test.mentor.c@phenikaa.edu.vn', mssv: 'TEST000C', maxMentees: 3 },
      { email: 'test.mentor.d@phenikaa.edu.vn', mssv: 'TEST000D', maxMentees: 3 }
    ];

    const mentorUsers = [];
    for (const m of mentorsData) {
      const u = await prisma.user.create({
        data: {
          email: m.email,
          password_hash: passwordHash,
          role: 'MENTOR',
          status: 'ACTIVE',
          mentorProfile: {
            create: {
              bio: `Test Bio for ${m.email}`,
              mssv: m.mssv,
              approval_status: 'APPROVED',
              maxMentees: m.maxMentees,
              majorId: cnttMajor.id,
              skills: {
                connect: [{ id: skillLamViecNhom.id }]
              }
            }
          }
        }
      });
      createdUserIds.push(u.id);
      mentorUsers.push(u);
    }

    // 2. Create 2 Mentees
    const mentee1 = await prisma.user.create({
      data: {
        email: 'test.mentee.1@phenikaa.edu.vn',
        password_hash: passwordHash,
        role: 'MENTEE',
        status: 'ACTIVE'
      }
    });
    createdUserIds.push(mentee1.id);

    const mentee2 = await prisma.user.create({
      data: {
        email: 'test.mentee.2@phenikaa.edu.vn',
        password_hash: passwordHash,
        role: 'MENTEE',
        status: 'ACTIVE'
      }
    });
    createdUserIds.push(mentee2.id);

    console.log(`Setup complete. Created ${mentorUsers.length} mentors and 2 mentees.`);

    console.log('\n--- Test Part 1: GET /api/mentors (Search & Filter) ---');

    // Test 1.1: Fetch all mentors
    const resAll = await request('/mentors', {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    if (assertResponse(resAll, 200, 'GET /api/mentors (All)')) {
      const activeMentors = resAll.body.data;
      const testMentor = activeMentors.find(m => m.email === 'test.mentor.a@phenikaa.edu.vn');
      if (testMentor && testMentor.mentorProfile.major.name === 'Công nghệ thông tin') {
        console.log('✅ Verify mentor major inclusion PASSED');
      } else {
        console.error('❌ Verify mentor major inclusion FAILED');
        exitCode = 1;
      }
    }

    // Test 1.2: Filter by major_id
    const resMajor = await request(`/mentors?major_id=${cnttMajor.id}`, {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    if (assertResponse(resMajor, 200, 'GET /api/mentors?major_id=X')) {
      const filtered = resMajor.body.data;
      const allBelong = filtered.every(m => m.mentorProfile.majorId === cnttMajor.id);
      if (allBelong && filtered.length >= 4) {
        console.log('✅ Verify major_id filter matching PASSED');
      } else {
        console.error('❌ Verify major_id filter matching FAILED');
        exitCode = 1;
      }
    }

    // Test 1.3: Filter by skill_id
    const resSkill = await request(`/mentors?skill_id=${skillLamViecNhom.id}`, {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    if (assertResponse(resSkill, 200, 'GET /api/mentors?skill_id=Y')) {
      const filtered = resSkill.body.data;
      const allHaveSkill = filtered.every(m => m.mentorProfile.skills.some(s => s.id === skillLamViecNhom.id));
      if (allHaveSkill && filtered.length >= 4) {
        console.log('✅ Verify skill_id filter matching PASSED');
      } else {
        console.error('❌ Verify skill_id filter matching FAILED');
        exitCode = 1;
      }
    }

    // Test 1.4: Search by name (email)
    const resSearchEmail = await request('/mentors?search=test.mentor.a', {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    if (assertResponse(resSearchEmail, 200, 'GET /api/mentors?search=email')) {
      const filtered = resSearchEmail.body.data;
      if (filtered.length === 1 && filtered[0].email === 'test.mentor.a@phenikaa.edu.vn') {
        console.log('✅ Verify search by email name part PASSED');
      } else {
        console.error('❌ Verify search by email name part FAILED', filtered);
        exitCode = 1;
      }
    }

    // Test 1.5: Search by MSSV
    const resSearchMssv = await request('/mentors?search=TEST000B', {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    if (assertResponse(resSearchMssv, 200, 'GET /api/mentors?search=mssv')) {
      const filtered = resSearchMssv.body.data;
      if (filtered.length === 1 && filtered[0].mentorProfile.mssv === 'TEST000B') {
        console.log('✅ Verify search by MSSV PASSED');
      } else {
        console.error('❌ Verify search by MSSV FAILED');
        exitCode = 1;
      }
    }

    console.log('\n--- Test Part 2: GET /api/mentors/:id (Mentor profile detail) ---');

    // Test 2.1: Retrieve profile detail
    const resDetail = await request(`/mentors/${mentorUsers[0].id}`, {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    if (assertResponse(resDetail, 200, 'GET /api/mentors/:id (Existing)')) {
      const data = resDetail.body.data;
      if (data.id === mentorUsers[0].id && data.mentorProfile.mssv === 'TEST000A') {
        console.log('✅ Verify mentor detail structure PASSED');
      } else {
        console.error('❌ Verify mentor detail structure FAILED');
        exitCode = 1;
      }
    }

    // Test 2.2: Retrieve profile of non-existent ID
    const resDetailNotFound = await request('/mentors/99999', {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    assertResponse(resDetailNotFound, 404, 'GET /api/mentors/:id (Not found)');

    console.log('\n--- Test Part 3: POST /api/connections/request (Send request) ---');

    // Test 3.1: Mentee 1 requests Mentor A
    const resReq1 = await request('/connections/request', {
      method: 'POST',
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' },
      body: { mentor_id: mentorUsers[0].id, message: 'Xin chào Mentor A, em muốn học nhóm.' }
    });
    if (assertResponse(resReq1, 201, 'POST /connections/request (Success)')) {
      createdConnectionIds.push(resReq1.body.data.id);
    }

    // Test 3.2: Duplicate request prevention
    const resReqDup = await request('/connections/request', {
      method: 'POST',
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' },
      body: { mentor_id: mentorUsers[0].id, message: 'Gửi lại yêu cầu.' }
    });
    assertResponse(resReqDup, 400, 'POST /connections/request (Duplicate)', 'đã gửi yêu cầu kết nối hoặc đã kết nối');

    // Test 3.3: Request limit (Mentee can only have 3 PENDING requests)
    // Mentee 1 sends 2nd request to Mentor B
    const resReq2 = await request('/connections/request', {
      method: 'POST',
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' },
      body: { mentor_id: mentorUsers[1].id, message: 'Req 2' }
    });
    if (resReq2.status === 201) createdConnectionIds.push(resReq2.body.data.id);

    // Mentee 1 sends 3rd request to Mentor C
    const resReq3 = await request('/connections/request', {
      method: 'POST',
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' },
      body: { mentor_id: mentorUsers[2].id, message: 'Req 3' }
    });
    if (resReq3.status === 201) createdConnectionIds.push(resReq3.body.data.id);

    // Mentee 1 sends 4th request to Mentor D (should trigger rule constraint)
    const resReq4 = await request('/connections/request', {
      method: 'POST',
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' },
      body: { mentor_id: mentorUsers[3].id, message: 'Req 4' }
    });
    assertResponse(resReq4, 400, 'POST /connections/request (Limit exceeded)', 'tối đa 3 yêu cầu kết nối');

    console.log('\n--- Test Part 4: GET /api/connections/my-requests (History list) ---');

    // Test 4.1: Mentee views history
    const resMenteeHistory = await request('/connections/my-requests', {
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' }
    });
    if (assertResponse(resMenteeHistory, 200, 'GET /connections/my-requests (Mentee)')) {
      const history = resMenteeHistory.body.data;
      if (history.length === 3 && history[0].mentor.email) {
        console.log('   Info: Mentee history displays mentor details');
        console.log('✅ Verify Mentee history detail listing PASSED');
      } else {
        console.error('❌ Verify Mentee history detail listing FAILED', history);
        exitCode = 1;
      }
    }

    // Test 4.2: Mentor views history
    const resMentorHistory = await request('/connections/my-requests', {
      headers: { 'x-user-id': mentorUsers[0].id.toString(), 'x-user-role': 'MENTOR' }
    });
    if (assertResponse(resMentorHistory, 200, 'GET /connections/my-requests (Mentor)')) {
      const history = resMentorHistory.body.data;
      if (history.length === 1 && history[0].mentee.email === 'test.mentee.1@phenikaa.edu.vn') {
        console.log('   Info: Mentor history displays incoming mentee details');
        console.log('✅ Verify Mentor incoming request listing PASSED');
      } else {
        console.error('❌ Verify Mentor incoming request listing FAILED', history);
        exitCode = 1;
      }
    }

    console.log('\n--- Test Part 5: PATCH /api/connections/:id/respond (Response handling) ---');
    const firstConnId = createdConnectionIds[0]; // Mentee 1 -> Mentor A (capacity limit 1)

    // Test 5.1: Respond from unauthorized role (Mentee tries to accept their own request)
    const resUnauthAccept = await request(`/connections/${firstConnId}/respond`, {
      method: 'PATCH',
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' },
      body: { status: 'ACCEPTED' }
    });
    assertResponse(resUnauthAccept, 403, 'PATCH /connections/:id/respond (Role restriction)');

    // Test 5.2: Respond from another Mentor
    const resWrongMentorAccept = await request(`/connections/${firstConnId}/respond`, {
      method: 'PATCH',
      headers: { 'x-user-id': mentorUsers[1].id.toString(), 'x-user-role': 'MENTOR' },
      body: { status: 'ACCEPTED' }
    });
    assertResponse(resWrongMentorAccept, 403, 'PATCH /connections/:id/respond (Owner restriction)', 'không có quyền phản hồi');

    // Test 5.3: Mentor A accepts request
    const resMentorAccept = await request(`/connections/${firstConnId}/respond`, {
      method: 'PATCH',
      headers: { 'x-user-id': mentorUsers[0].id.toString(), 'x-user-role': 'MENTOR' },
      body: { status: 'ACCEPTED' }
    });
    assertResponse(resMentorAccept, 200, 'PATCH /connections/:id/respond (Accept request)', 'chấp nhận');

    // Test 5.4: Verify pending requests count drops (Mentee 1 has accepted request, so only 2 remain pending)
    const resReqAfterAccept = await request('/connections/request', {
      method: 'POST',
      headers: { 'x-user-id': mentee1.id.toString(), 'x-user-role': 'MENTEE' },
      body: { mentor_id: mentorUsers[3].id, message: 'Req 4 Retry' }
    });
    if (assertResponse(resReqAfterAccept, 201, 'POST /connections/request (Successful retry after status update)')) {
      createdConnectionIds.push(resReqAfterAccept.body.data.id);
    }

    // Test 5.5: Mentor A capacity check (maxMentees = 1, current ACCEPTED count = 1. Mentor A is full!)
    // Mentee 2 tries to request Mentor A
    const resReqFull = await request('/connections/request', {
      method: 'POST',
      headers: { 'x-user-id': mentee2.id.toString(), 'x-user-role': 'MENTEE' },
      body: { mentor_id: mentorUsers[0].id, message: 'Req to full mentor' }
    });
    assertResponse(resReqFull, 400, 'POST /connections/request (Capacity limit reached on submit)', 'đã nhận đủ số lượng Mentee tối đa');

    // Test 5.6: Mentor B rejects request
    const secondConnId = createdConnectionIds[1]; // Mentee 1 -> Mentor B
    const resMentorReject = await request(`/connections/${secondConnId}/respond`, {
      method: 'PATCH',
      headers: { 'x-user-id': mentorUsers[1].id.toString(), 'x-user-role': 'MENTOR' },
      body: { status: 'REJECTED', reject_reason: 'Rất tiếc hiện tại anh không xếp được lịch trống phù hợp.' }
    });
    if (assertResponse(resMentorReject, 200, 'PATCH /connections/:id/respond (Reject request)')) {
      const data = resMentorReject.body.data;
      if (data.status === 'REJECTED' && data.reject_reason.includes('không xếp được lịch trống')) {
        console.log('✅ Verify rejection reason storage PASSED');
      } else {
        console.error('❌ Verify rejection reason storage FAILED');
        exitCode = 1;
      }
    }

  } catch (error) {
    console.error('❌ Error during testing:', error);
    exitCode = 1;
  } finally {
    console.log('\n--- Cleaning up test records ---');
    try {
      if (createdConnectionIds.length > 0) {
        await prisma.connection.deleteMany({
          where: {
            id: { in: createdConnectionIds }
          }
        });
      }
      if (createdUserIds.length > 0) {
        await prisma.user.deleteMany({
          where: {
            id: { in: createdUserIds }
          }
        });
      }
      console.log('🧹 Cleaned up all created test users and connection rows.');
    } catch (cleanupErr) {
      console.error('⚠️ Cleanup failed:', cleanupErr);
    }
  }

  console.log('=== MATCHING & CONNECTION API VERIFICATION COMPLETED ===');
  process.exitCode = exitCode;
}

runTests();
