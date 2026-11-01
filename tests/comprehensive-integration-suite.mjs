import fs from 'fs';
import path from 'path';

console.log('================================================================');
console.log('   TASK 5: COMPREHENSIVE INTEGRATION & CROSS-FEATURE SUITE');
console.log('================================================================');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`  [FAIL] ${message}`);
    process.exitCode = 1;
  }
}

const BASE_URL = 'http://localhost:3000';

async function runIntegrationSuite() {
  const ts = Date.now();

  // --- 1. ADMIN AUTHENTICATION ---
  console.log('\n--- 1. ADMIN CREDENTIALS & PORTAL INITIALIZATION ---');
  const adminLoginRes = await fetch(`${BASE_URL}/api/auth/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'Gifted2026', password: 'Gifted5695#' })
  });
  assert(adminLoginRes.status === 200, 'Admin login returns HTTP 200');
  const adminLoginData = await adminLoginRes.json();
  const adminToken = adminLoginData.token;
  assert(!!adminToken, 'Admin session token established');

  // --- 2. MULTI-STUDENT REGISTRATION & SESSION ISOLATION ---
  console.log('\n--- 2. STUDENT ONBOARDING & ACCOUNT ISOLATION ---');
  // Student 1: Tunde
  const tundeEmail = `tunde_${ts}@example.com`;
  const tundeRegRes = await fetch(`${BASE_URL}/api/auth/student-register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: `tunde_${ts}`,
      fullName: 'Tunde Bakare',
      email: tundeEmail,
      accountType: 'aspirant',
      targetInstitution: 'University of Ilorin',
      courseOfStudy: 'Computer Science',
      password: 'SecureTundePassword2026!'
    })
  });
  assert(tundeRegRes.status === 200, 'Tunde registered successfully (HTTP 200)');
  const tundeData = await tundeRegRes.json();
  const tundeId = tundeData.student?.id;
  const tundeToken = tundeData.token;
  assert(!!tundeId && !!tundeToken, 'Tunde session token and ID established');

  // Student 2: Ngozi
  const ngoziEmail = `ngozi_${ts}@example.com`;
  const ngoziRegRes = await fetch(`${BASE_URL}/api/auth/student-register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: `ngozi_${ts}`,
      fullName: 'Ngozi Okonjo',
      email: ngoziEmail,
      accountType: 'undergraduate',
      targetInstitution: 'University of Lagos',
      courseOfStudy: 'Medicine and Surgery',
      password: 'SecureNgoziPassword2026!'
    })
  });
  assert(ngoziRegRes.status === 200, 'Ngozi registered successfully (HTTP 200)');
  const ngoziData = await ngoziRegRes.json();
  const ngoziId = ngoziData.student?.id;
  const ngoziToken = ngoziData.token;
  assert(!!ngoziId && !!ngoziToken, 'Ngozi session token and ID established');

  // Verify brand new student has 0 orders
  const tundeInitialOrdersRes = await fetch(`${BASE_URL}/api/orders?studentId=${tundeId}&email=${encodeURIComponent(tundeEmail)}`, {
    headers: { 
      'Authorization': `Bearer ${tundeToken}`,
      'x-student-id': tundeId,
      'x-student-email': tundeEmail
    }
  });
  assert(tundeInitialOrdersRes.status === 200, 'Tunde retrieves orders (HTTP 200)');
  const tundeInitialData = await tundeInitialOrdersRes.json();
  const tundeInitialOrders = tundeInitialData.orders || [];
  assert(Array.isArray(tundeInitialOrders) && tundeInitialOrders.length === 0, 'New student starts with zero orders (no default leak)');

  // --- 3. CROSS-FEATURE JOURNEY: ORDER CREATION & SYNCHRONIZATION ---
  console.log('\n--- 3. ORDER CREATION, ADMIN PROGRESSION & STUDENT SYNC ---');
  const orderRef = `GEC-INT-${ts}`;
  const createOrderRes = await fetch(`${BASE_URL}/api/orders`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${tundeToken}`,
      'x-student-id': tundeId,
      'x-student-email': tundeEmail
    },
    body: JSON.stringify({
      serviceId: 'serv-1',
      serviceName: 'State of Origin / Local Government Identification Letter',
      serviceCategory: 'Screening Documents',
      customerName: 'Tunde Bakare',
      customerEmail: tundeEmail,
      customerPhone: '08012345678',
      whatsappNumber: '08012345678',
      stateOrInstitution: 'University of Ilorin',
      details: 'Need urgently for screening clearance',
      referenceNumber: orderRef,
      studentId: tundeId
    })
  });
  assert(createOrderRes.status === 201 || createOrderRes.status === 200, 'Order created successfully (HTTP 201/200)');
  const orderResult = await createOrderRes.json();
  const createdOrder = orderResult.order;
  assert(createdOrder?.referenceNumber === orderRef, 'Order reference stored correctly');
  assert(createdOrder?.status === 'pending', 'Initial order status is pending');

  // Admin inspects order
  const adminOrdersRes = await fetch(`${BASE_URL}/api/admin/orders`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  const adminOrdersData = await adminOrdersRes.json();
  const adminOrders = adminOrdersData.orders || [];
  const adminFoundOrder = adminOrders.find(o => o.referenceNumber === orderRef || o.id === createdOrder.id);
  assert(!!adminFoundOrder, 'Admin successfully views student order');

  // Admin updates order to processing with progress note
  const adminUpdateRes = await fetch(`${BASE_URL}/api/admin/orders/${createdOrder.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    },
    body: JSON.stringify({
      status: 'processing',
      progressNote: 'Documents submitted to LGA liaison desk for attestation'
    })
  });
  assert(adminUpdateRes.status === 200, 'Admin updates order status to processing');

  // Student checks orders and confirms synchronized update
  const tundeUpdatedOrdersRes = await fetch(`${BASE_URL}/api/orders?studentId=${tundeId}&email=${encodeURIComponent(tundeEmail)}`, {
    headers: { 
      'Authorization': `Bearer ${tundeToken}`,
      'x-student-id': tundeId,
      'x-student-email': tundeEmail
    }
  });
  const tundeUpdatedData = await tundeUpdatedOrdersRes.json();
  const tundeUpdatedOrders = tundeUpdatedData.orders || [];
  const tundeSyncedOrder = tundeUpdatedOrders.find(o => o.id === createdOrder.id);
  assert(tundeSyncedOrder?.status === 'processing', 'Student portal sees updated status: processing');
  assert(tundeSyncedOrder?.progressNote?.includes('LGA liaison desk'), 'Student portal sees updated progressNote');

  // --- 4. CROSS-FEATURE JOURNEY: STUDENT-TO-ADMIN MESSAGING ---
  console.log('\n--- 4. STUDENT-TO-ADMIN & ADMIN-TO-STUDENT MESSAGING ---');
  const studentMsgId = `msg-tunde-to-admin-${ts}`;
  const studentMsgRes = await fetch(`${BASE_URL}/api/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${tundeToken}`,
      'x-student-id': tundeId
    },
    body: JSON.stringify({
      id: studentMsgId,
      senderId: tundeId,
      receiverId: 'admin',
      content: `Hello! Inquiring regarding order ${orderRef}. How soon will it be ready?`
    })
  });
  assert(studentMsgRes.status === 201, 'Student sends message to admin (HTTP 201)');

  // Admin retrieves message
  const adminMessagesRes = await fetch(`${BASE_URL}/api/messages`, {
    headers: { 
      'Authorization': `Bearer ${adminToken}`,
      'x-admin-token': adminToken
    }
  });
  const adminMessagesData = await adminMessagesRes.json();
  const adminMessages = adminMessagesData.messages || [];
  const adminFoundMsg = adminMessages.find(m => m.id === studentMsgId);
  assert(!!adminFoundMsg, 'Admin receives student message');

  // Admin replies
  const adminReplyId = `msg-admin-reply-${ts}`;
  const adminReplyRes = await fetch(`${BASE_URL}/api/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`,
      'x-admin-token': adminToken
    },
    body: JSON.stringify({
      id: adminReplyId,
      senderId: 'admin',
      receiverId: tundeId,
      content: `Hello Tunde! Your LGA letter for order ${orderRef} is being processed and will be completed today.`
    })
  });
  assert(adminReplyRes.status === 201, 'Admin replies to student (HTTP 201)');

  // Student receives reply
  const tundeMessagesRes = await fetch(`${BASE_URL}/api/messages?studentId=${tundeId}`, {
    headers: { 
      'Authorization': `Bearer ${tundeToken}`,
      'x-student-id': tundeId
    }
  });
  const tundeMessagesData = await tundeMessagesRes.json();
  const tundeMessages = tundeMessagesData.messages || [];
  const tundeFoundReply = tundeMessages.find(m => m.id === adminReplyId);
  assert(!!tundeFoundReply, 'Student receives admin reply');

  // Student marks message as read
  const markReadRes = await fetch(`${BASE_URL}/api/messages/read`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${tundeToken}`,
      'x-student-id': tundeId
    },
    body: JSON.stringify({
      readerId: tundeId,
      senderId: 'admin'
    })
  });
  assert(markReadRes.status === 200, 'Student marks admin messages as read (HTTP 200)');

  // --- 5. VOICE NOTE INTEGRATION & BYTE-RANGE PLAYBACK ---
  console.log('\n--- 5. VOICE NOTE UPLOAD, ATTACHMENT & AUDIO RANGE STREAMING ---');
  const dummyAudio = Buffer.alloc(1024, 0x55);
  const audioBase64 = 'data:audio/webm;base64,' + dummyAudio.toString('base64');
  const vnUploadRes = await fetch(`${BASE_URL}/api/voice-notes/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${tundeToken}`,
      'x-student-id': tundeId
    },
    body: JSON.stringify({
      senderId: tundeId,
      receiverId: 'admin',
      audioData: audioBase64,
      duration: 25
    })
  });
  assert(vnUploadRes.status === 201, 'Voice note uploaded successfully (HTTP 201)');
  const vnData = await vnUploadRes.json();
  const vnId = vnData.voiceNote?.id;
  assert(!!vnId, `Voice note ID generated: ${vnId}`);

  // Test HTTP 206 Byte-Range streaming for audio scrubbing
  const audioStreamRes = await fetch(`${BASE_URL}/api/voice-notes/${vnId}`, {
    headers: {
      'Authorization': `Bearer ${tundeToken}`,
      'Range': 'bytes=0-199'
    }
  });
  assert(audioStreamRes.status === 206, 'Audio endpoint returns HTTP 206 for byte-range request');
  assert(audioStreamRes.headers.get('content-range')?.includes('bytes 0-199/'), 'Audio stream Content-Range header is correct');

  // --- 6. CRITICAL SECURITY, PRIVACY & CROSS-STUDENT SNOOPING DEFENSE ---
  console.log('\n--- 6. SECURITY & ACCESS CONTROL ISOLATION TESTS ---');
  // Ngozi tries to view Tunde's order
  const snoopOrderRes = await fetch(`${BASE_URL}/api/orders?studentId=${tundeId}&email=${encodeURIComponent(tundeEmail)}`, {
    headers: { 
      'Authorization': `Bearer ${ngoziToken}`,
      'x-student-id': ngoziId,
      'x-student-email': ngoziEmail
    }
  });
  assert(snoopOrderRes.status === 403, 'Cross-student order snooping denied with HTTP 403 Forbidden');

  // Ngozi tries to view Tunde's private messages
  const snoopMessagesRes = await fetch(`${BASE_URL}/api/messages?studentId=${tundeId}`, {
    headers: { 
      'Authorization': `Bearer ${ngoziToken}`,
      'x-student-id': ngoziId
    }
  });
  const snoopMessagesData = await snoopMessagesRes.json();
  const snoopMessages = snoopMessagesData.messages || [];
  const leakedTundeMsg = snoopMessages.find(m => m.id === studentMsgId || m.senderId === tundeId);
  assert(!leakedTundeMsg, 'Cross-student message snooping rejected (Ngozi cannot view Tunde messages)');

  // Ngozi tries to access Tunde's private voice note
  const snoopVnRes = await fetch(`${BASE_URL}/api/voice-notes/${vnId}`, {
    headers: { 'Authorization': `Bearer ${ngoziToken}` }
  });
  assert(snoopVnRes.status === 403, 'Cross-student voice note access denied with HTTP 403 Forbidden');

  // Unauthenticated access rejected
  const unauthVnRes = await fetch(`${BASE_URL}/api/voice-notes/${vnId}`);
  assert(unauthVnRes.status === 401, 'Unauthenticated voice note access denied with HTTP 401 Unauthorized');

  // --- 7. DISK PERSISTENCE AUDIT ---
  console.log('\n--- 7. DISK PERSISTENCE AUDIT ---');
  const ordersFile = path.resolve('data/server_orders.json');
  const messagesFile = path.resolve('data/server_messages.json');
  const voiceNotesDir = path.resolve('data/voice_notes');

  assert(fs.existsSync(ordersFile), 'data/server_orders.json exists on disk');
  assert(fs.existsSync(messagesFile), 'data/server_messages.json exists on disk');
  assert(fs.existsSync(voiceNotesDir), 'data/voice_notes directory exists on disk');

  const ordersJson = JSON.parse(fs.readFileSync(ordersFile, 'utf8'));
  const foundOrderInDisk = ordersJson.find(o => o.id === createdOrder.id);
  assert(!!foundOrderInDisk, 'Order is durably saved in server_orders.json');

  const messagesJson = JSON.parse(fs.readFileSync(messagesFile, 'utf8'));
  const foundMsgInDisk = messagesJson.find(m => m.id === studentMsgId);
  assert(!!foundMsgInDisk, 'Message is durably saved in server_messages.json');

  console.log('================================================================');
  console.log(`INTEGRATION SUITE: ${passedTests}/${totalTests} TESTS PASSED (${Math.round((passedTests/totalTests)*100)}%)`);
  console.log('================================================================');
}

runIntegrationSuite().catch(err => {
  console.error('Integration suite error:', err);
  process.exit(1);
});
