const PORT = process.env.PORT || 5001;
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

    // Wait a brief moment for the server to be ready
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Test 1: GET /categories (Admin role default)
    const getCatsRes = await request('/categories');
    assertResponse(getCatsRes, 200, 'GET /categories (List existing)');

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
        
        if (!isStillPending && mentorUser && mentorUser.status === 'ACTIVE' && mentorUser.mentorProfile.approval_status === 'APPROVED') {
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

  } catch (error) {
    console.error('❌ Error during testing:', error);
    exitCode = 1;
  }

  console.log('=== API VERIFICATION COMPLETED ===');
  process.exitCode = exitCode;
}

runTests();
