import http from 'http';
import fs from 'fs';
import path from 'path';
import { AuthoritativeOrderStore } from '../src/server/orderStore.js';

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          data,
          json,
        });
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runSuite() {
  console.log('================================================================');
  console.log('  TASK 1: ORDER CREATION & ADMIN-TO-STUDENT SYNC TEST SUITE     ');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${testName} - ${details}`);
      failed++;
    }
  }

  // ----------------------------------------------------
  // TEST SECTION 1: PRESERVATION OF AUTHENTIC EXISTING ORDERS
  // ----------------------------------------------------
  console.log('--- 1. PRESERVATION OF EXISTING LEGITIMATE ORDERS ---');

  // Login as admin to inspect baseline orders
  const adminLoginRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/admin-login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: 'Gifted2026',
      password: 'Gifted5695#',
    }
  );
  assert(adminLoginRes.statusCode === 200, 'Admin login succeeds');
  const adminToken = adminLoginRes.json?.token;

  // Fetch all orders via Admin API
  const allOrdersRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/admin/orders',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });

  assert(allOrdersRes.statusCode === 200, 'GET /api/admin/orders returns HTTP 200');
  const allOrders = allOrdersRes.json?.orders || [];
  assert(allOrders.length >= 4, 'Existing baseline orders (minimum 4) are preserved');

  const hasOrd1001 = allOrders.some((o) => o.id === 'ord-1001');
  const hasOrd1002 = allOrders.some((o) => o.id === 'ord-1002');
  const hasOrd1003 = allOrders.some((o) => o.id === 'ord-1003' && o.studentId === 'stu-5');
  const hasOrd1004 = allOrders.some((o) => o.id === 'ord-1004' && o.customerEmail === 'olaobanifemi@gmail.com');

  assert(hasOrd1001, 'Preserved ord-1001 (Oluwaseun Adeyemi)');
  assert(hasOrd1002, 'Preserved ord-1002 (Zainab Abubakar)');
  assert(hasOrd1003, 'Preserved ord-1003 (Victor Ezenwa, stu-5)');
  assert(hasOrd1004, 'Preserved ord-1004 (Ola Obanifemi)');

  // ----------------------------------------------------
  // TEST SECTION 2: ISSUE 1 FIX — NEW STUDENT REGISTRATION WITH ZERO ORDERS
  // ----------------------------------------------------
  console.log('\n--- 2. ISSUE 1 FIX: NEW STUDENT REGISTRATION WITH ZERO ORDERS ---');
  const uniqueStudent = `clean_student_${Date.now()}`;
  const studentEmail = `${uniqueStudent}@gifted.ng`;

  const regRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: uniqueStudent,
      password: 'SafeStudentPass2026!#',
      fullName: 'Clean New Student',
      email: studentEmail,
      accountType: 'aspirant',
    }
  );

  assert(regRes.statusCode === 200, 'New student registration returns HTTP 200');
  const newStudentId = regRes.json?.student?.id;
  const newStudentToken = regRes.json?.token;
  assert(Boolean(newStudentId), 'New student has unique studentId');
  assert(Boolean(newStudentToken), 'New student receives session token');

  // Query orders for this brand-new student
  const newStudentOrdersRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/orders?studentId=${encodeURIComponent(newStudentId)}&email=${encodeURIComponent(studentEmail)}`,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${newStudentToken}`,
      'x-student-id': newStudentId,
      'x-student-email': studentEmail,
    },
  });

  assert(newStudentOrdersRes.statusCode === 200, 'GET /api/orders returns HTTP 200 for new student');
  const newOrdersList = newStudentOrdersRes.json?.orders || [];
  assert(
    newOrdersList.length === 0,
    'CRITICAL FIX: Brand-new student has EXACTLY 0 orders upon registration (no default ord-1004)',
    `Expected 0 orders, found ${newOrdersList.length}`
  );

  // ----------------------------------------------------
  // TEST SECTION 3: GENUINE ORDER CREATION
  // ----------------------------------------------------
  console.log('\n--- 3. GENUINE ORDER CREATION BY STUDENT ---');
  const genuineOrderRef = `GEC-TEST-${Date.now()}-001`;

  const createOrderRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/orders',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newStudentToken}`,
        'x-student-id': newStudentId,
        'x-student-email': studentEmail,
      },
    },
    {
      serviceId: 'serv-1',
      serviceName: 'JAMB Change of Course & Institution Processing',
      serviceCategory: 'JAMB & CAPS Operations',
      customerName: 'Clean New Student',
      customerEmail: studentEmail,
      customerPhone: '08199998888',
      whatsappNumber: '08199998888',
      stateOrInstitution: 'Kwara State / UNILORIN',
      details: 'Change of course request to Medical Biochemistry',
      referenceNumber: genuineOrderRef,
      studentId: newStudentId,
    }
  );

  assert(
    createOrderRes.statusCode === 201 || createOrderRes.statusCode === 200,
    'POST /api/orders returns HTTP 201/200 for genuine order submission'
  );
  assert(createOrderRes.json?.success === true, 'Response confirms success: true');
  const createdOrder = createOrderRes.json?.order;
  assert(createdOrder?.referenceNumber === genuineOrderRef, 'Order reference matches generated reference');
  assert(createdOrder?.status === 'pending', 'Initial order status is "pending"');

  // Verify student orders query now shows exactly 1 order
  const studentAfterOrderRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/orders?studentId=${encodeURIComponent(newStudentId)}&email=${encodeURIComponent(studentEmail)}`,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${newStudentToken}`,
      'x-student-id': newStudentId,
      'x-student-email': studentEmail,
    },
  });

  const updatedOrdersList = studentAfterOrderRes.json?.orders || [];
  assert(updatedOrdersList.length === 1, 'Student now sees exactly 1 genuine order');
  assert(updatedOrdersList[0]?.referenceNumber === genuineOrderRef, 'Retrieved order matches genuine order');

  // ----------------------------------------------------
  // TEST SECTION 4: DUPLICATE PREVENTION & IDEMPOTENCY
  // ----------------------------------------------------
  console.log('\n--- 4. DUPLICATE PREVENTION & IDEMPOTENT ORDER SUBMISSION ---');
  const duplicateAttemptRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/orders',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newStudentToken}`,
        'x-student-id': newStudentId,
        'x-student-email': studentEmail,
      },
    },
    {
      serviceId: 'serv-1',
      serviceName: 'JAMB Change of Course & Institution Processing',
      customerName: 'Clean New Student',
      customerEmail: studentEmail,
      customerPhone: '08199998888',
      referenceNumber: genuineOrderRef, // identical reference number
      studentId: newStudentId,
    }
  );

  assert(duplicateAttemptRes.statusCode === 200, 'Duplicate submission returns HTTP 200 idempotently');
  assert(duplicateAttemptRes.json?.isDuplicate === true, 'Response identifies order as duplicate (isDuplicate: true)');

  // Verify count is STILL 1
  const studentCheckCountRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/orders?studentId=${encodeURIComponent(newStudentId)}&email=${encodeURIComponent(studentEmail)}`,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${newStudentToken}`,
      'x-student-id': newStudentId,
      'x-student-email': studentEmail,
    },
  });
  assert(
    studentCheckCountRes.json?.orders?.length === 1,
    'Duplicate prevention succeeded: order count remains exactly 1'
  );

  // ----------------------------------------------------
  // TEST SECTION 5: ISSUE 2 FIX — ADMIN UPDATES SYNCHRONIZE TO STUDENT
  // ----------------------------------------------------
  console.log('\n--- 5. ISSUE 2 FIX: ADMIN UPDATES SYNCHRONIZE TO STUDENT PORTAL ---');
  const testOrderId = createdOrder.id;
  const newStatus = 'processing';
  const progressNoteText = 'Verified WAEC grades on JAMB CAPS portal. Processing UNILORIN slip.';

  const adminUpdateRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: `/api/admin/orders/${testOrderId}`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
    },
    {
      status: newStatus,
      progressNote: progressNoteText,
    }
  );

  assert(adminUpdateRes.statusCode === 200, 'Admin PATCH /api/admin/orders/:id returns HTTP 200');
  assert(adminUpdateRes.json?.success === true, 'Admin update response confirms success: true');
  assert(adminUpdateRes.json?.order?.status === newStatus, 'Admin response reflects status: "processing"');
  assert(adminUpdateRes.json?.order?.progressNote === progressNoteText, 'Admin response reflects updated progress note');

  // Verify that the student querying their own orders IMMEDIATELY sees the admin update!
  const studentSyncCheckRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/orders?studentId=${encodeURIComponent(newStudentId)}&email=${encodeURIComponent(studentEmail)}`,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${newStudentToken}`,
      'x-student-id': newStudentId,
      'x-student-email': studentEmail,
    },
  });

  const syncedStudentOrders = studentSyncCheckRes.json?.orders || [];
  const syncedTarget = syncedStudentOrders.find((o) => o.id === testOrderId);

  assert(Boolean(syncedTarget), 'Student order is found in student orders response');
  assert(
    syncedTarget?.status === 'processing',
    'CRITICAL FIX: Student portal sees updated status "processing" set by admin'
  );
  assert(
    syncedTarget?.progressNote === progressNoteText,
    'CRITICAL FIX: Student portal sees updated progressNote set by admin'
  );

  // ----------------------------------------------------
  // TEST SECTION 6: SURVIVAL ACROSS RESTARTS & RE-LOGINS
  // ----------------------------------------------------
  console.log('\n--- 6. RESTART & RE-LOGIN PERSISTENCE ---');
  // Re-login student to obtain fresh session
  const studentReloginRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-verify-password',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      accountIdentifier: uniqueStudent,
      password: 'SafeStudentPass2026!#',
    }
  );
  assert(studentReloginRes.statusCode === 200, 'Student re-login succeeds');
  const freshStudentToken = studentReloginRes.json?.token;

  // Simulate server restart by reloading store from disk
  const diskStore = new AuthoritativeOrderStore();
  diskStore.init();
  const diskOrder = diskStore.findOrderById(testOrderId);
  assert(Boolean(diskOrder), 'Order survives and is read from data/server_orders.json disk store');
  assert(diskOrder?.status === 'processing', 'Disk order status is "processing"');
  assert(diskOrder?.progressNote === progressNoteText, 'Disk order progressNote is preserved');

  // Student queries orders with new login session
  const afterReloginRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: `/api/orders?studentId=${encodeURIComponent(newStudentId)}&email=${encodeURIComponent(studentEmail)}`,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${freshStudentToken}`,
      'x-student-id': newStudentId,
      'x-student-email': studentEmail,
    },
  });
  const reloadedOrders = afterReloginRes.json?.orders || [];
  assert(reloadedOrders[0]?.status === 'processing', 'Status remains "processing" after re-login');
  assert(reloadedOrders[0]?.progressNote === progressNoteText, 'Progress note remains intact after re-login');

  // ----------------------------------------------------
  // TEST SECTION 7: SERVER-SIDE AUTHORIZATION & CROSS-STUDENT PRIVACY
  // ----------------------------------------------------
  console.log('\n--- 7. SERVER-SIDE AUTHORIZATION & CROSS-STUDENT PRIVACY ---');
  // Student A attempts to access Victor Ezenwa's orders (stu-5)
  const crossAccessRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/orders?studentId=stu-5',
    method: 'GET',
    headers: {
      Authorization: `Bearer ${freshStudentToken}`, // Student A's token
    },
  });

  assert(
    crossAccessRes.statusCode === 403,
    'Student token attempting cross-student order snooping is denied with HTTP 403 Forbidden'
  );

  // Student token attempting to hit admin orders endpoint
  const studentHitAdminRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/admin/orders',
    method: 'GET',
    headers: {
      Authorization: `Bearer ${freshStudentToken}`,
    },
  });
  assert(
    studentHitAdminRes.statusCode === 403,
    'Student token attempting to access admin orders endpoint is denied with HTTP 403 Forbidden'
  );

  // Fabricated admin token denied
  const fakeAdminOrderRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/admin/orders',
    method: 'GET',
    headers: {
      Authorization: 'Bearer fake_admin_token_xyz',
    },
  });
  assert(
    fakeAdminOrderRes.statusCode === 401,
    'Fabricated admin token accessing orders denied with HTTP 401 Unauthorized'
  );

  // ----------------------------------------------------
  // TEST SECTION 8: FAILURE HANDLING
  // ----------------------------------------------------
  console.log('\n--- 8. ERROR & FAILURE HANDLING ---');
  // Update non-existent order
  const notFoundUpdateRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/orders/ord-non-existent-999',
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
    },
    {
      status: 'completed',
    }
  );
  assert(notFoundUpdateRes.statusCode === 404, 'Updating non-existent order returns HTTP 404 Not Found');

  // Create order with missing required fields
  const missingFieldsRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/orders',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      serviceId: 'serv-1',
      // missing serviceName, customerName, customerPhone, referenceNumber
    }
  );
  assert(missingFieldsRes.statusCode === 400, 'Order creation with missing required fields returns HTTP 400 Bad Request');

  // SUMMARY
  console.log('\n================================================================');
  console.log(`ORDER SYNCHRONIZATION TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runSuite().catch((err) => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
  process.exit(1);
});
