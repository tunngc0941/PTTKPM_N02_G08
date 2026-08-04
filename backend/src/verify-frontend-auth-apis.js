const { app } = require('../index');
const http = require('http');

const PORT = 5005;

async function runTests() {
  console.log('=== STARTING FRONTEND AUTH & PROFILE API VERIFICATION ===');
  
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(PORT, resolve));

  const BASE_URL = `http://localhost:${PORT}/api`;
  let exitCode = 0;

  const assert = (condition, msg) => {
    if (!condition) {
      console.error(`❌ FAILED: ${msg}`);
      exitCode = 1;
    } else {
      console.log(`✅ PASSED: ${msg}`);
    }
  };

  const req = async (path, method = 'GET', body = null, headers = {}) => {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      body: body ? JSON.stringify(body) : undefined
    });
    const json = await res.json();
    return { status: res.status, body: json };
  };

  try {
    // 1. Test POST /auth/register
    const testEmail = `test-user-${Date.now()}@phenikaa.edu.vn`;
    const regRes = await req('/auth/register', 'POST', {
      email: testEmail,
      password: 'password123',
      fullName: 'Nguyễn Văn Test',
      mssv: 'SV' + Date.now().toString().slice(-6),
      role: 'MENTEE'
    });
    assert(regRes.status === 201 && regRes.body.data.token, 'POST /auth/register creates user & returns JWT token');

    // 2. Test POST /auth/login
    const loginRes = await req('/auth/login', 'POST', {
      email: testEmail,
      password: 'password123'
    });
    assert(loginRes.status === 200 && loginRes.body.data.user.email === testEmail, 'POST /auth/login returns user data & token');

    // 3. Test POST /auth/forgot-password & verify-otp & reset-password
    const forgotRes = await req('/auth/forgot-password', 'POST', { email: testEmail });
    assert(forgotRes.status === 200, 'POST /auth/forgot-password succeeds');

    const prisma = require('./prismaClient');
    const otpRecord = await prisma.otpToken.findFirst({ where: { email: testEmail } });
    const otpCode = otpRecord ? otpRecord.code : '123456';

    const otpRes = await req('/auth/verify-otp', 'POST', { email: testEmail, otp: otpCode });
    assert(otpRes.status === 200, 'POST /auth/verify-otp accepts 6-digit OTP');

    const resetRes = await req('/auth/reset-password', 'POST', { email: testEmail, code: otpCode, newPassword: 'newpassword123' });
    assert(resetRes.status === 200, 'POST /auth/reset-password succeeds');

    // 5. Test GET /users/profile
    const createdUserId = regRes.body.data.user.id.toString();
    const profileRes = await req('/users/profile', 'GET', null, { 'x-user-id': createdUserId });
    assert(profileRes.status === 200 && profileRes.body.data.user, 'GET /users/profile returns current user profile & categories');

    // 6. Test PUT /users/profile
    const updateRes = await req('/users/profile', 'PUT', {
      bio: 'Tiểu sử cập nhật mới',
      mssv: '24100888',
      maxMentees: 6
    }, { 'x-user-id': createdUserId });
    assert(updateRes.status === 200 && updateRes.body.data.profile, 'PUT /users/profile updates user profile');

  } catch (err) {
    console.error('❌ Exception during tests:', err);
    exitCode = 1;
  } finally {
    server.close();
    console.log(`=== FINISHED API TESTS (Exit code: ${exitCode}) ===`);
    process.exit(exitCode);
  }
}

runTests();
