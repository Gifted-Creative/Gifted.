import http from 'http';
import fs from 'fs';
import path from 'path';
import { AuthoritativeMessageStore } from '../src/server/messageStore.js';
import { AuthoritativeVoiceNoteStore } from '../src/server/voiceNoteStore.js';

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

async function runE2EDeliverySuite() {
  console.log('================================================================');
  console.log('   TASK 2: END-TO-END VOICE NOTE DELIVERY & PERSISTENCE SUITE');
  console.log('================================================================');

  const uniqueSuffix = Date.now().toString(36);

  // Step 1: Admin Login
  console.log('\n--- 1. ADMIN DESK AUTHENTICATION ---');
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
  assert(Boolean(adminToken), 'Admin session token established');

  // Step 2: Register Participants for Separate Browser Sessions
  console.log('\n--- 2. MULTI-USER REGISTRATION (ALICE, BOB, CHARLIE) ---');
  // Student Alice (Sender)
  const regAlice = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: `alice_${uniqueSuffix}`,
      password: 'AliceStrongPassword123!',
      fullName: 'Alice Adeleke',
      email: `alice_${uniqueSuffix}@gifted.test`,
      accountType: 'aspirant',
    }
  );
  assert(regAlice.statusCode === 200, 'Alice registered successfully');
  const aliceId = regAlice.json.student.id;
  const aliceToken = regAlice.json.token;

  // Student Bob (Intended Recipient)
  const regBob = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: `bob_${uniqueSuffix}`,
      password: 'BobStrongPassword123!',
      fullName: 'Bob Balogun',
      email: `bob_${uniqueSuffix}@gifted.test`,
      accountType: 'undergraduate',
    }
  );
  assert(regBob.statusCode === 200, 'Bob registered successfully');
  const bobId = regBob.json.student.id;
  const bobToken = regBob.json.token;

  // Student Charlie (Unrelated Snooper)
  const regCharlie = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: `charlie_${uniqueSuffix}`,
      password: 'CharlieStrongPassword123!',
      fullName: 'Charlie Chukwu',
      email: `charlie_${uniqueSuffix}@gifted.test`,
      accountType: 'aspirant',
    }
  );
  assert(regCharlie.statusCode === 200, 'Charlie registered successfully');
  const charlieId = regCharlie.json.student.id;
  const charlieToken = regCharlie.json.token;

  // Step 3: Recording & Uploading Voice Note by Alice
  console.log('\n--- 3. ALICE RECORDS & UPLOADS 45s VOICE NOTE ---');
  const audioSampleBuffer = Buffer.alloc(1024, 0x5a); // 1 KB sample audio
  const audioBase64 = 'data:audio/webm;base64,' + audioSampleBuffer.toString('base64');

  const uploadRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/voice-notes/upload',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`,
      },
    },
    {
      senderId: aliceId,
      receiverId: bobId,
      duration: 45,
      mimeType: 'audio/webm',
      audioData: audioBase64,
    }
  );
  assert(uploadRes.statusCode === 201, 'Voice note upload returns HTTP 201 Created');
  const uploadedNote = uploadRes.json.voiceNote;
  assert(Boolean(uploadedNote.id), 'Cryptographic ID generated: ' + uploadedNote.id);
  assert(uploadedNote.duration === 45, 'Duration verified at 45 seconds');
  assert(uploadedNote.url === `/api/voice-notes/${uploadedNote.id}`, 'Authoritative playback URL assigned');

  // Step 4: Message Creation & Backend Persistence
  console.log('\n--- 4. ALICE SENDS VOICE NOTE MESSAGE (AUTHORITATIVE BACKEND PERSISTENCE) ---');
  const messagePayload = {
    id: `msg-vn-${uniqueSuffix}`,
    senderId: aliceId,
    receiverId: bobId,
    content: '🎙️ Voice note regarding UNILORIN Post-UTME screening syllabus',
    isVoiceNote: true,
    voiceNoteDuration: 45,
    attachments: [
      {
        type: 'audio',
        url: uploadedNote.url,
        name: 'Voice Note (45s)',
        duration: 45,
      },
    ],
  };

  const createMsgRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${aliceToken}`,
      },
    },
    messagePayload
  );
  assert(createMsgRes.statusCode === 201, 'POST /api/messages returns HTTP 201 Created');
  assert(createMsgRes.json.success === true, 'Server confirms message persisted');
  assert(createMsgRes.json.message.isVoiceNote === true, 'Message marked as isVoiceNote: true');
  assert(
    createMsgRes.json.message.attachments[0].url === uploadedNote.url,
    'Message attachment URL matches uploaded voice note'
  );

  // Verify disk persistence in data/server_messages.json
  const serverMessagesRaw = fs.readFileSync(path.join(process.cwd(), 'data', 'server_messages.json'), 'utf8');
  assert(
    serverMessagesRaw.includes(messagePayload.id),
    'CRITICAL VERIFICATION: Message reference is persisted on disk in data/server_messages.json (not just localStorage)'
  );

  // Step 5: Recipient Bob in Separate Browser Session
  console.log('\n--- 5. BOB OPENS ACCOUNT IN SEPARATE BROWSER SESSION & RECEIVES NOTE ---');
  const bobFetchRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/messages',
    method: 'GET',
    headers: {
      Authorization: `Bearer ${bobToken}`,
    },
  });
  assert(bobFetchRes.statusCode === 200, 'Bob fetches messages with HTTP 200');
  const bobMessages = bobFetchRes.json.messages;
  const receivedNoteMsg = bobMessages.find((m) => m.id === messagePayload.id);
  assert(Boolean(receivedNoteMsg), 'RECIPIENT DELIVERY: Bob receives Alice’s voice note in separate session');
  assert(receivedNoteMsg.isVoiceNote === true, 'Bob sees message is a voice note');
  assert(receivedNoteMsg.voiceNoteDuration === 45, 'Bob sees accurate duration of 45s');
  assert(receivedNoteMsg.attachments?.[0]?.url === uploadedNote.url, 'Bob has valid attachment audio URL');

  // Step 6: Recipient Bob Plays Voice Note & Tests Seeking
  console.log('\n--- 6. BOB PLAYS AUDIO & TESTS SEEKING/SCRUBBING ---');
  const bobAudioRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: uploadedNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${bobToken}`,
    },
  });
  assert(bobAudioRes.statusCode === 200, 'Bob plays audio stream with HTTP 200');
  assert(bobAudioRes.buffer.length === 1024, 'Bob receives complete 1024-byte audio file');
  assert(bobAudioRes.headers['content-type'].includes('audio/webm'), 'Content-Type header correct');

  // Test HTTP 206 Seeking (Scrubbing audio)
  const bobSeekRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: uploadedNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${bobToken}`,
      Range: 'bytes=100-299',
    },
  });
  assert(bobSeekRes.statusCode === 206, 'Bob scrubs audio with HTTP 206 Partial Content');
  assert(bobSeekRes.buffer.length === 200, 'Scrubbed byte chunk matches requested range (200 bytes)');

  // Step 7: Bob Signs Out and Re-authenticates (Fresh Session)
  console.log('\n--- 7. BOB SIGNS OUT, LOGS IN ANEW & VERIFIES PERSISTENCE ---');
  const bobReLogin = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-verify-password',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      accountIdentifier: `bob_${uniqueSuffix}`,
      password: 'BobStrongPassword123!',
    }
  );
  assert(bobReLogin.statusCode === 200, 'Bob logs in again after sign-out');
  const freshBobToken = bobReLogin.json.token;

  const bobFreshFetch = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/messages',
    method: 'GET',
    headers: {
      Authorization: `Bearer ${freshBobToken}`,
    },
  });
  const reloadedMsg = bobFreshFetch.json.messages.find((m) => m.id === messagePayload.id);
  assert(Boolean(reloadedMsg), 'PERSISTENCE: Voice note is preserved and delivered after re-login');

  const reloadedAudioRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: uploadedNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${freshBobToken}`,
    },
  });
  assert(reloadedAudioRes.statusCode === 200, 'Audio continues to play successfully in new session');

  // Step 8: Simulated Server Restart Persistence
  console.log('\n--- 8. SIMULATED BACKEND RESTART PERSISTENCE ---');
  // Re-instantiate stores from disk
  const freshMsgStore = new AuthoritativeMessageStore();
  freshMsgStore.init();
  const restartedMessages = freshMsgStore.getMessagesForUser({ studentId: bobId });
  const restartedNote = restartedMessages.find((m) => m.id === messagePayload.id);
  assert(Boolean(restartedNote), 'Message store survives simulated restart from disk');

  const freshVoiceStore = new AuthoritativeVoiceNoteStore();
  freshVoiceStore.init();
  const restartedRecord = freshVoiceStore.getVoiceNote(uploadedNote.id);
  assert(Boolean(restartedRecord), 'Voice note metadata survives simulated restart from disk');
  const filePath = freshVoiceStore.getFilePath(restartedRecord);
  assert(fs.existsSync(filePath), 'Voice note binary audio file exists on disk after simulated restart');

  // Step 9: Privacy Defense against Unrelated Student (Charlie)
  console.log('\n--- 9. SNOOPING DEFENSE AGAINST UNRELATED STUDENT (CHARLIE) ---');
  // Charlie attempts to view messages
  const charlieMessagesRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/messages',
    method: 'GET',
    headers: {
      Authorization: `Bearer ${charlieToken}`,
    },
  });
  assert(charlieMessagesRes.statusCode === 200, 'Charlie requests messages with HTTP 200');
  const charlieSeesAliceMsg = charlieMessagesRes.json.messages.some((m) => m.id === messagePayload.id);
  assert(!charlieSeesAliceMsg, 'CRITICAL PRIVACY: Charlie cannot see Alice & Bob’s private messages');

  // Charlie attempts to fetch Alice & Bob's voice note audio by guessing/learning ID
  const charlieAudioRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: uploadedNote.url,
    method: 'GET',
    headers: {
      Authorization: `Bearer ${charlieToken}`,
    },
  });
  assert(
    charlieAudioRes.statusCode === 403,
    'CRITICAL SECURITY: Charlie is rejected with HTTP 403 Forbidden when requesting private voice note'
  );

  // Unauthenticated user attempting to fetch audio
  const unauthAudioRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: uploadedNote.url,
    method: 'GET',
  });
  assert(unauthAudioRes.statusCode === 401, 'Unauthenticated visitor rejected with HTTP 401 Unauthorized');

  console.log('\n================================================================');
  console.log('E2E DELIVERY & PERSISTENCE SUITE: ALL TESTS PASSED (100%)');
  console.log('================================================================');
}

runE2EDeliverySuite().catch((err) => {
  console.error('E2E Test Suite failed:', err);
  process.exit(1);
});
