import http from 'http';
import fs from 'fs';
import path from 'path';

function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = [];
      res.on('data', (chunk) => data.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(data);
        const text = buffer.toString('utf8');
        let json = null;
        try {
          json = JSON.parse(text);
        } catch {}
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          buffer,
          text,
          json,
        });
      });
    });
    req.on('error', reject);
    if (body) {
      if (Buffer.isBuffer(body)) {
        req.write(body);
      } else if (typeof body === 'string') {
        req.write(body);
      } else {
        req.write(JSON.stringify(body));
      }
    }
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`  [FAIL] ${message}`);
    process.exitCode = 1;
    throw new Error(`Assertion failed: ${message}`);
  } else {
    console.log(`  [PASS] ${message}`);
  }
}

async function runVoiceNoteTests() {
  console.log('================================================================');
  console.log('   TASK 2: AUTHORITATIVE VOICE NOTE TEST SUITE');
  console.log('================================================================');

  // Step 1: Admin Login to acquire real admin token
  console.log('\n--- 1. ADMIN AUTHENTICATION ---');
  const adminLoginRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/admin-login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    { username: 'Gifted2026', password: 'Gifted5695#' }
  );
  assert(adminLoginRes.statusCode === 200, 'Admin login succeeded');
  const adminToken = adminLoginRes.json.token;
  assert(Boolean(adminToken), 'Admin token received');

  // Step 2: Register two test students for peer authorization checks
  console.log('\n--- 2. STUDENT REGISTRATION FOR CONVERSATION PRIVACY ---');
  const uniqueId = Date.now().toString(36);
  const studentARes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: `student_a_${uniqueId}`,
      password: 'StrongStudentPass123!',
      fullName: 'Student Alice',
      email: `alice_${uniqueId}@gifted.test`,
      accountType: 'aspirant',
    }
  );
  assert(studentARes.statusCode === 200, 'Student Alice registered');
  const studentA = studentARes.json.student;
  const tokenA = studentARes.json.token;

  const studentBRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: `student_b_${uniqueId}`,
      password: 'StrongStudentPass123!',
      fullName: 'Student Bob',
      email: `bob_${uniqueId}@gifted.test`,
      accountType: 'aspirant',
    }
  );
  assert(studentBRes.statusCode === 200, 'Student Bob registered');
  const studentB = studentBRes.json.student;
  const tokenB = studentBRes.json.token;

  const studentCRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: `student_c_${uniqueId}`,
      password: 'StrongStudentPass123!',
      fullName: 'Student Charlie (Snooper)',
      email: `charlie_${uniqueId}@gifted.test`,
      accountType: 'aspirant',
    }
  );
  assert(studentCRes.statusCode === 200, 'Student Charlie registered');
  const studentC = studentCRes.json.student;
  const tokenC = studentCRes.json.token;

  // Step 3: Unauthenticated Upload Rejection
  console.log('\n--- 3. UNAUTHENTICATED & SPOOFED UPLOAD REJECTION ---');
  const unauthUploadRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      senderId: 'stu-random',
      receiverId: 'admin',
      duration: 10,
      audioData: 'data:audio/webm;base64,' + Buffer.alloc(100).toString('base64'),
    }
  );
  assert(unauthUploadRes.statusCode === 401, 'Unauthenticated upload rejected with HTTP 401');

  // Spoofed senderId rejection
  const spoofedUploadRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
    },
    {
      senderId: studentB.id, // Alice attempting to spoof Bob as sender
      receiverId: 'admin',
      duration: 10,
      audioData: 'data:audio/webm;base64,' + Buffer.alloc(100).toString('base64'),
    }
  );
  assert(spoofedUploadRes.statusCode === 403, 'Spoofed senderId rejected with HTTP 403 Forbidden');

  // Step 4: Strict 10-minute (600s) maximum limit enforcement
  console.log('\n--- 4. STRICT 10-MINUTE MAXIMUM (600s) LIMIT ENFORCEMENT ---');
  const dummyAudioBase64 = 'data:audio/webm;base64,' + Buffer.alloc(200).toString('base64');

  // Exceeding limit: 601 seconds
  const overLimitRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
    },
    {
      senderId: studentA.id,
      receiverId: studentB.id,
      duration: 601,
      audioData: dummyAudioBase64,
    }
  );
  assert(overLimitRes.statusCode === 400, 'Audio > 600s rejected with HTTP 400 Bad Request');
  assert(
    overLimitRes.json?.message?.includes('10 minutes') || overLimitRes.json?.message?.includes('600s'),
    'Error message specifically identifies 10 minutes (600s) limit'
  );

  // Exactly 600 seconds (allowed)
  const exactMaxRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
    },
    {
      senderId: studentA.id,
      receiverId: studentB.id,
      duration: 600,
      audioData: dummyAudioBase64,
    }
  );
  assert(exactMaxRes.statusCode === 201, 'Audio exactly 600s allowed with HTTP 201 Created');
  assert(exactMaxRes.json?.voiceNote?.duration === 600, 'Stored duration is 600 seconds');

  // Zero and negative durations rejected
  const zeroDurationRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
    },
    {
      senderId: studentA.id,
      receiverId: studentB.id,
      duration: 0,
      audioData: dummyAudioBase64,
    }
  );
  assert(zeroDurationRes.statusCode === 400, 'Audio with duration 0 rejected with HTTP 400');

  // Step 5: Empty audio rejection & format validation
  console.log('\n--- 5. EMPTY AUDIO & FORMAT VALIDATION ---');
  const emptyAudioRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
    },
    {
      senderId: studentA.id,
      receiverId: studentB.id,
      duration: 15,
      audioData: 'data:audio/webm;base64,',
    }
  );
  assert(emptyAudioRes.statusCode === 400, 'Empty audio recording rejected with HTTP 400');

  // Step 6: Legitimate Voice Note Upload between Alice and Bob
  console.log('\n--- 6. GENUINE VOICE NOTE UPLOAD & DISK PERSISTENCE ---');
  // Create a realistic 500-byte sample audio payload
  const validAudioPayload = Buffer.alloc(512, 0x42);
  const validBase64 = 'data:audio/webm;base64,' + validAudioPayload.toString('base64');

  const uploadRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenA}`,
      },
    },
    {
      senderId: studentA.id,
      receiverId: studentB.id,
      duration: 35,
      mimeType: 'audio/webm',
      audioData: validBase64,
    }
  );
  assert(uploadRes.statusCode === 201, 'Genuine voice note upload returns HTTP 201 Created');
  const voiceNote = uploadRes.json?.voiceNote;
  assert(Boolean(voiceNote?.id), 'Voice note ID created: ' + voiceNote?.id);
  assert(voiceNote?.duration === 35, 'Voice note duration stored accurately: 35s');
  assert(voiceNote?.url === `/api/voice-notes/${voiceNote?.id}`, 'Returned access URL matches /api/voice-notes/:id');

  // Step 7: Conversation-Level Privacy & Authorization Checks
  console.log('\n--- 7. CONVERSATION-LEVEL PRIVACY & SNOOPING DEFENSE ---');
  // 7a. Unauthenticated GET denied
  const unauthGetRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: voiceNote.url,
    method: 'GET',
  });
  assert(unauthGetRes.statusCode === 401, 'Unauthenticated user denied voice note with HTTP 401');

  // 7b. Charlie (unrelated student) tries to snoop by guessing/requesting URL
  const charlieGetRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: voiceNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${tokenC}`,
    },
  });
  assert(
    charlieGetRes.statusCode === 403,
    'CRITICAL SECURITY: Unrelated student Charlie is denied access with HTTP 403 Forbidden'
  );

  // 7c. Sender (Alice) can access
  const aliceGetRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: voiceNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${tokenA}`,
    },
  });
  assert(aliceGetRes.statusCode === 200, 'Sender Alice successfully retrieves audio with HTTP 200');
  assert(aliceGetRes.buffer.length === 512, 'Retrieved audio binary size matches uploaded size (512 bytes)');
  assert(aliceGetRes.headers['content-type'].includes('audio/webm'), 'Content-Type header set to audio/webm');

  // 7d. Recipient (Bob) can access
  const bobGetRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: voiceNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${tokenB}`,
    },
  });
  assert(bobGetRes.statusCode === 200, 'Recipient Bob successfully retrieves audio with HTTP 200');
  assert(bobGetRes.buffer.length === 512, 'Recipient Bob audio size matches original payload (512 bytes)');

  // 7e. Administrator can access for moderation/support
  const adminGetRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: voiceNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  });
  assert(adminGetRes.statusCode === 200, 'Administrator authorized to access audio with HTTP 200');

  // Step 8: Byte-Range Playback / Seeking Support (HTTP 206)
  console.log('\n--- 8. HTTP 206 BYTE-RANGE AUDIO STREAMING (FOR SCRUBBING & REPLAY) ---');
  const rangeRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: voiceNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${tokenA}`,
      Range: 'bytes=0-99',
    },
  });
  assert(rangeRes.statusCode === 206, 'Byte-range request returns HTTP 206 Partial Content');
  assert(rangeRes.headers['content-range'] === 'bytes 0-99/512', 'Content-Range header correct');
  assert(rangeRes.buffer.length === 100, 'Chunk size matches requested range (100 bytes)');

  // Step 9: Replay & Non-existent Audio Handling
  console.log('\n--- 9. NON-EXISTENT & MALFORMED ID HANDLING ---');
  const notFoundRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/voice-notes/vn_nonexistent_12345',
    method: 'GET',
    headers: {
      Authorization: `Bearer ${tokenA}`,
    },
  });
  assert(notFoundRes.statusCode === 404, 'Non-existent voice note ID returns HTTP 404 Not Found');

  console.log('\n================================================================');
  console.log('VOICE NOTE SUITE: ALL TESTS PASSED SUCCESSFULLY');
  console.log('================================================================');
}

runVoiceNoteTests().catch((err) => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
