const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}/api/admin`;

async function runTests() {
  console.log('=== STARTING API VERIFICATION TESTS ===');
  let exitCode = 0;

  try {
    // Helper to log test status
    const assertResponse = (res, expectedStatus, testName, expectedMsgSubstr = '') => {
      if (res.status !== expectedStatus) {
        console.error(`❌ ${testName} FAILED: Expected status ${expectedStatus}, got ${res.status}`);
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
      const url = path.startsWith('/api/')
        ? `http://localhost:${PORT}${path}`
        : `${BASE_URL}${path}`;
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

    // Wait a brief moment for the server to be ready
    await new Promise(resolve => setTimeout(resolve, 1500));

    let majorId = null;
    let skillIds = [];

    // Test 1: GET /categories (Admin role default)
    const getCatsRes = await request('/categories');
    if (assertResponse(getCatsRes, 200, 'GET /categories (List existing)')) {
      const categories = getCatsRes.body.data;
      const majorCat = categories.find(c => c.type === 'MAJOR');
      if (majorCat) majorId = majorCat.id;
      const skillCats = categories.filter(c => c.type === 'SKILL').slice(0, 2);
      skillIds = skillCats.map(c => c.id);
    }

    // Test 2: POST /categories (Create new category)
    const newCatRes = await request('/categories', {
      method: 'POST',
      body: { name: 'Kỹ thuật phần mềm', type: 'MAJOR' }
    });
    assertResponse(newCatRes, 201, 'POST /categories (Create new)');

    // Test 3: POST /categories (Create duplicate category - should fail)
    const duplicateCatRes = await request('/categories', {
      method: 'POST',
      body: { name: 'Kỹ thuật phần mềm', type: 'MAJOR' }
    });
    assertResponse(
      duplicateCatRes, 
      400, 
      'POST /categories (Duplicate validation)', 
      'Tên danh mục này đã tồn tại, vui lòng kiểm tra lại'
    );

    let adminId = null;
    let pendingMentorId = null;

    // Test 4: GET /users (List users and pending mentors)
    const getUsersRes = await request('/users');
    if (assertResponse(getUsersRes, 200, 'GET /users')) {
      const { users, pendingMentors } = getUsersRes.body.data;
      console.log(`   Info: Total users: ${users.length}, Pending mentors: ${pendingMentors.length}`);
      
      // Dynamically locate test users
      const adminUser = users.find(u => u.role === 'ADMIN');
      if (adminUser) {
        adminId = adminUser.id;
        console.log(`   Info: Found Admin (ID: ${adminId})`);
      }
      
      const pendingMentor = pendingMentors[0];
      if (pendingMentor) {
        pendingMentorId = pendingMentor.id;
        console.log(`   Info: Found Pending Mentor (ID: ${pendingMentorId})`);
      } else {
        console.error('❌ GET /users FAILED: No pending mentor found in list');
        exitCode = 1;
      }
    }

    if (pendingMentorId && adminId) {
      // Test 5: PATCH /users/:id/approve (Approve Pending Mentor)
      const approveRes = await request(`/users/${pendingMentorId}/approve`, {
        method: 'PATCH'
      });
      assertResponse(approveRes, 200, `PATCH /users/:id/approve (Approve mentor ID ${pendingMentorId})`);

      // Test 6: Verify status is updated to ACTIVE and APPROVED in DB
      const getUsersRes2 = await request('/users');
      if (getUsersRes2.status === 200) {
        const { pendingMentors, users } = getUsersRes2.body.data;
        const isStillPending = pendingMentors.some(m => m.id === pendingMentorId);
        const mentorUser = users.find(u => u.id === pendingMentorId);
        
        if (!isStillPending && mentorUser && mentorUser.status === 'ACTIVE' && mentorUser.profile.approval_status === 'APPROVED') {
          console.log('✅ Verify approved status updates in DB PASSED');
        } else {
          console.error('❌ Verify approved status updates in DB FAILED');
          exitCode = 1;
        }
      }

      // Test 7: Prevent Admin self-blocking
      const selfBlockRes = await request(`/users/${adminId}/status`, {
        method: 'PATCH',
        headers: { 'x-user-id': adminId.toString(), 'x-user-role': 'ADMIN' },
        body: { status: 'BLOCKED' }
      });
      assertResponse(
        selfBlockRes,
        400,
        'PATCH /users/:id/status (Prevent self-blocking)',
        'Bạn không có quyền tự khóa tài khoản của chính mình'
      );

      // Test 8: Prevent blocking another admin
      // Simulating request from mock ID 99 acting as ADMIN
      const blockAdminRes = await request(`/users/${adminId}/status`, {
        method: 'PATCH',
        headers: { 'x-user-id': '99', 'x-user-role': 'ADMIN' },
        body: { status: 'BLOCKED' }
      });
      assertResponse(
        blockAdminRes,
        400,
        'PATCH /users/:id/status (Prevent admin blocking)',
        'Bạn không có quyền khóa tài khoản Quản trị viên hệ thống'
      );
    } else {
      console.error('❌ Skipping dependency tests due to missing user accounts');
      exitCode = 1;
    }

    // Test 9: Authorization enforcement (try to call with MENTEE role)
    const unauthorizedRes = await request('/users', {
      headers: { 'x-user-role': 'MENTEE' }
    });
    assertResponse(
      unauthorizedRes,
      403,
      'Role Authorization Verification (MENTEE role access denied)'
    );

    // === STEP 2 NEW API TESTS ===
    console.log('\n--- Running Step 2 Auth & Profile API Tests ---');

    // 10. POST /api/auth/register (MENTEE role)
    const regMenteeRes = await request('/api/auth/register', {
      method: 'POST',
      body: {
        email: 'mentee.test@phenikaa.edu.vn',
        password: 'password123',
        role: 'MENTEE',
        mssv: '24100999',
        bio: 'Hello world',
        phone: '0123456789'
      }
    });
    assertResponse(regMenteeRes, 201, 'POST /api/auth/register (MENTEE)');

    // 11. POST /api/auth/register (MENTOR role)
    const regMentorRes = await request('/api/auth/register', {
      method: 'POST',
      body: {
        email: 'mentor.test@phenikaa.edu.vn',
        password: 'password123',
        role: 'MENTOR',
        mssv: '24100888',
        bio: 'Hi, I am mentor',
        phone: '0987654321'
      }
    });
    if (assertResponse(regMentorRes, 201, 'POST /api/auth/register (MENTOR)')) {
      const user = regMentorRes.body.data;
      if (user.status === 'PENDING' && user.profile.approval_status === 'PENDING') {
        console.log('✅ Verify approval_status is PENDING for Mentor PASSED');
      } else {
        console.error('❌ Verify approval_status is PENDING for Mentor FAILED:', user);
        exitCode = 1;
      }
    }

    // 12. Duplicate Email Check
    const dupEmailRes = await request('/api/auth/register', {
      method: 'POST',
      body: {
        email: 'mentee.test@phenikaa.edu.vn',
        password: 'password123',
        role: 'MENTEE'
      }
    });
    assertResponse(dupEmailRes, 400, 'POST /api/auth/register (Duplicate Email Validation)', 'Email đã tồn tại trong hệ thống');

    // 13. Duplicate MSSV Check
    const dupMssvRes = await request('/api/auth/register', {
      method: 'POST',
      body: {
        email: 'another.test@phenikaa.edu.vn',
        password: 'password123',
        role: 'MENTEE',
        mssv: '24100999' // Same MSSV as mentee.test
      }
    });
    assertResponse(dupMssvRes, 400, 'POST /api/auth/register (Duplicate MSSV Validation)', 'MSSV đã tồn tại trong hệ thống');

    // 14. POST /api/auth/login (Incorrect Password)
    const loginFailRes = await request('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'mentee.test@phenikaa.edu.vn',
        password: 'wrongpassword'
      }
    });
    assertResponse(loginFailRes, 401, 'POST /api/auth/login (Incorrect Password Validation)', 'Email hoặc mật khẩu không chính xác');

    // 15. POST /api/auth/login (Success)
    let token = null;
    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'mentee.test@phenikaa.edu.vn',
        password: 'password123'
      }
    });
    if (assertResponse(loginRes, 200, 'POST /api/auth/login (Success)')) {
      token = loginRes.body.data.token;
      console.log('   Info: Logged in successfully, retrieved token');
    }

    if (token) {
      const authHeaders = { 'Authorization': `Bearer ${token}` };

      // 16. GET /api/users/profile (Retrieve Profile)
      const getProfileRes = await request('/api/users/profile', {
        headers: authHeaders
      });
      if (assertResponse(getProfileRes, 200, 'GET /api/users/profile')) {
        const profile = getProfileRes.body.data;
        if (profile.mssv === '24100999' && profile.phone === '0123456789') {
          console.log('✅ Verify profile details PASSED');
        } else {
          console.error('❌ Verify profile details FAILED:', profile);
          exitCode = 1;
        }
      }

      // 17. PUT /api/users/profile (Update profile: bio, phone, major, skills)
      const updateProfileRes = await request('/api/users/profile', {
        method: 'PUT',
        headers: authHeaders,
        body: {
          bio: 'Updated bio description',
          phone: '0909090909',
          major_id: majorId,
          skills: skillIds
        }
      });
      if (assertResponse(updateProfileRes, 200, 'PUT /api/users/profile (Success)')) {
        const profile = updateProfileRes.body.data;
        if (
          profile.bio === 'Updated bio description' &&
          profile.phone === '0909090909' &&
          profile.major_id === majorId &&
          JSON.stringify(profile.skills) === JSON.stringify(skillIds)
        ) {
          console.log('✅ Verify updated profile fields PASSED');
        } else {
          console.error('❌ Verify updated profile fields FAILED:', profile);
          exitCode = 1;
        }
      }

      // 18. PUT /api/users/profile (Invalid Major Category Type check)
      const invalidMajorRes = await request('/api/users/profile', {
        method: 'PUT',
        headers: authHeaders,
        body: {
          major_id: skillIds[0] // This is a SKILL category type, invalid for major_id
        }
      });
      assertResponse(invalidMajorRes, 400, 'PUT /api/users/profile (Invalid Major ID Type Validation)', 'Chuyên ngành chọn không hợp lệ');

      // 19. PUT /api/users/profile (Invalid Skill Category Type check)
      const invalidSkillsRes = await request('/api/users/profile', {
        method: 'PUT',
        headers: authHeaders,
        body: {
          skills: [majorId] // This is a MAJOR category type, invalid for skills
        }
      });
      assertResponse(invalidSkillsRes, 400, 'PUT /api/users/profile (Invalid Skills Type Validation)', 'Danh sách kỹ năng chọn không hợp lệ');
    }

    // 20. Forgot Password & Reset Password OTP flow
    const forgotRes = await request('/api/auth/forgot-password', {
      method: 'POST',
      body: {
        email: 'mentee.test@phenikaa.edu.vn'
      }
    });
    if (assertResponse(forgotRes, 200, 'POST /api/auth/forgot-password')) {
      // Find the OTP token in DB to mock OTP retrieval (simulating email receipt)
      const prismaClient = require('./prismaClient');
      const otpRecord = await prismaClient.otpToken.findFirst({
        where: { email: 'mentee.test@phenikaa.edu.vn' },
        orderBy: { createdAt: 'desc' }
      });

      if (otpRecord) {
        console.log(`   Info: Found OTP token in database: ${otpRecord.code}`);
        
        // 21. Reset password using the correct OTP code
        const resetRes = await request('/api/auth/reset-password', {
          method: 'POST',
          body: {
            email: 'mentee.test@phenikaa.edu.vn',
            code: otpRecord.code,
            newPassword: 'newpassword123'
          }
        });
        assertResponse(resetRes, 200, 'POST /api/auth/reset-password (Success)');

        // 22. Login with new password
        const newLoginRes = await request('/api/auth/login', {
          method: 'POST',
          body: {
            email: 'mentee.test@phenikaa.edu.vn',
            password: 'newpassword123'
          }
        });
        assertResponse(newLoginRes, 200, 'POST /api/auth/login (With New Password)');
      } else {
        console.error('❌ Failed to retrieve OTP record from DB');
        exitCode = 1;
      }
    }

  } catch (error) {
    console.error('❌ Error during testing:', error);
    exitCode = 1;
  }

  console.log('=== API VERIFICATION COMPLETED ===');
  process.exitCode = exitCode;
}

runTests();
