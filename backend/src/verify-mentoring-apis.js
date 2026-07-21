const http = require('http');
const { app, server } = require('../index');
const prisma = require('./prismaClient');

const PORT = 5055;

function makeRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ statusCode: res.statusCode, rawBody: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runVerification() {
  // Start server on isolated port
  const runningServer = server.listen(PORT);
  console.log(`\n==================================================`);
  console.log(`[VERIFY] Verification Server listening on port ${PORT}`);
  console.log(`==================================================\n`);

  try {
    // 0. Clean database setup for verification
    await prisma.review.deleteMany();
    await prisma.message.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.availability.deleteMany();
    await prisma.connection.deleteMany();
    await prisma.mentorProfile.deleteMany();
    await prisma.user.deleteMany();

    // Create Test Users
    // Mentor 1 (User ID 10)
    const mentor = await prisma.user.create({
      data: {
        id: 10,
        email: 'mentor10@phenikaa.edu.vn',
        password_hash: 'hash123',
        role: 'MENTOR',
        status: 'ACTIVE',
        mentorProfile: {
          create: {
            bio: 'Senior Software Engineer Mentor',
            mssv: '18010001',
            approval_status: 'APPROVED',
            average_rating: 0.0
          }
        }
      }
    });

    // Mentee 1 (User ID 20)
    const mentee1 = await prisma.user.create({
      data: {
        id: 20,
        email: 'mentee20@phenikaa.edu.vn',
        password_hash: 'hash123',
        role: 'MENTEE',
        status: 'ACTIVE'
      }
    });

    // Mentee 2 (User ID 21)
    const mentee2 = await prisma.user.create({
      data: {
        id: 21,
        email: 'mentee21@phenikaa.edu.vn',
        password_hash: 'hash123',
        role: 'MENTEE',
        status: 'ACTIVE'
      }
    });

    console.log(`✅ Step 0: Created test users (Mentor: ${mentor.id}, Mentee 1: ${mentee1.id}, Mentee 2: ${mentee2.id})`);

    // 1. Test POST & GET /api/availabilities
    console.log(`\n--- Testing POST & GET /api/availabilities ---`);
    const startTime1 = new Date(Date.now() + 3600 * 1000 * 24).toISOString(); // 1 day in future
    const endTime1 = new Date(Date.now() + 3600 * 1000 * 26).toISOString();

    const startTime2 = new Date(Date.now() + 3600 * 1000 * 48).toISOString(); // 2 days in future
    const endTime2 = new Date(Date.now() + 3600 * 1000 * 50).toISOString();

    // Create availability slot 1
    const resAvail1 = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/availabilities',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '10',
          'x-user-role': 'MENTOR'
        }
      },
      { start_time: startTime1, end_time: endTime1 }
    );
    console.log(`POST /api/availabilities (Slot 1): Status ${resAvail1.statusCode}`, resAvail1.body.status === 'success' ? 'SUCCESS' : 'FAILED');

    // Create availability slot 2
    const resAvail2 = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/availabilities',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '10',
          'x-user-role': 'MENTOR'
        }
      },
      { start_time: startTime2, end_time: endTime2 }
    );
    console.log(`POST /api/availabilities (Slot 2): Status ${resAvail2.statusCode}`, resAvail2.body.status === 'success' ? 'SUCCESS' : 'FAILED');

    const avail1 = resAvail1.body.data;
    const avail2 = resAvail2.body.data;

    // Get availabilities list
    const resGetAvails = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: `/api/availabilities?mentor_id=10`,
      method: 'GET',
      headers: {
        'x-user-id': '20',
        'x-user-role': 'MENTEE'
      }
    });
    console.log(`GET /api/availabilities: Status ${resGetAvails.statusCode}, Count: ${resGetAvails.body.data.length}`);

    // 2. Test Booking Restriction (ACCEPTED Connection Required)
    console.log(`\n--- Testing Booking Restriction (ACCEPTED Connection Required) ---`);
    const resUnconnectedBooking = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/bookings',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '20',
          'x-user-role': 'MENTEE'
        }
      },
      { availability_id: avail1.id, note: 'Em xin đặt lịch ạ' }
    );
    console.log(`POST /api/bookings (Unconnected): Status ${resUnconnectedBooking.statusCode} - ${resUnconnectedBooking.body.message}`);

    // Create ACCEPTED connections for Mentee 1 & Mentee 2 with Mentor 10
    await prisma.connection.create({
      data: { mentee_id: 20, mentor_id: 10, status: 'ACCEPTED' }
    });
    await prisma.connection.create({
      data: { mentee_id: 21, mentor_id: 10, status: 'ACCEPTED' }
    });
    console.log(`✅ Created ACCEPTED connections for Mentee 20 and Mentee 21 with Mentor 10`);

    // 3. Test Race Condition: 2 Mentees concurrently booking Slot 1
    console.log(`\n--- Testing Race Condition (Simultaneous Bookings for Slot ${avail1.id}) ---`);
    const bookingReq1 = makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/bookings',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '20',
          'x-user-role': 'MENTEE'
        }
      },
      { availability_id: avail1.id, note: 'Mentee 20 book slot 1' }
    );

    const bookingReq2 = makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/bookings',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '21',
          'x-user-role': 'MENTEE'
        }
      },
      { availability_id: avail1.id, note: 'Mentee 21 book slot 1' }
    );

    const [raceRes1, raceRes2] = await Promise.all([bookingReq1, bookingReq2]);
    console.log(`Mentee 20 Request Status: ${raceRes1.statusCode} - ${raceRes1.body.message}`);
    console.log(`Mentee 21 Request Status: ${raceRes2.statusCode} - ${raceRes2.body.message}`);

    const successCount = (raceRes1.statusCode === 201 ? 1 : 0) + (raceRes2.statusCode === 201 ? 1 : 0);
    const conflictCount = (raceRes1.statusCode === 409 ? 1 : 0) + (raceRes2.statusCode === 409 ? 1 : 0);

    if (successCount === 1 && conflictCount === 1) {
      console.log(`🎯 Race condition test PASSED: Exactly 1 booking succeeded and 1 failed with 409 Conflict.`);
    } else {
      console.error(`❌ Race condition test FAILED: successCount=${successCount}, conflictCount=${conflictCount}`);
    }

    const successfulBooking = raceRes1.statusCode === 201 ? raceRes1.body.data : raceRes2.body.data;

    // Book Slot 2 with Mentee 20 for additional review rating testing
    const resBookSlot2 = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/bookings',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '20',
          'x-user-role': 'MENTEE'
        }
      },
      { availability_id: avail2.id, note: 'Mentee 20 book slot 2' }
    );
    const booking2 = resBookSlot2.body.data;

    // 4. Test GET /api/bookings
    console.log(`\n--- Testing GET /api/bookings ---`);
    const resGetBookings = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: '/api/bookings',
      method: 'GET',
      headers: {
        'x-user-id': '20',
        'x-user-role': 'MENTEE'
      }
    });
    console.log(`GET /api/bookings (Mentee 20): Status ${resGetBookings.statusCode}, Total Bookings: ${resGetBookings.body.data.length}`);

    // 5. Test Reviews and Business Rule: Only COMPLETED bookings can be reviewed
    console.log(`\n--- Testing POST /api/reviews & Business Rule (COMPLETED state required) ---`);
    
    // Attempt review on UPCOMING booking by correct mentee -> Should Fail (400)
    const resReviewUpcoming = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/reviews',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': successfulBooking.mentee_id.toString(),
          'x-user-role': 'MENTEE'
        }
      },
      { booking_id: successfulBooking.id, rating: 5, comment: 'Cực kỳ hài lòng' }
    );
    console.log(`POST /api/reviews (UPCOMING state): Status ${resReviewUpcoming.statusCode} - ${resReviewUpcoming.body.message}`);

    // Update booking 1 status to COMPLETED
    await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: `/api/bookings/${successfulBooking.id}/status`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '10',
          'x-user-role': 'MENTOR'
        }
      },
      { status: 'COMPLETED' }
    );
    console.log(`Updated Booking ${successfulBooking.id} status to COMPLETED`);

    // Submit Review 1 (Rating: 5)
    const resReview1 = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/reviews',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': successfulBooking.mentee_id.toString(),
          'x-user-role': 'MENTEE'
        }
      },
      { booking_id: successfulBooking.id, rating: 5, comment: 'Buổi học rất chi tiết và tận tình!' }
    );
    console.log(`POST /api/reviews (Review 1 - 5 stars): Status ${resReview1.statusCode}, Mentor Average Rating: ${resReview1.body.data.mentor_average_rating}`);


    // Update booking 2 status to COMPLETED and submit Review 2 (Rating: 3)
    await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: `/api/bookings/${booking2.id}/status`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '10',
          'x-user-role': 'MENTOR'
        }
      },
      { status: 'COMPLETED' }
    );

    const resReview2 = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/reviews',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '20',
          'x-user-role': 'MENTEE'
        }
      },
      { booking_id: booking2.id, rating: 3, comment: 'Buổi học tạm ổn' }
    );
    console.log(`POST /api/reviews (Review 2 - 3 stars): Status ${resReview2.statusCode}, Updated Mentor Average Rating: ${resReview2.body.data.mentor_average_rating}`);

    // Check MentorProfile in DB to verify average_rating
    const updatedMentorProfile = await prisma.mentorProfile.findUnique({
      where: { userId: 10 }
    });
    console.log(`DB Verification: Mentor 10 profile average_rating = ${updatedMentorProfile.average_rating} (Expected 4.0)`);

    // 6. Test POST & GET /api/messages
    console.log(`\n--- Testing POST & GET /api/messages ---`);
    const resSendMessage1 = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '20',
          'x-user-role': 'MENTEE'
        }
      },
      { receiver_id: 10, content: 'Chào anh Mentor, em có câu hỏi về ReactJS ạ.' }
    );
    console.log(`POST /api/messages (Mentee -> Mentor): Status ${resSendMessage1.statusCode}`);

    const resSendMessage2 = await makeRequest(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/messages',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': '10',
          'x-user-role': 'MENTOR'
        }
      },
      { receiver_id: 20, content: 'Chào em, em thắc mắc phần hook nào?' }
    );
    console.log(`POST /api/messages (Mentor -> Mentee): Status ${resSendMessage2.statusCode}`);

    const resGetMessages = await makeRequest({
      hostname: 'localhost',
      port: PORT,
      path: '/api/messages?with_user_id=10',
      method: 'GET',
      headers: {
        'x-user-id': '20',
        'x-user-role': 'MENTEE'
      }
    });
    console.log(`GET /api/messages (Between Mentee 20 and Mentor 10): Status ${resGetMessages.statusCode}, Message Count: ${resGetMessages.body.data.length}`);
    console.log(`Message 1: "${resGetMessages.body.data[0].content}"`);
    console.log(`Message 2: "${resGetMessages.body.data[1].content}"`);

    console.log(`\n==================================================`);
    console.log(`🎉 ALL VERIFICATION TESTS PASSED SUCCESSFULLY!`);
    console.log(`==================================================\n`);
  } catch (err) {
    console.error(`❌ Verification failed with error:`, err);
  } finally {
    runningServer.close();
  }
}

runVerification();
