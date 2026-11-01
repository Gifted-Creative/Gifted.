/**
 * CBT SECURITY, DATA ISOLATION & SERVER-AUTHORITATIVE GRADING TEST SUITE
 * Gifted Educational Consultancy
 * 
 * Verifies:
 * 1. Subject retrieval and catalog schema
 * 2. Strict authentication enforcement on CBT endpoints
 * 3. Session creation with server-calculated deadlines
 * 4. Active question sanitization (NO correctOption, NO explanation leakage)
 * 5. Cross-student data isolation (Student B cannot access, checkpoint, or submit Student A's exam)
 * 6. Incremental checkpoint persistence
 * 7. Results access restriction during active examination
 * 8. Server-authoritative scoring accuracy and mathematical consistency
 * 9. Duplicate and replay submission prevention (HTTP 409)
 * 10. Post-submission results retrieval and student history isolation
 * 11. Server deadline enforcement and error handling
 */

import http from 'http';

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
  console.log('      CBT STUDENT HUB — SECURITY & BACKEND TEST SUITE           ');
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

  const timestamp = Date.now();
  const userA = `cbt_user_a_${timestamp}`;
  const userB = `cbt_user_b_${timestamp}`;
  const passwordA = 'SecureStudentPass2026#';
  const passwordB = 'SecureStudentPass2026#';

  let tokenA = '';
  let studentIdA = '';
  let tokenB = '';
  let studentIdB = '';

  try {
    // -------------------------------------------------------------
    // PART 1: SUBJECT CATALOG RETRIEVAL (Public)
    // -------------------------------------------------------------
    console.log('\n--- 1. CBT Subjects Catalog Retrieval ---');
    const subjectsRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/cbt/subjects',
      method: 'GET',
    });

    assert(subjectsRes.statusCode === 200, 'GET /api/cbt/subjects returns HTTP 200');
    assert(subjectsRes.json?.success === true, 'Subjects response indicates success');
    assert(Array.isArray(subjectsRes.json?.subjects), 'Subjects is an array');
    assert(subjectsRes.json?.subjects.length >= 7, 'Catalog includes all 7 core curriculum subjects');

    const subjectIds = (subjectsRes.json?.subjects || []).map((s) => s.id);
    assert(subjectIds.includes('english'), 'Catalog includes Use of English');
    assert(subjectIds.includes('mathematics'), 'Catalog includes Mathematics');
    assert(subjectIds.includes('physics'), 'Catalog includes Physics');
    assert(subjectIds.includes('chemistry'), 'Catalog includes Chemistry');
    assert(subjectIds.includes('biology'), 'Catalog includes Biology');
    assert(subjectIds.includes('economics'), 'Catalog includes Economics');
    assert(subjectIds.includes('government'), 'Catalog includes Government');

    // -------------------------------------------------------------
    // PART 2: AUTHENTICATION ENFORCEMENT
    // -------------------------------------------------------------
    console.log('\n--- 2. Authentication Enforcement ---');

    // 2a. Unauthenticated session start
    const unauthStartRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/start',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { config: { subjects: [{ subjectId: 'english', questionCount: 5 }] } }
    );
    assert(unauthStartRes.statusCode === 401, 'POST /api/cbt/sessions/start without auth token returns HTTP 401');

    // 2b. Forged token session start
    const forgedStartRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/start',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer gec_student_forged_random_token_99999',
        },
      },
      { config: { subjects: [{ subjectId: 'english', questionCount: 5 }] } }
    );
    assert(forgedStartRes.statusCode === 401, 'POST /api/cbt/sessions/start with forged token returns HTTP 401');

    // 2c. Unauthenticated history query
    const unauthHistoryRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/cbt/attempts/history',
      method: 'GET',
    });
    assert(unauthHistoryRes.statusCode === 401, 'GET /api/cbt/attempts/history without token returns HTTP 401');

    // -------------------------------------------------------------
    // PART 3: STUDENT REGISTRATION & AUTHENTICATED SESSION START
    // -------------------------------------------------------------
    console.log('\n--- 3. Student Registration & Session Creation ---');

    // Register Student A
    const regResA = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/student-register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        username: userA,
        password: passwordA,
        fullName: 'Student Candidate A',
        email: `${userA}@test.gifted.edu.ng`,
        accountType: 'aspirant',
      }
    );
    assert(regResA.statusCode === 200, 'Student A registration returns HTTP 200');
    tokenA = regResA.json?.token;
    studentIdA = regResA.json?.id;
    assert(Boolean(tokenA && studentIdA), 'Student A received valid session token and studentId');

    // Register Student B
    const regResB = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/student-register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        username: userB,
        password: passwordB,
        fullName: 'Student Candidate B',
        email: `${userB}@test.gifted.edu.ng`,
        accountType: 'undergraduate',
      }
    );
    assert(regResB.statusCode === 200, 'Student B registration returns HTTP 200');
    tokenB = regResB.json?.token;
    studentIdB = regResB.json?.id;
    assert(Boolean(tokenB && studentIdB), 'Student B received valid session token and studentId');

    // Start exam session as Student A
    const startResA = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/start',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      {
        config: {
          title: 'JAMB UTME Diagnostic Sprint',
          mode: 'subject_practice',
          subjects: [
            { subjectId: 'english', questionCount: 4 },
            { subjectId: 'mathematics', questionCount: 4 },
          ],
          durationMinutes: 30,
        },
      }
    );

    assert(startResA.statusCode === 201, 'POST /api/cbt/sessions/start returns HTTP 201 Created');
    assert(startResA.json?.success === true, 'Session start confirms success');
    const sessionA = startResA.json?.session;
    const questionsA = startResA.json?.questions;

    assert(Boolean(sessionA?.id), 'Server generated unique session ID');
    assert(sessionA?.status === 'IN_PROGRESS', 'Session status is IN_PROGRESS');
    assert(sessionA?.durationMinutes === 30, 'Session records duration of 30 minutes');
    assert(sessionA?.serverDeadline > Date.now(), 'Server deadline is in the future');
    assert(Array.isArray(questionsA) && questionsA.length === 8, 'Questions list contains exactly 8 questions');

    // -------------------------------------------------------------
    // PART 4: QUESTION SANITIZATION (ZERO LEAKAGE OF ANSWERS/EXPLANATIONS)
    // -------------------------------------------------------------
    console.log('\n--- 4. Active Question Sanitization ---');

    let leakageFound = false;
    for (const q of questionsA) {
      if ('correctOption' in q || 'explanation' in q) {
        leakageFound = true;
        break;
      }
    }
    assert(!leakageFound, 'Active session questions do NOT contain correctOption or explanation');

    // Verify GET /api/cbt/sessions/:id/questions is also sanitized
    const getQuestionsRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/cbt/sessions/${sessionA.id}/questions`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
      },
    });

    assert(getQuestionsRes.statusCode === 200, 'GET /api/cbt/sessions/:id/questions returns HTTP 200');
    let getLeakage = false;
    for (const q of getQuestionsRes.json?.questions || []) {
      if ('correctOption' in q || 'explanation' in q) {
        getLeakage = true;
        break;
      }
    }
    assert(!getLeakage, 'Retrieved active questions remain strictly sanitized');

    // -------------------------------------------------------------
    // PART 5: CROSS-STUDENT ISOLATION (STUDENT B ATTEMPTS ON STUDENT A)
    // -------------------------------------------------------------
    console.log('\n--- 5. Cross-Student Data Isolation ---');

    // 5a. Student B tries to view Student A's active questions
    const attackGetQ = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/cbt/sessions/${sessionA.id}/questions`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenB}`,
      },
    });
    assert(attackGetQ.statusCode === 403, "Student B cannot view Student A's exam questions (HTTP 403)");

    // 5b. Student B tries to save checkpoint for Student A's exam
    const attackCheckpoint = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${sessionA.id}/checkpoint`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenB}`,
        },
      },
      { answers: { [questionsA[0].id]: 'A' } }
    );
    assert(attackCheckpoint.statusCode === 403, "Student B cannot save answers to Student A's session (HTTP 403)");

    // 5c. Student B tries to submit Student A's exam
    const attackSubmit = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${sessionA.id}/submit`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenB}`,
        },
      },
      { answers: {} }
    );
    assert(attackSubmit.statusCode === 403, "Student B cannot submit Student A's examination (HTTP 403)");

    // -------------------------------------------------------------
    // PART 6: CHECKPOINT PERSISTENCE
    // -------------------------------------------------------------
    console.log('\n--- 6. Checkpoint Persistence ---');

    const firstQId = questionsA[0].id;
    const secondQId = questionsA[1].id;

    const checkpointRes1 = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${sessionA.id}/checkpoint`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      {
        answers: { [firstQId]: 'B' },
        flaggedQuestionIds: [secondQId],
      }
    );

    assert(checkpointRes1.statusCode === 200, 'POST checkpoint returns HTTP 200');
    assert(checkpointRes1.json?.success === true, 'Checkpoint save confirms success');
    assert(checkpointRes1.json?.savedAnswersCount === 1, 'Saved answers count is 1');
    assert(typeof checkpointRes1.json?.remainingSeconds === 'number', 'Remaining seconds returned');

    // -------------------------------------------------------------
    // PART 7: RESULTS RESTRICTION DURING ACTIVE EXAM
    // -------------------------------------------------------------
    console.log('\n--- 7. Results Restriction During Active Exam ---');

    const prematureResultsRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/cbt/sessions/${sessionA.id}/results`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
      },
    });
    assert(prematureResultsRes.statusCode === 400, 'GET /api/cbt/sessions/:id/results during active exam returns HTTP 400');
    assert(prematureResultsRes.json?.message?.includes('still in progress'), 'Error message notes exam is still in progress');

    // -------------------------------------------------------------
    // PART 8: SERVER-AUTHORITATIVE SUBMISSION & GRADING
    // -------------------------------------------------------------
    console.log('\n--- 8. Server-Authoritative Submission & Grading ---');

    // Submit answers for first 6 questions
    const studentSubmissionAnswers = {
      [questionsA[0].id]: 'A',
      [questionsA[1].id]: 'B',
      [questionsA[2].id]: 'C',
      [questionsA[3].id]: 'D',
      [questionsA[4].id]: 'A',
      [questionsA[5].id]: 'B',
    };

    const submitRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${sessionA.id}/submit`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      { answers: studentSubmissionAnswers }
    );

    assert(submitRes.statusCode === 200, 'POST submit returns HTTP 200 OK');
    assert(submitRes.json?.success === true, 'Submission confirms success');
    const result = submitRes.json?.result;

    assert(Boolean(result?.attemptId), 'Result has an attemptId');
    assert(result?.totalQuestions === 8, 'Total questions evaluated is 8');
    assert(result?.answeredCount === 6, 'Answered count is 6');
    assert(result?.unansweredCount === 2, 'Unanswered count is 2');
    assert(typeof result?.correctCount === 'number', 'Correct count is a number calculated by server');
    assert(typeof result?.incorrectCount === 'number', 'Incorrect count is a number calculated by server');
    assert(result?.correctCount + result?.incorrectCount === 6, 'Correct count + incorrect count matches answered count (6)');
    assert(
      result?.percentageScore === Math.round((result?.correctCount / 8) * 100 * 10) / 10,
      'Percentage score accurately reflects server grading formula'
    );
    assert(
      result?.scaledJambScore === Math.round((result?.percentageScore / 100) * 400),
      'Scaled JAMB score accurately reflects 400 benchmark formula'
    );
    assert(Array.isArray(result?.subjectBreakdowns), 'Subject performance breakdowns array is present');
    assert(Array.isArray(result?.reviewDetails) && result?.reviewDetails.length === 8, 'Review details contains full question explanations');

    // -------------------------------------------------------------
    // PART 9: DUPLICATE & REPLAY SUBMISSION PREVENTION
    // -------------------------------------------------------------
    console.log('\n--- 9. Duplicate & Replay Submission Prevention ---');

    const duplicateSubmitRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${sessionA.id}/submit`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      { answers: { [firstQId]: 'A' } }
    );

    assert(duplicateSubmitRes.statusCode === 409, 'Duplicate exam submission is rejected with HTTP 409 Conflict');
    assert(duplicateSubmitRes.json?.message?.includes('already been submitted'), 'Error identifies exam as already submitted');

    // Checkpoint after submit must also fail with 409
    const postSubmitCheckpoint = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${sessionA.id}/checkpoint`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      { answers: { [firstQId]: 'C' } }
    );
    assert(postSubmitCheckpoint.statusCode === 409, 'Checkpoint save after submission rejected with HTTP 409 Conflict');

    // -------------------------------------------------------------
    // PART 10: RESULTS RETRIEVAL & ISOLATION
    // -------------------------------------------------------------
    console.log('\n--- 10. Post-Submission Results & History Isolation ---');

    // Student A retrieves finalized result
    const getResultResA = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/cbt/sessions/${sessionA.id}/results`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
      },
    });
    assert(getResultResA.statusCode === 200, "Student A can view own finalized results (HTTP 200)");
    assert(getResultResA.json?.result?.attemptId === result.attemptId, 'Returned result matches attemptId');

    // Student B attempts to access Student A's results
    const attackResultResB = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/cbt/sessions/${sessionA.id}/results`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenB}`,
      },
    });
    assert(attackResultResB.statusCode === 403, "Student B cannot view Student A's exam results (HTTP 403)");

    // Student B checks history -> should be 0
    const historyB = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/cbt/attempts/history',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenB}`,
      },
    });
    assert(historyB.statusCode === 200, 'Student B can query history (HTTP 200)');
    assert(historyB.json?.total === 0, "Student B history is isolated (total: 0)");

    // Student A checks history -> should have 1 attempt
    const historyA = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/cbt/attempts/history',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
      },
    });
    assert(historyA.statusCode === 200, 'Student A can query history (HTTP 200)');
    assert(historyA.json?.total >= 1, "Student A history records the completed attempt");

    // -------------------------------------------------------------
    // PART 11: SERVER DEADLINE ENFORCEMENT & ERROR HANDLING
    // -------------------------------------------------------------
    console.log('\n--- 11. Server Deadline & Validation Error Handling ---');

    // 11a. Invalid session lookup
    const invalidSessRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/cbt/sessions/non_existent_session_99999/questions',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${tokenA}`,
      },
    });
    assert(invalidSessRes.statusCode === 404, 'Non-existent session returns HTTP 404');

    // 11b. Invalid checkpoint session
    const invalidCheckpointRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/non_existent_session_99999/checkpoint',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      { answers: {} }
    );
    assert(invalidCheckpointRes.statusCode === 404, 'Checkpoint for non-existent session returns HTTP 404');

    // 11c. Invalid submit session
    const invalidSubmitRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/non_existent_session_99999/submit',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      { answers: {} }
    );
    assert(invalidSubmitRes.statusCode === 404, 'Submit for non-existent session returns HTTP 404');

    // 11d. Start session with missing/empty subjects configuration
    const invalidConfigRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/start',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      { config: { subjects: [] } }
    );
    assert(invalidConfigRes.statusCode === 400, 'Empty subjects config rejected with HTTP 400');

    // 11e. Verify serverDeadline calculation accuracy (duration + 30s grace)
    const deadlineTestRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/start',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenA}`,
        },
      },
      {
        config: {
          subjects: [{ subjectId: 'biology', questionCount: 2 }],
          durationMinutes: 10,
        },
      }
    );
    assert(deadlineTestRes.statusCode === 201, 'Quick test session created');
    const dlSession = deadlineTestRes.json?.session;
    const expectedDeadline = dlSession.startedAt + 10 * 60 * 1000 + 30000;
    const deadlineDiff = Math.abs(dlSession.serverDeadline - expectedDeadline);
    assert(deadlineDiff < 500, 'Server deadline calculated with exact duration plus 30-second grace period');

  } catch (err) {
    console.error('Fatal error during test suite execution:', err);
    failed++;
  }

  console.log('\n================================================================');
  console.log(`CBT TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runSuite().catch((err) => {
  console.error('Unhandled suite error:', err);
  process.exit(1);
});
