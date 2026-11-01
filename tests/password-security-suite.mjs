import crypto from 'crypto';
import { promisify } from 'util';
import http from 'http';
import fs from 'fs';
import path from 'path';
import {
  hashPassword,
  verifyPassword,
  parseStoredHash,
  TARGET_PBKDF2_ITERATIONS,
  MIN_PBKDF2_ITERATIONS,
  MAX_PBKDF2_ITERATIONS,
  DEFAULT_HASH_ALGORITHM,
  timingSafeEqualHex,
} from '../src/lib/passwordSecurity.js';
import { AuthoritativeAccountStore } from '../src/server/accountStore.js';

const pbkdf2Async = promisify(crypto.pbkdf2);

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
  console.log('   HARDENED PASSWORD SECURITY & PRE-DEPLOYMENT TEST SUITE      ');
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
  // TEST SECTION 1: BENCHMARK PBKDF2 @ 220,000 ITERATIONS
  // ----------------------------------------------------
  console.log('--- 1. BENCHMARK: 220,000 ITERATIONS PBKDF2-HMAC-SHA512 ---');
  const benchmarkRuns = 5;
  const benchmarkTimes = [];
  const salt = crypto.randomBytes(16).toString('hex');
  const testPw = 'BenchmarkSecurityTest2026!#';

  await pbkdf2Async(testPw, salt, 1000, 64, 'sha512'); // Warm-up JIT

  for (let i = 0; i < benchmarkRuns; i++) {
    const start = process.hrtime.bigint();
    await pbkdf2Async(testPw, salt, TARGET_PBKDF2_ITERATIONS, 64, 'sha512');
    const end = process.hrtime.bigint();
    benchmarkTimes.push(Number(end - start) / 1e6);
  }

  const avgTime = benchmarkTimes.reduce((a, b) => a + b, 0) / benchmarkTimes.length;
  console.log(`  Target Iterations: ${TARGET_PBKDF2_ITERATIONS}`);
  console.log(`  Execution times (ms): ${benchmarkTimes.map((t) => t.toFixed(2)).join(', ')}`);
  console.log(`  Average Latency: ${avgTime.toFixed(2)} ms`);

  assert(
    avgTime < 500 && avgTime > 20,
    'Benchmark latency within acceptable interactive range (20ms - 500ms)',
    `Average was ${avgTime}ms`
  );

  // ----------------------------------------------------
  // TEST SECTION 2: HARDENED HASH PARSER (P1 BLOCKER RESOLUTION)
  // ----------------------------------------------------
  console.log('\n--- 2. HARDENED PASSWORD HASH PARSER SECURITY VALIDATION ---');
  const validSaltHex = crypto.randomBytes(16).toString('hex'); // 32 hex chars
  const validHashHex = crypto.randomBytes(64).toString('hex'); // 128 hex chars
  const validHashStr = `$pbkdf2-sha512$i=220000$${validSaltHex}$${validHashHex}`;

  // 2a: Valid format parse
  const parsedValid = parseStoredHash(validHashStr);
  assert(parsedValid.format === 'versioned', 'Correctly parses valid versioned hash');
  assert(parsedValid.iterations === 220000, 'Parsed iterations matches 220,000');
  assert(parsedValid.algorithm === 'pbkdf2-sha512', 'Algorithm is pbkdf2-sha512');

  // 2b: Malicious & Out-of-Bounds Iteration Counts
  console.log('  Testing iteration count bounds rejection:');
  const negativeIters = `$pbkdf2-sha512$i=-10$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(negativeIters).format === 'invalid', 'Rejects negative iteration count (-10)');

  const zeroIters = `$pbkdf2-sha512$i=0$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(zeroIters).format === 'invalid', 'Rejects zero iteration count (0)');

  const excessiveIters = `$pbkdf2-sha512$i=50000000$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(excessiveIters).format === 'invalid', 'Rejects excessive iteration count (50,000,000) defending against CPU exhaustion DoS');

  const underMinIters = `$pbkdf2-sha512$i=500$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(underMinIters).format === 'invalid', 'Rejects under-minimum iteration count (500 < 10,000)');

  const floatIters = `$pbkdf2-sha512$i=220000.5$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(floatIters).format === 'invalid', 'Rejects non-integer float iterations');

  const scientificIters = `$pbkdf2-sha512$i=2.2e5$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(scientificIters).format === 'invalid', 'Rejects scientific notation iterations');

  const nonNumericIters = `$pbkdf2-sha512$i=invalid$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(nonNumericIters).format === 'invalid', 'Rejects non-numeric iteration token');

  // 2c: Unsupported & Prohibited Algorithms
  console.log('  Testing algorithm whitelist rejection:');
  const bcryptHash = `$bcrypt$i=220000$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(bcryptHash).format === 'invalid', 'Rejects unsupported algorithm: bcrypt');

  const argon2Hash = `$argon2id$i=220000$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(argon2Hash).format === 'invalid', 'Rejects unsupported algorithm: argon2id');

  const md5Hash = `$md5$i=220000$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(md5Hash).format === 'invalid', 'Rejects unsupported algorithm: md5');

  const sha256Hash = `$pbkdf2-sha256$i=220000$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(sha256Hash).format === 'invalid', 'Rejects non-whitelisted variant: pbkdf2-sha256');

  // 2d: Malformed Delimiters & Missing/Extra Tokens
  console.log('  Testing malformed delimiters and token structure:');
  const truncatedParts = `$pbkdf2-sha512$i=220000$${validSaltHex}`;
  assert(parseStoredHash(truncatedParts).format === 'invalid', 'Rejects missing hash token');

  const extraParts = `$pbkdf2-sha512$i=220000$${validSaltHex}$${validHashHex}$extraToken`;
  assert(parseStoredHash(extraParts).format === 'invalid', 'Rejects extra unexpected token');

  const missingDollar = `pbkdf2-sha512$i=220000$${validSaltHex}$${validHashHex}`;
  assert(parseStoredHash(missingDollar).format === 'invalid', 'Rejects missing leading dollar sign');

  // 2e: Invalid Salt and Hash Lengths / Hex Encoding
  console.log('  Testing salt/hash length and hex encoding:');
  const nonHexSalt = `$pbkdf2-sha512$i=220000$ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ$${validHashHex}`;
  assert(parseStoredHash(nonHexSalt).format === 'invalid', 'Rejects non-hex salt');

  const shortSalt = `$pbkdf2-sha512$i=220000$1234abcd$${validHashHex}`;
  assert(parseStoredHash(shortSalt).format === 'invalid', 'Rejects too short salt (< 32 hex chars / 16 bytes)');

  const oddLengthSalt = `$pbkdf2-sha512$i=220000$${validSaltHex}a$${validHashHex}`;
  assert(parseStoredHash(oddLengthSalt).format === 'invalid', 'Rejects odd-length hex salt (non-byte aligned)');

  const shortHash = `$pbkdf2-sha512$i=220000$${validSaltHex}$1234abcd`;
  assert(parseStoredHash(shortHash).format === 'invalid', 'Rejects short hash (< 128 hex chars / 64 bytes)');

  const longHash = `$pbkdf2-sha512$i=220000$${validSaltHex}$${validHashHex}ff`;
  assert(parseStoredHash(longHash).format === 'invalid', 'Rejects excessive hash length (> 128 hex chars)');

  const nonHexHash = `$pbkdf2-sha512$i=220000$${validSaltHex}$${'g'.repeat(128)}`;
  assert(parseStoredHash(nonHexHash).format === 'invalid', 'Rejects non-hex hash characters');

  // 2f: Safe Exception Catching & CPU Protection
  console.log('  Testing safe exception catching and zero-CPU waste:');
  const verifyInvalidStart = Date.now();
  const v1 = await verifyPassword('anyPassword', negativeIters);
  const v2 = await verifyPassword('anyPassword', excessiveIters);
  const v3 = await verifyPassword('anyPassword', nonHexSalt);
  const v4 = await verifyPassword('anyPassword', null);
  const v5 = await verifyPassword('anyPassword', { bad: 'object' });
  const verifyInvalidDuration = Date.now() - verifyInvalidStart;

  assert(
    v1.valid === false && v2.valid === false && v3.valid === false && v4.valid === false && v5.valid === false,
    'All malformed/invalid inputs safely return valid: false'
  );
  assert(
    verifyInvalidDuration < 15,
    'Malformed/excessive inputs rejected instantaneously without CPU exhaustion',
    `Duration was ${verifyInvalidDuration}ms for 5 checks`
  );

  // ----------------------------------------------------
  // TEST SECTION 3: PERMANENT DEMO PASSWORD REMOVAL
  // ----------------------------------------------------
  console.log('\n--- 3. PERMANENT DEMO PASSWORD REMOVAL & RETIREMENT ---');

  // 3a: Verify verifyPassword directly returns DEMO_PASSWORD_RETIRED
  const demoDirectCheck = await verifyPassword('1234', '1234');
  assert(demoDirectCheck.valid === false, 'Direct authentication with demo code "1234" is rejected');
  assert(demoDirectCheck.code === 'DEMO_PASSWORD_RETIRED', 'Returns code DEMO_PASSWORD_RETIRED');
  assert(demoDirectCheck.needsRehash === false, 'Prohibits automatic rehashing of demo passwords');

  const demo2026Check = await verifyPassword('2026', '2026');
  assert(demo2026Check.valid === false, 'Direct authentication with demo code "2026" is rejected');
  assert(demo2026Check.code === 'DEMO_PASSWORD_RETIRED', 'Returns code DEMO_PASSWORD_RETIRED');

  // 3b: Authoritative Account Store Demo Code Protection
  const testStorePath = path.join(process.cwd(), 'data', `test_store_${Date.now()}.json`);
  const store = new AuthoritativeAccountStore(testStorePath);
  store.init();

  const davidDemoAttempt = await store.verifyCredentials('davidadeleke', '1234');
  assert(davidDemoAttempt.success === false, 'Store rejects authentication of "davidadeleke" using demo code 1234');
  assert(davidDemoAttempt.code === 'DEMO_PASSWORD_RETIRED', 'Store identifies demo code and returns DEMO_PASSWORD_RETIRED');

  // 3c: Protection Against Unauthorized Claiming / Password Reset Without Identity Proof
  const unauthorizedClaim = await store.setStudentPassword('davidadeleke', 'AttackerNewPassword123#');
  assert(
    unauthorizedClaim.success === false,
    'Unclaimed account rejects unverified password claiming attempt'
  );
  assert(
    unauthorizedClaim.code === 'IDENTITY_VERIFICATION_REQUIRED',
    'Returns IDENTITY_VERIFICATION_REQUIRED when claiming without verified identity'
  );

  // 3d: Verified Identity (Google Sign-In) Claiming Allowed
  const verifiedClaim = await store.setStudentPassword('davidadeleke', 'SecureDavidNewPassword2026!', {
    verifiedEmail: 'david.adeleke@gmail.com', // registered email for David Adeleke
  });
  assert(verifiedClaim.success === true, 'Verified student (via email match) successfully sets secure password');
  assert(verifiedClaim.student.hasDefaultPassword === false, 'hasDefaultPassword flag is cleared');
  assert(verifiedClaim.student.credentialStatus === 'active', 'credentialStatus is now active');

  // 3e: Newly Set Password Works with 220,000 Iterations
  const davidNewLogin = await store.verifyCredentials('davidadeleke', 'SecureDavidNewPassword2026!');
  assert(davidNewLogin.success === true, 'David Adeleke successfully logs in with new verified password');

  // ----------------------------------------------------
  // TEST SECTION 4: DURABLE SERVER-SIDE ACCOUNT STORAGE & RESTART DURABILITY
  // ----------------------------------------------------
  console.log('\n--- 4. DURABLE SERVER-SIDE STORAGE & RESTART PERSISTENCE ---');

  // 4a: Register new student in store
  const newRegUsername = `student_durability_${Date.now()}`;
  const newRegPassword = 'StrongDurablePass2026!#';
  const regResult = await store.registerStudent({
    username: newRegUsername,
    password: newRegPassword,
    fullName: 'Durability Test Student',
    email: `${newRegUsername}@gifted.ng`,
    accountType: 'aspirant',
  });

  assert(regResult.student.username === newRegUsername, 'Student successfully registered in store');
  assert(!('passwordHash' in regResult.student), 'Password hash is strictly omitted from returned student record');

  // 4b: Simulate Server Restart: Create completely fresh store instance pointing to same file
  const restartedStore = new AuthoritativeAccountStore(testStorePath);
  restartedStore.init();

  const restartedFind = restartedStore.findByUsername(newRegUsername);
  assert(Boolean(restartedFind), 'Registered student record survives simulated server restart');
  assert(!('passwordHash' in (restartedFind || {})), 'Sanitized student record has no passwordHash');

  // 4c: Authenticate after restart
  const restartAuth = await restartedStore.verifyCredentials(newRegUsername, newRegPassword);
  assert(restartAuth.success === true, 'Student can authenticate successfully after server restart');

  // 4d: Clean up test store file
  try {
    if (fs.existsSync(testStorePath)) fs.unlinkSync(testStorePath);
  } catch {}

  // ----------------------------------------------------
  // TEST SECTION 5: LIVE BACKEND API INTEGRATION (PORT 3000)
  // ----------------------------------------------------
  console.log('\n--- 5. LIVE BACKEND HTTP API ENDPOINTS VERIFICATION ---');

  // 5a: Student Registration via API
  const apiTestUser = `api_user_${Date.now()}`;
  const apiTestPass = 'SuperSecurePass2026!$';

  const regApiRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      username: apiTestUser,
      password: apiTestPass,
      fullName: 'API Registered Student',
      accountType: 'undergraduate',
    }
  );

  assert(regApiRes.statusCode === 200, 'POST /api/auth/student-register returns HTTP 200');
  assert(!regApiRes.data.includes(apiTestPass), 'Plaintext password is never leaked in response');
  assert(!('passwordHash' in (regApiRes.json?.student || {})), 'passwordHash is omitted from API response');

  // 5b: Student Login via API
  const loginApiRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-verify-password',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      accountIdentifier: apiTestUser,
      password: apiTestPass,
    }
  );

  assert(loginApiRes.statusCode === 200, 'POST /api/auth/student-verify-password returns HTTP 200 for correct credentials');
  assert(loginApiRes.json?.success === true, 'Login response confirms successful authentication');
  assert(!loginApiRes.data.includes('passwordHash'), 'No passwordHash in login response payload');

  // 5c: Failed Login with Wrong Password
  const failApiRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-verify-password',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      accountIdentifier: apiTestUser,
      password: 'TotallyWrongPassword999!',
    }
  );

  assert(failApiRes.statusCode === 401, 'Wrong password returns HTTP 401');
  assert(failApiRes.json?.message === 'Invalid credentials', 'Generic authentication failure message returned');

  // 5d: Unclaimed Account Login with Retired Demo Password Returns HTTP 403
  const demoApiRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-verify-password',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      accountIdentifier: 'ibrahimfarouq',
      password: '1234',
    }
  );

  assert(demoApiRes.statusCode === 403, 'Login with retired demo password "1234" returns HTTP 403 Forbidden');
  assert(demoApiRes.json?.code === 'DEMO_PASSWORD_RETIRED', 'Response code is DEMO_PASSWORD_RETIRED');

  // 5e: Unverified Setup Password Attempt Returns HTTP 403
  const unverifiedSetupRes = await request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/student-setup-password',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    },
    {
      accountIdentifier: 'ibrahimfarouq',
      newPassword: 'AttackerNewPassword123#',
    }
  );

  assert(unverifiedSetupRes.statusCode === 403, 'Unverified setup password returns HTTP 403 Forbidden');
  assert(unverifiedSetupRes.json?.code === 'IDENTITY_VERIFICATION_REQUIRED', 'Response requires identity verification');

  // ----------------------------------------------------
  // TEST SECTION 6: RATE LIMITING INTEGRATION
  // ----------------------------------------------------
  console.log('\n--- 6. SERVER-SIDE RATE LIMITING INTEGRATION ---');
  const probeIdentifier = `rate_probe_${Date.now()}`;
  let rateLimited = false;
  let retryAfterHeader = null;

  for (let attempt = 1; attempt <= 6; attempt++) {
    const res = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/student-verify-password',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        accountIdentifier: probeIdentifier,
        password: 'wrong_password_probe',
      }
    );

    if (res.statusCode === 429) {
      rateLimited = true;
      retryAfterHeader = res.headers['retry-after'];
      break;
    }
  }

  assert(rateLimited === true, 'Repeated failed login attempts trigger HTTP 429');
  assert(Boolean(retryAfterHeader), '429 response contains Retry-After header');

  // ----------------------------------------------------
  // TEST SECTION 7: CONCURRENT LOGINS (NON-BLOCKING)
  // ----------------------------------------------------
  console.log('\n--- 7. CONCURRENT ASYNC LOGINS (NON-BLOCKING) ---');
  const concurrentCount = 5;
  const startCon = Date.now();
  const promises = [];
  for (let c = 0; c < concurrentCount; c++) {
    promises.push(
      request(
        {
          hostname: 'localhost',
          port: 3000,
          path: '/api/auth/student-verify-password',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
        {
          accountIdentifier: apiTestUser,
          password: apiTestPass,
        }
      )
    );
  }
  const conResults = await Promise.all(promises);
  const totalConTime = Date.now() - startCon;
  console.log(`  ${concurrentCount} concurrent logins completed in ${totalConTime} ms`);
  assert(
    conResults.every((r) => r.statusCode === 200),
    'All concurrent login requests return HTTP 200'
  );

  // ----------------------------------------------------
  // TEST SECTION 8: ADMIN ACCESS PROTECTION (NO CREDENTIAL LEAKAGE)
  // ----------------------------------------------------
  console.log('\n--- 8. ADMIN API STUDENT LISTING CREDENTIAL PRIVACY ---');
  // 8a: Fabricated admin token rejected
  const fakeAdminRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/admin/students',
    method: 'GET',
    headers: { Authorization: 'Bearer gec_admin_auth_fake_token_12345' },
  });
  assert(fakeAdminRes.statusCode === 401, 'Fabricated admin token rejected with HTTP 401');

  // 8b: Legitimate admin login and student fetching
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
  assert(adminLoginRes.statusCode === 200, 'Valid admin login succeeds');
  const adminToken = adminLoginRes.json?.token;

  const adminStudentsRes = await request({
    hostname: 'localhost',
    port: 3000,
    path: '/api/admin/students',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(adminStudentsRes.statusCode === 200, 'Admin can list students');
  const studentsList = adminStudentsRes.json?.students || [];
  const anyHashesInAdminList = studentsList.some((s) => 'passwordHash' in s);
  assert(!anyHashesInAdminList, 'Admin students list strictly omits all password hashes');

  // SUMMARY
  console.log('\n================================================================');
  console.log(`TEST SUITE RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runSuite().catch((err) => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
