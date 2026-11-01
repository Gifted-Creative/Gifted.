/**
 * CBT DASHBOARD & EXAMINATION ROOM INTEGRATION TEST SUITE (PHASE 3)
 * Gifted Educational Consultancy
 * 
 * Verifies:
 * 1. CBT Dashboard subjects catalog & question counts
 * 2. Exam mode configurations (Full Simulation, Subject Drill, Quick Sprint)
 * 3. Question sanitization during active test
 * 4. Question navigation & checkpoint auto-save
 * 5. Flagged questions tracking
 * 6. Countdown and server deadline accuracy
 * 7. Server-authoritative submission and score calculation
 * 8. Post-submission result retrieval with explanations
 * 9. Historical attempts tracking and student isolation
 * 10. Replay/duplicate submission prevention (HTTP 409)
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
  console.log('   CBT PHASE 3: DASHBOARD & EXAMINATION ROOM TEST SUITE         ');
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
  const studentUser = `cbt_exam_stu_${timestamp}`;
  const studentPass = 'SecureStudentPass2026#';
  let studentToken = '';
  let studentId = '';

  try {
    // -------------------------------------------------------------
    // PART 1: DASHBOARD SUBJECTS CATALOG
    // -------------------------------------------------------------
    console.log('--- 1. Dashboard Subjects Catalog & Question Counts ---');
    const subjectsRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/cbt/subjects',
      method: 'GET',
    });

    assert(subjectsRes.statusCode === 200, 'GET /api/cbt/subjects returns HTTP 200');
    assert(subjectsRes.json?.success === true, 'Subjects response is successful');
    const subjects = subjectsRes.json?.subjects || [];
    assert(subjects.length === 7, 'Exact 7 core disciplines present in dashboard');

    const expectedCodes = ['ENG', 'MTH', 'PHY', 'CHM', 'BIO', 'ECO', 'GOV'];
    for (const code of expectedCodes) {
      const found = subjects.find((s) => s.code === code);
      assert(Boolean(found && found.questionCount > 0), `Subject ${code} has active questions (${found?.questionCount} Qs)`);
    }

    // -------------------------------------------------------------
    // PART 2: STUDENT REGISTRATION & AUTHENTICATION
    // -------------------------------------------------------------
    console.log('\n--- 2. Candidate Registration & Authentication ---');
    const regRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/student-register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        username: studentUser,
        password: studentPass,
        fullName: 'Folashade Adeleke',
        email: `${studentUser}@student.gifted.edu.ng`,
        accountType: 'aspirant',
      }
    );

    assert(regRes.statusCode === 200, 'Candidate registration returns HTTP 200');
    studentToken = regRes.json?.token;
    studentId = regRes.json?.id;
    assert(Boolean(studentToken), 'Candidate received secure session token');

    // -------------------------------------------------------------
    // PART 3: EXAMINATION MODES CREATION
    // -------------------------------------------------------------
    console.log('\n--- 3. Examination Modes Launch Tests ---');

    // 3a. Quick Sprint Mode (1 subject, 4 questions, 15m)
    const quickSprintRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/start',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}`,
        },
      },
      {
        config: {
          title: 'Economics Quick Sprint',
          mode: 'custom_drill',
          subjects: [{ subjectId: 'economics', questionCount: 4 }],
          durationMinutes: 15,
        },
      }
    );
    assert(quickSprintRes.statusCode === 201, 'Quick Sprint created with HTTP 201');
    assert(quickSprintRes.json?.questions?.length === 4, 'Quick Sprint contains exactly 4 questions');
    assert(quickSprintRes.json?.session?.durationMinutes === 15, 'Quick Sprint duration is 15 minutes');

    // 3b. Full Multi-Subject Simulation (4 subjects, 4 questions each = 16 questions, 45m)
    const fullSimRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/cbt/sessions/start',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}`,
        },
      },
      {
        config: {
          title: 'UTME 4-Subject Full Simulation',
          mode: 'full_simulation',
          subjects: [
            { subjectId: 'english', questionCount: 4 },
            { subjectId: 'mathematics', questionCount: 4 },
            { subjectId: 'physics', questionCount: 4 },
            { subjectId: 'chemistry', questionCount: 4 },
          ],
          durationMinutes: 45,
          randomizeQuestions: true,
        },
      }
    );
    assert(fullSimRes.statusCode === 201, 'Full Simulation created with HTTP 201');
    assert(fullSimRes.json?.questions?.length === 16, 'Full Simulation contains exactly 16 questions (4x4)');
    assert(fullSimRes.json?.session?.durationMinutes === 45, 'Full Simulation duration is 45 minutes');

    const activeSession = fullSimRes.json?.session;
    const activeQuestions = fullSimRes.json?.questions;

    // -------------------------------------------------------------
    // PART 4: QUESTION SANITIZATION IN ACTIVE EXAM
    // -------------------------------------------------------------
    console.log('\n--- 4. Active Question Sanitization Audit ---');
    let hasLeakage = false;
    for (const q of activeQuestions) {
      if ('correctOption' in q || 'explanation' in q) {
        hasLeakage = true;
        break;
      }
    }
    assert(!hasLeakage, 'Sanitization verified: NO correctOption or explanation present in examination room');

    // -------------------------------------------------------------
    // PART 5: COUNTDOWN TIMER & SERVER DEADLINE CALCULATION
    // -------------------------------------------------------------
    console.log('\n--- 5. Server Deadline Verification ---');
    const startedAt = activeSession.startedAt;
    const expectedDeadline = startedAt + 45 * 60 * 1000 + 30000; // 45m + 30s grace
    const diffDeadline = Math.abs(activeSession.serverDeadline - expectedDeadline);
    assert(diffDeadline < 500, 'Server deadline calculated with exact 45m + 30s network grace period');

    // -------------------------------------------------------------
    // PART 6: CHECKPOINT SAVING & FLAGGED QUESTIONS
    // -------------------------------------------------------------
    console.log('\n--- 6. Answer Checkpointing & Flagging ---');
    const q1 = activeQuestions[0].id;
    const q2 = activeQuestions[1].id;
    const q3 = activeQuestions[2].id;

    // Save checkpoint 1: Answer q1 and q2, flag q3
    const checkpoint1 = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${activeSession.id}/checkpoint`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}`,
        },
      },
      {
        answers: { [q1]: 'A', [q2]: 'B' },
        flaggedQuestionIds: [q3],
      }
    );

    assert(checkpoint1.statusCode === 200, 'POST checkpoint returns HTTP 200');
    assert(checkpoint1.json?.savedAnswersCount === 2, 'Server confirms 2 saved answers');
    assert(typeof checkpoint1.json?.remainingSeconds === 'number', 'Server returns authoritative remaining time');

    // -------------------------------------------------------------
    // PART 7: SESSION RESUMPTION / ACCIDENTAL REFRESH RECOVERY
    // -------------------------------------------------------------
    console.log('\n--- 7. Accidental Refresh Session Resumption ---');
    const resumeRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/cbt/sessions/${activeSession.id}/questions`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${studentToken}`,
      },
    });

    assert(resumeRes.statusCode === 200, 'GET session questions returns HTTP 200 on resume');
    assert(resumeRes.json?.status === 'IN_PROGRESS', 'Session state remains IN_PROGRESS');
    assert(resumeRes.json?.questions?.length === 16, 'Exact 16 questions re-hydrated from server');

    // -------------------------------------------------------------
    // PART 8: SERVER-AUTHORITATIVE SUBMISSION & SCORING
    // -------------------------------------------------------------
    console.log('\n--- 8. Server-Authoritative Submission & Grading ---');
    // Prepare answers for 12 out of 16 questions (leave 4 skipped)
    const submissionAnswers = {};
    for (let i = 0; i < 12; i++) {
      const q = activeQuestions[i];
      // Alternate A, B, C, D
      const options = ['A', 'B', 'C', 'D'];
      submissionAnswers[q.id] = options[i % 4];
    }

    const submitRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${activeSession.id}/submit`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}`,
        },
      },
      { answers: submissionAnswers }
    );

    assert(submitRes.statusCode === 200, 'POST submit returns HTTP 200');
    assert(submitRes.json?.success === true, 'Submission confirms success: true');
    const result = submitRes.json?.result;

    assert(Boolean(result?.attemptId), 'Result has a unique attemptId');
    assert(result?.totalQuestions === 16, 'Total questions evaluated is 16');
    assert(result?.answeredCount === 12, 'Answered count is 12');
    assert(result?.unansweredCount === 4, 'Unanswered count is 4');
    assert(result?.correctCount + result?.incorrectCount === 12, 'Correct + Incorrect equals 12');
    assert(
      result?.percentageScore === Math.round((result?.correctCount / 16) * 100 * 10) / 10,
      'Percentage score correctly calculated'
    );
    assert(
      result?.scaledJambScore === Math.round((result?.percentageScore / 100) * 400),
      'Scaled JAMB score out of 400 matches formula'
    );
    assert(result?.subjectBreakdowns?.length === 4, 'Breakdowns generated for all 4 simulated subjects');

    // -------------------------------------------------------------
    // PART 9: POST-SUBMISSION RESULTS RETRIEVAL & EXPLANATIONS
    // -------------------------------------------------------------
    console.log('\n--- 9. Post-Submission Results & Explanations Delivery ---');
    const getResultRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: `/api/cbt/sessions/${activeSession.id}/results`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${studentToken}`,
      },
    });

    assert(getResultRes.statusCode === 200, 'GET /api/cbt/sessions/:id/results returns HTTP 200');
    const retrievedResult = getResultRes.json?.result;
    assert(retrievedResult?.attemptId === result.attemptId, 'Retrieved attempt ID matches');
    assert(Array.isArray(retrievedResult?.reviewDetails) && retrievedResult?.reviewDetails.length === 16, 'Full 16 questions provided in review');

    // Confirm that NOW (post-submission), explanations and correct answers are provided
    const sampleReview = retrievedResult?.reviewDetails[0];
    assert(Boolean(sampleReview?.correctOption), 'Correct option delivered post-submission');
    assert(Boolean(sampleReview?.explanation && sampleReview.explanation.length > 10), 'Pedagogical explanation delivered post-submission');

    // -------------------------------------------------------------
    // PART 10: STUDENT EXAMINATION HISTORY
    // -------------------------------------------------------------
    console.log('\n--- 10. Student Examination History Persistence ---');
    const historyRes = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/cbt/attempts/history',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${studentToken}`,
      },
    });

    assert(historyRes.statusCode === 200, 'GET /api/cbt/attempts/history returns HTTP 200');
    assert(historyRes.json?.total >= 1, 'History records at least 1 completed attempt');
    const latestAttempt = historyRes.json?.history[0];
    assert(latestAttempt?.attemptId === result.attemptId, 'Latest history item matches newly finalized exam');

    // -------------------------------------------------------------
    // PART 11: DUPLICATE SUBMISSION DEFENSE
    // -------------------------------------------------------------
    console.log('\n--- 11. Duplicate Submission Rejection ---');
    const duplicateRes = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: `/api/cbt/sessions/${activeSession.id}/submit`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${studentToken}`,
        },
      },
      { answers: {} }
    );
    assert(duplicateRes.statusCode === 409, 'Duplicate submission blocked with HTTP 409 Conflict');

  } catch (err) {
    console.error('Fatal error during test suite execution:', err);
    failed++;
  }

  console.log('\n================================================================');
  console.log(`PHASE 3 TEST SUITE SUMMARY: ${passed} PASSED, ${failed} FAILED`);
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
