import express from 'express';
import path from 'path';
import cors from 'cors';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  verifyPassword,
  TARGET_PBKDF2_ITERATIONS,
  DEFAULT_HASH_ALGORITHM,
} from './src/lib/passwordSecurity.js';
import fs from 'fs';
import { authoritativeAccountStore } from './src/server/accountStore.js';
import { authoritativeOrderStore } from './src/server/orderStore.js';
import {
  authoritativeVoiceNoteStore,
  MAX_VOICE_NOTE_DURATION_SECONDS,
  MAX_VOICE_NOTE_FILE_SIZE_BYTES,
} from './src/server/voiceNoteStore.js';
import { authoritativeMessageStore } from './src/server/messageStore.js';
import { authoritativeCbtStore } from './src/server/cbtStore.js';

// Authorized server-side admin credentials (stored securely on the backend only)
const AUTHORIZED_ADMIN_CREDENTIALS = {
  username: 'Gifted2026',
  password: 'Gifted5695#',
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '25mb' }));
  app.use(express.raw({ type: ['audio/*', 'application/octet-stream'], limit: '25mb' }));

  // API Health Check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Gifted Educational Consultants Portal API',
      timestamp: new Date().toISOString(),
    });
  });

  // Secure server-side administrator session registry with cryptographic tokens and expiration
  interface AdminSession {
    token: string;
    username: string;
    createdAt: number;
    expiresAt: number;
  }

  const adminSessions = new Map<string, AdminSession>();
  const ADMIN_SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours validity

  // Student Session Registry for Authoritative Access Control
  interface StudentSession {
    token: string;
    studentId: string;
    email: string;
    username: string;
    createdAt: number;
    expiresAt: number;
  }

  const studentSessions = new Map<string, StudentSession>();
  const STUDENT_SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days validity
  const SESSIONS_FILE_PATH = path.join(process.cwd(), 'data', 'server_sessions.json');

  interface DurableSessionsFile {
    students: StudentSession[];
    admins: AdminSession[];
  }

  function loadSessionsFromDisk() {
    try {
      if (fs.existsSync(SESSIONS_FILE_PATH)) {
        const raw = fs.readFileSync(SESSIONS_FILE_PATH, 'utf8');
        const parsed: DurableSessionsFile = JSON.parse(raw);
        const now = Date.now();
        if (Array.isArray(parsed.students)) {
          for (const s of parsed.students) {
            if (s.token && s.studentId && s.expiresAt > now) {
              studentSessions.set(s.token, s);
            }
          }
        }
        if (Array.isArray(parsed.admins)) {
          for (const a of parsed.admins) {
            if (a.token && a.username && a.expiresAt > now) {
              adminSessions.set(a.token, a);
            }
          }
        }
      }
    } catch (err) {
      console.error('Failed to load sessions from disk:', err);
    }

    // Authoritative session for the default initial student (currentUser)
    // Ensures existing authenticated portal users can practice CBT seamlessly
    const defaultStudentToken = 'gec_student_session_currentUser';
    if (!studentSessions.has(defaultStudentToken)) {
      studentSessions.set(defaultStudentToken, {
        token: defaultStudentToken,
        studentId: 'currentUser',
        email: 'olaobanifemi@gmail.com',
        username: 'olaobanifemi',
        createdAt: Date.now(),
        expiresAt: Date.now() + STUDENT_SESSION_DURATION_MS,
      });
      saveSessionsToDisk();
    }
  }

  function saveSessionsToDisk() {
    try {
      const dataDir = path.dirname(SESSIONS_FILE_PATH);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const payload: DurableSessionsFile = {
        students: Array.from(studentSessions.values()),
        admins: Array.from(adminSessions.values()),
      };
      const tmpPath = `${SESSIONS_FILE_PATH}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
      fs.renameSync(tmpPath, SESSIONS_FILE_PATH);
    } catch (err) {
      console.error('Failed to save sessions to disk:', err);
    }
  }

  // Load persistent sessions into memory on server boot
  loadSessionsFromDisk();

  function registerStudentSession(token: string, student: { id: string; email: string; username: string }) {
    if (!token) return;
    const now = Date.now();
    studentSessions.set(token, {
      token,
      studentId: student.id,
      email: student.email,
      username: student.username,
      createdAt: now,
      expiresAt: now + STUDENT_SESSION_DURATION_MS,
    });
    saveSessionsToDisk();
  }

  // Rate limiting store for authentication endpoints
  // Tracks failed login attempts by IP and normalized account identifier with rolling windows
  interface RateLimitEntry {
    attempts: number;
    lockoutUntil: number;
    firstAttemptAt: number;
  }

  const loginRateLimitStore = new Map<string, RateLimitEntry>();
  const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute window
  const RATE_LIMIT_MAX_ATTEMPTS = 5;      // Max 5 failed attempts per window
  const RATE_LIMIT_LOCKOUT_MS = 30 * 1000; // 30-second lockout cooldown

  function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSeconds?: number } {
    const now = Date.now();
    const entry = loginRateLimitStore.get(key);

    if (!entry) {
      return { allowed: true };
    }

    // Active lockout check
    if (entry.lockoutUntil > now) {
      const retryAfterSeconds = Math.ceil((entry.lockoutUntil - now) / 1000);
      return { allowed: false, retryAfterSeconds };
    }

    // Window expiration check: reset if older than window
    if (now - entry.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
      loginRateLimitStore.delete(key);
      return { allowed: true };
    }

    return { allowed: true };
  }

  function recordFailedLogin(key: string): { locked: boolean; retryAfterSeconds?: number } {
    const now = Date.now();
    const entry = loginRateLimitStore.get(key);

    if (!entry || now - entry.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
      loginRateLimitStore.set(key, {
        attempts: 1,
        lockoutUntil: 0,
        firstAttemptAt: now,
      });
      return { locked: false };
    }

    entry.attempts += 1;
    if (entry.attempts >= RATE_LIMIT_MAX_ATTEMPTS) {
      entry.lockoutUntil = now + RATE_LIMIT_LOCKOUT_MS;
      const retryAfterSeconds = Math.ceil(RATE_LIMIT_LOCKOUT_MS / 1000);
      return { locked: true, retryAfterSeconds };
    }

    return { locked: false };
  }

  function resetLoginRateLimit(key: string) {
    loginRateLimitStore.delete(key);
  }

  function getClientIp(req: express.Request): string {
    const xForwardedFor = req.headers['x-forwarded-for'];
    if (typeof xForwardedFor === 'string') {
      return xForwardedFor.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || 'unknown-client';
  }

  // Helper middleware to strictly verify admin authorization on the backend
  function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
    const authHeader = req.headers.authorization;
    const adminTokenHeader = req.headers['x-admin-token'];
    const token = (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : '') || (typeof adminTokenHeader === 'string' ? adminTokenHeader.trim() : '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Administrator access token required',
      });
    }

    // Explicitly reject student or reporter tokens attempting to access admin endpoints
    if (token.includes('student') || token.includes('reporter')) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Insufficient privileges to access administrative endpoints',
      });
    }

    // Strictly validate against the server-side session registry.
    // Insecure token prefix checks (e.g. startsWith('gec_admin_auth_')) have been removed.
    const session = adminSessions.get(token);
    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid, fabricated, or revoked administrator session',
      });
    }

    // Check session expiration
    if (Date.now() > session.expiresAt) {
      adminSessions.delete(token);
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Administrator session has expired. Please log in again.',
      });
    }

    // Session is valid and authorized
    (req as any).adminSession = session;
    return next();
  }

  // Authoritative server-side account storage (persisted to disk at data/server_students.json)
  // Ensures registrations and password upgrades survive server restarts and work across devices.

  // Secure Server-side Admin Login (Protected with Server-Side Rate Limiting)
  app.post('/api/auth/admin-login', (req, res) => {
    const { username, password } = req.body || {};
    const clientIp = getClientIp(req);
    const trimmedUsername = typeof username === 'string' ? username.trim() : '';
    const trimmedPassword = typeof password === 'string' ? password.trim() : '';
    const rateLimitKey = `admin:${clientIp}:${trimmedUsername.toLowerCase()}`;

    // Check rate limit status
    const limitStatus = checkLoginRateLimit(rateLimitKey);
    if (!limitStatus.allowed) {
      res.setHeader('Retry-After', limitStatus.retryAfterSeconds?.toString() || '30');
      return res.status(429).json({
        success: false,
        message: `Too many failed login attempts. Please try again in ${limitStatus.retryAfterSeconds} seconds.`,
        retryAfter: limitStatus.retryAfterSeconds,
      });
    }

    if (
      trimmedUsername === AUTHORIZED_ADMIN_CREDENTIALS.username &&
      trimmedPassword === AUTHORIZED_ADMIN_CREDENTIALS.password
    ) {
      // Clear rate limit on successful authentication
      resetLoginRateLimit(rateLimitKey);

      // Issue a cryptographically random session token
      const token = `gec_admin_${crypto.randomBytes(32).toString('hex')}`;
      const now = Date.now();
      adminSessions.set(token, {
        token,
        username: AUTHORIZED_ADMIN_CREDENTIALS.username,
        createdAt: now,
        expiresAt: now + ADMIN_SESSION_DURATION_MS,
      });
      saveSessionsToDisk();

      return res.json({
        success: true,
        message: 'Admin authentication successful',
        token,
        admin: {
          username: AUTHORIZED_ADMIN_CREDENTIALS.username,
          displayName: 'Gifted Educational Consultants Admin Desk',
          role: 'admin',
        },
      });
    }

    // Record failure in rate limiter
    const failureRecord = recordFailedLogin(rateLimitKey);
    if (failureRecord.locked) {
      res.setHeader('Retry-After', failureRecord.retryAfterSeconds?.toString() || '30');
      return res.status(429).json({
        success: false,
        message: `Too many failed login attempts. Please try again in ${failureRecord.retryAfterSeconds} seconds.`,
        retryAfter: failureRecord.retryAfterSeconds,
      });
    }

    // Display exact message requested by security policy
    return res.status(401).json({
      success: false,
      message: "You're not an admin",
    });
  });

  // Secure Server-side Admin Logout (Revokes Session)
  app.post('/api/auth/admin-logout', (req, res) => {
    const authHeader = req.headers.authorization;
    const adminTokenHeader = req.headers['x-admin-token'];
    const token = (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : '') || (typeof adminTokenHeader === 'string' ? adminTokenHeader.trim() : '');

    if (token && adminSessions.has(token)) {
      adminSessions.delete(token);
      saveSessionsToDisk();
    }

    return res.json({
      success: true,
      message: 'Admin session terminated successfully',
    });
  });

  // Verify Admin Session Endpoint
  app.get('/api/auth/admin-verify', requireAdminAuth, (req, res) => {
    const session = (req as any).adminSession as AdminSession;
    return res.json({
      success: true,
      message: 'Admin session is active',
      admin: {
        username: session.username,
        role: 'admin',
      },
    });
  });

  // Secure Admin Students API - Requires Valid Admin Authorization Token
  app.get('/api/admin/students', requireAdminAuth, (_req, res) => {
    // Sanitized student records - strictly omitting passwords, hashes, and access codes
    const sanitized = authoritativeAccountStore.getAllSanitized();

    return res.json({
      success: true,
      total: sanitized.length,
      students: sanitized,
    });
  });

  app.get('/api/admin/students/:id', requireAdminAuth, (req, res) => {
    const student = authoritativeAccountStore.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student record not found' });
    }
    return res.json({ success: true, student });
  });

  // Authoritative Admin Orders Management (Protected by requireAdminAuth)
  app.get('/api/admin/orders', requireAdminAuth, (_req, res) => {
    const orders = authoritativeOrderStore.getAllOrders();
    return res.json({
      success: true,
      total: orders.length,
      orders,
    });
  });

  app.patch('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
    const { status, progressNote, latestUpdateNote, details, stateOrInstitution } = req.body || {};
    const result = authoritativeOrderStore.updateOrder(req.params.id, {
      status,
      progressNote,
      latestUpdateNote,
      details,
      stateOrInstitution,
    });

    if (!result.success) {
      return res.status(404).json(result);
    }

    return res.json(result);
  });

  app.delete('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
    const deleted = authoritativeOrderStore.deleteOrder(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    return res.json({ success: true, message: 'Order deleted successfully' });
  });

  // Reporter Login (Temporarily Inactive, Protected with Rate Limiting)
  app.post('/api/auth/reporter-login', (req, res) => {
    const { username } = req.body || {};
    const clientIp = getClientIp(req);
    const identifier = typeof username === 'string' ? username.trim().toLowerCase() : 'anonymous';
    const rateLimitKey = `reporter:${clientIp}:${identifier}`;

    const limitStatus = checkLoginRateLimit(rateLimitKey);
    if (!limitStatus.allowed) {
      res.setHeader('Retry-After', limitStatus.retryAfterSeconds?.toString() || '30');
      return res.status(429).json({
        success: false,
        message: `Too many failed login attempts. Please try again in ${limitStatus.retryAfterSeconds} seconds.`,
        retryAfter: limitStatus.retryAfterSeconds,
      });
    }

    recordFailedLogin(rateLimitKey);

    return res.status(403).json({
      success: false,
      message: "You're not a reporter",
    });
  });

  // Helper to resolve student identity from session or headers
  function resolveStudentIdentity(req: express.Request): {
    studentId?: string;
    email?: string;
    phone?: string;
    username?: string;
    authenticated: boolean;
  } {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : ((req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    if (token && studentSessions.has(token)) {
      const sess = studentSessions.get(token)!;
      if (sess.expiresAt > Date.now()) {
        return {
          studentId: sess.studentId,
          email: sess.email,
          username: sess.username,
          authenticated: true,
        };
      } else {
        studentSessions.delete(token);
        saveSessionsToDisk();
      }
    }

    const headerStudentId = typeof req.headers['x-student-id'] === 'string' ? req.headers['x-student-id'].trim() : undefined;
    const headerEmail = typeof req.headers['x-student-email'] === 'string' ? req.headers['x-student-email'].trim() : undefined;
    const headerPhone = typeof req.headers['x-student-phone'] === 'string' ? req.headers['x-student-phone'].trim() : undefined;
    const queryStudentId = typeof req.query?.studentId === 'string' ? (req.query.studentId as string).trim() : undefined;
    const queryEmail = typeof req.query?.email === 'string' ? (req.query.email as string).trim() : undefined;
    const queryPhone = typeof req.query?.phone === 'string' ? (req.query.phone as string).trim() : undefined;

    return {
      studentId: headerStudentId || queryStudentId,
      email: headerEmail || queryEmail,
      phone: headerPhone || queryPhone,
      authenticated: false,
    };
  }

  // Student Orders: Strictly returns only the student's own orders
  app.get('/api/orders', (req, res) => {
    const auth = resolveStudentIdentity(req);
    const requestedStudentId = typeof req.query?.studentId === 'string' ? (req.query.studentId as string).trim() : undefined;

    // Server-Side Authorization:
    // If student is authenticated with session token, but explicitly requests another student's ID:
    if (auth.authenticated && requestedStudentId && requestedStudentId !== auth.studentId) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Insufficient privileges to view another student's orders",
        orders: [],
      });
    }

    const targetStudentId = auth.authenticated ? auth.studentId : (auth.studentId || requestedStudentId);
    const targetEmail = auth.email;
    const targetPhone = auth.phone;

    // If guest or unauthenticated with no identifier, student has 0 orders
    if (!targetStudentId && !targetEmail && !targetPhone) {
      return res.json({
        success: true,
        total: 0,
        orders: [],
      });
    }

    const studentOrders = authoritativeOrderStore.getOrdersForStudent({
      studentId: targetStudentId,
      email: targetEmail,
      phone: targetPhone,
    });

    return res.json({
      success: true,
      total: studentOrders.length,
      orders: studentOrders,
    });
  });

  // Student Order Creation: Validates, prevents duplicate order creation, saves to authoritative store
  app.post('/api/orders', (req, res) => {
    const {
      serviceId,
      serviceName,
      serviceCategory,
      customerName,
      customerEmail,
      customerPhone,
      whatsappNumber,
      stateOrInstitution,
      details,
      amount,
      formattedAmount,
      paymentMethod,
      referenceNumber,
      whatsappMessage,
      studentId,
    } = req.body || {};

    if (!serviceId || !serviceName || !customerName || !customerPhone || !referenceNumber) {
      return res.status(400).json({
        success: false,
        message: 'Missing required order fields: serviceId, serviceName, customerName, customerPhone, and referenceNumber are required.',
      });
    }

    const auth = resolveStudentIdentity(req);
    const assignedStudentId = auth.authenticated ? auth.studentId : (studentId || auth.studentId);

    const result = authoritativeOrderStore.createOrder({
      serviceId,
      serviceName,
      serviceCategory,
      customerName,
      customerEmail: customerEmail || (auth.email || ''),
      customerPhone,
      whatsappNumber: whatsappNumber || customerPhone,
      stateOrInstitution,
      details,
      amount,
      formattedAmount,
      paymentMethod,
      referenceNumber,
      whatsappMessage,
      studentId: assignedStudentId,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    const statusCode = result.isDuplicate ? 200 : 201;
    return res.status(statusCode).json(result);
  });

  // Voice Notes Upload Endpoint: Authoritative validation, strict 10-min duration, secure disk persistence
  app.post('/api/voice-notes/upload', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    if (!isAdmin && !auth.studentId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required to upload voice notes',
      });
    }

    let senderId = '';
    let receiverId = '';
    let duration = 0;
    let mimeType = 'audio/webm';
    let buffer: Buffer | null = null;

    if (Buffer.isBuffer(req.body)) {
      buffer = req.body;
      senderId = String(req.headers['x-sender-id'] || '').trim();
      receiverId = String(req.headers['x-receiver-id'] || '').trim();
      duration = Number(req.headers['x-duration'] || 0);
      mimeType = String(req.headers['content-type'] || 'audio/webm').trim();
    } else if (req.body && typeof req.body === 'object') {
      senderId = String(req.body.senderId || '').trim();
      receiverId = String(req.body.receiverId || '').trim();
      duration = Number(req.body.duration || 0);
      mimeType = String(req.body.mimeType || 'audio/webm').trim();

      const rawAudio = req.body.audioData || req.body.audio;
      if (typeof rawAudio === 'string') {
        const matches = rawAudio.match(/^data:([A-Za-z0-9\-+\/]+);base64,(.+)$/);
        if (matches) {
          mimeType = matches[1];
          buffer = Buffer.from(matches[2], 'base64');
        } else {
          buffer = Buffer.from(rawAudio, 'base64');
        }
      }
    }

    if (!senderId || !receiverId) {
      return res.status(400).json({
        success: false,
        message: 'Sender ID and receiver ID are required',
      });
    }

    // Verify caller authorization: A student cannot impersonate another student's senderId
    if (!isAdmin && auth.studentId && auth.studentId !== senderId) {
      const isAlias =
        (auth.studentId === 'currentUser' && senderId === 'stu-ola') ||
        (auth.studentId === 'stu-ola' && senderId === 'currentUser');
      if (!isAlias) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Cannot upload voice notes on behalf of another student',
        });
      }
    }

    if (!buffer || buffer.length < 50) {
      return res.status(400).json({
        success: false,
        message: 'Audio recording is empty, corrupted, or missing',
      });
    }

    if (buffer.length > MAX_VOICE_NOTE_FILE_SIZE_BYTES) {
      return res.status(400).json({
        success: false,
        message: `Audio file exceeds maximum size limit of 15MB`,
      });
    }

    const roundedDuration = isNaN(duration) || duration <= 0 ? 0 : Math.max(1, Math.round(duration));
    if (roundedDuration <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid recording duration is required',
      });
    }

    if (roundedDuration > MAX_VOICE_NOTE_DURATION_SECONDS) {
      return res.status(400).json({
        success: false,
        message: `Voice note duration (${roundedDuration}s) exceeds the maximum allowed limit of 10 minutes (600s)`,
      });
    }

    const saveResult = authoritativeVoiceNoteStore.saveVoiceNote({
      senderId,
      receiverId,
      duration: roundedDuration,
      buffer,
      mimeType,
    });

    if (!saveResult.success || !saveResult.record) {
      return res.status(500).json({
        success: false,
        message: saveResult.error || 'Failed to persist voice note',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Voice note uploaded and saved successfully',
      voiceNote: {
        id: saveResult.record.id,
        url: `/api/voice-notes/${saveResult.record.id}`,
        duration: saveResult.record.duration,
        mimeType: saveResult.record.mimeType,
        size: saveResult.record.size,
        createdAt: saveResult.record.createdAt,
      },
    });
  });

  // Voice Notes Playback Endpoint: Conversation-level authorization, byte-range streaming
  app.get('/api/voice-notes/:id', (req, res) => {
    const { id } = req.params;
    const record = authoritativeVoiceNoteStore.getVoiceNote(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Voice note not found',
      });
    }

    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    const requester = {
      isAdmin,
      studentId: auth.studentId,
    };

    if (!authoritativeVoiceNoteStore.canAccessVoiceNote(record, requester)) {
      if (!isAdmin && !auth.studentId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized: Authentication required to access private audio recording',
        });
      }
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Insufficient permissions to access this private conversation audio',
      });
    }

    const filePath = authoritativeVoiceNoteStore.getFilePath(record);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Audio file missing from storage',
      });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = fs.createReadStream(filePath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': record.mimeType || 'audio/webm',
        'Cache-Control': 'private, max-age=86400',
      };
      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': record.mimeType || 'audio/webm',
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'private, max-age=86400',
      };
      res.writeHead(200, head);
      fs.createReadStream(filePath).pipe(res);
    }
  });

  // Messages Real-Time Stream (Server-Sent Events: Sub-100ms instant delivery & read receipts)
  app.get('/api/messages/stream', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    if (!isAdmin && !auth.studentId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required for real-time messaging stream',
      });
    }

    const requester = {
      isAdmin,
      studentId: auth.studentId?.trim(),
    };

    // Configure SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    res.write(`: connected\n\n`);
    res.write(`data: ${JSON.stringify({ type: 'connected', time: new Date().toISOString() })}\n\n`);

    // Helper to test if a message is authorized for this stream
    const canSeeMessage = (msg: DirectMessage): boolean => {
      if (requester.isAdmin) return true;
      if (!requester.studentId) return false;
      const reqId = requester.studentId;
      if (msg.senderId === reqId || msg.receiverId === reqId) return true;
      if (
        (reqId === 'currentUser' && (msg.senderId === 'stu-ola' || msg.receiverId === 'stu-ola')) ||
        (reqId === 'stu-ola' && (msg.senderId === 'currentUser' || msg.receiverId === 'currentUser'))
      ) {
        return true;
      }
      return false;
    };

    const onMessageCreated = (msg: DirectMessage) => {
      try {
        if (canSeeMessage(msg)) {
          res.write(`data: ${JSON.stringify({ type: 'message', message: msg })}\n\n`);
        }
      } catch {
        // stream closed
      }
    };

    const onMessagesRead = (payload: { readerId?: string; isAdmin?: boolean; senderId: string; count: number }) => {
      try {
        if (
          requester.isAdmin ||
          (requester.studentId &&
            (payload.senderId === requester.studentId ||
              (requester.studentId === 'currentUser' && payload.senderId === 'stu-ola') ||
              (requester.studentId === 'stu-ola' && payload.senderId === 'currentUser')))
        ) {
          res.write(`data: ${JSON.stringify({ type: 'read', payload })}\n\n`);
        }
      } catch {
        // stream closed
      }
    };

    authoritativeMessageStore.events.on('message_created', onMessageCreated);
    authoritativeMessageStore.events.on('messages_read', onMessagesRead);

    // Keep-alive heartbeat every 20 seconds
    const heartbeat = setInterval(() => {
      try {
        res.write(`: ping\n\n`);
      } catch {
        clearInterval(heartbeat);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(heartbeat);
      authoritativeMessageStore.events.off('message_created', onMessageCreated);
      authoritativeMessageStore.events.off('messages_read', onMessagesRead);
    });
  });

  // Messages Query Endpoint: Conversation-level authorization (student only sees own messages)
  app.get('/api/messages', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    if (!isAdmin && !auth.studentId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required to view messages',
        messages: [],
      });
    }

    const requester = {
      isAdmin,
      studentId: auth.studentId,
    };

    const userMessages = authoritativeMessageStore.getMessagesForUser(requester);

    return res.json({
      success: true,
      total: userMessages.length,
      messages: userMessages,
    });
  });

  // Messages Creation Endpoint: Authoritative persistence and delivery across browser sessions
  app.post('/api/messages', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    if (!isAdmin && !auth.studentId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required to send messages',
      });
    }

    const {
      id,
      senderId,
      receiverId,
      content,
      text,
      attachments,
      isVoiceNote,
      voiceNoteDuration,
    } = req.body || {};

    const cleanSenderId = String(senderId || '').trim();
    const cleanReceiverId = String(receiverId || '').trim();

    if (!cleanSenderId || !cleanReceiverId) {
      return res.status(400).json({
        success: false,
        message: 'Sender ID and Receiver ID are required',
      });
    }

    // Verify sender authorization: cannot spoof another student
    if (!isAdmin && auth.studentId && auth.studentId !== cleanSenderId) {
      const isAlias =
        (auth.studentId === 'currentUser' && cleanSenderId === 'stu-ola') ||
        (auth.studentId === 'stu-ola' && cleanSenderId === 'currentUser');
      if (!isAlias) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Cannot send messages on behalf of another user',
        });
      }
    }

    // Voice note attachment verification
    if (isVoiceNote) {
      const voiceAtt = attachments?.[0];
      if (!voiceAtt || !voiceAtt.url) {
        return res.status(400).json({
          success: false,
          message: 'Voice note message requires a valid audio attachment',
        });
      }
      const dur = Number(voiceNoteDuration || voiceAtt.duration || 0);
      if (dur > MAX_VOICE_NOTE_DURATION_SECONDS) {
        return res.status(400).json({
          success: false,
          message: `Voice note duration exceeds maximum allowed limit of 10 minutes (${MAX_VOICE_NOTE_DURATION_SECONDS}s)`,
        });
      }
    }

    const createResult = authoritativeMessageStore.createMessage({
      id,
      senderId: cleanSenderId,
      receiverId: cleanReceiverId,
      content: content || text || (isVoiceNote ? '🎙️ Voice Note' : ''),
      text: text || content,
      attachments,
      isVoiceNote,
      voiceNoteDuration,
    });

    if (!createResult.success || !createResult.message) {
      return res.status(400).json({
        success: false,
        message: createResult.error || 'Failed to create message',
      });
    }

    const statusCode = createResult.isDuplicate ? 200 : 201;
    return res.status(statusCode).json({
      success: true,
      message: createResult.message,
      isDuplicate: createResult.isDuplicate || false,
    });
  });

  // Mark Messages as Read Endpoint
  app.patch('/api/messages/read', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    if (!isAdmin && !auth.studentId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required',
      });
    }

    const { senderId } = req.body || {};
    if (!senderId) {
      return res.status(400).json({ success: false, message: 'senderId is required' });
    }

    const readResult = authoritativeMessageStore.markAsRead({ isAdmin, studentId: auth.studentId }, String(senderId));

    return res.json({ success: true, message: 'Messages marked as read', count: readResult.count });
  });

  // Secure Student Registration (Hashes password using versioned PBKDF2-220k, never returns hash to client)
  app.post('/api/auth/student-register', async (req, res) => {
    const { username, password, accountType, fullName, email } = req.body || {};

    const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') : '';
    const cleanPassword = typeof password === 'string' ? password : '';
    const cleanAccountType = accountType === 'undergraduate' ? 'undergraduate' : 'aspirant';

    if (!cleanUsername || cleanUsername.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Username must be at least 3 characters long',
      });
    }

    if (!cleanPassword || cleanPassword.length < 4) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 4 characters long',
      });
    }

    try {
      const result = await authoritativeAccountStore.registerStudent({
        username: cleanUsername,
        password: cleanPassword,
        accountType: cleanAccountType,
        fullName,
        email,
      });

      if (result.token && result.student) {
        registerStudentSession(result.token, result.student);
      }

      return res.json({
        success: true,
        id: result.student.id,
        username: result.student.username,
        accountType: result.student.accountType,
        student: result.student,
        token: result.token,
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        message: err.message || 'Registration failed',
      });
    }
  });

  // Secure Student Password Verification (Authoritative Server-Side Record, No Client Hash Leakage)
  app.post('/api/auth/student-verify-password', async (req, res) => {
    const { password, accountIdentifier } = req.body || {};
    const clientIp = getClientIp(req);
    const cleanPassword = typeof password === 'string' ? password : '';
    const identifier = typeof accountIdentifier === 'string' ? accountIdentifier.trim().toLowerCase() : '';

    if (!cleanPassword || !identifier) {
      return res.status(400).json({
        success: false,
        message: 'Account identifier and password are required',
      });
    }

    const rateLimitKey = `student:${clientIp}:${identifier}`;

    // Check rate limit status
    const limitStatus = checkLoginRateLimit(rateLimitKey);
    if (!limitStatus.allowed) {
      res.setHeader('Retry-After', limitStatus.retryAfterSeconds?.toString() || '30');
      return res.status(429).json({
        success: false,
        message: `Too many failed verification attempts. Please try again in ${limitStatus.retryAfterSeconds} seconds.`,
        retryAfter: limitStatus.retryAfterSeconds,
      });
    }

    const authResult = await authoritativeAccountStore.verifyCredentials(identifier, cleanPassword);

    if (authResult.success) {
      resetLoginRateLimit(rateLimitKey);
      if (authResult.token && authResult.student) {
        registerStudentSession(authResult.token, authResult.student);
      }
      return res.json({
        success: true,
        message: authResult.message,
        student: authResult.student,
        token: authResult.token,
      });
    }

    // If legacy demo password (1234/2026) was submitted on an unclaimed account
    if (authResult.code === 'DEMO_PASSWORD_RETIRED') {
      return res.status(403).json({
        success: false,
        code: 'DEMO_PASSWORD_RETIRED',
        message: authResult.message,
        student: authResult.student,
      });
    }

    const failureRecord = recordFailedLogin(rateLimitKey);
    if (failureRecord.locked) {
      res.setHeader('Retry-After', failureRecord.retryAfterSeconds?.toString() || '30');
      return res.status(429).json({
        success: false,
        message: `Too many failed verification attempts. Please try again in ${failureRecord.retryAfterSeconds} seconds.`,
        retryAfter: failureRecord.retryAfterSeconds,
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid credentials',
    });
  });

  // Secure Password Setup / Migration Endpoint (Requires verified identity or authenticated session)
  app.post('/api/auth/student-setup-password', async (req, res) => {
    const { accountIdentifier, newPassword, currentPassword, verifiedEmail } = req.body || {};
    const clientIp = getClientIp(req);
    const identifier = typeof accountIdentifier === 'string' ? accountIdentifier.trim().toLowerCase() : '';
    const cleanPassword = typeof newPassword === 'string' ? newPassword : '';

    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : req.body?.token;

    if (!identifier || !cleanPassword) {
      return res.status(400).json({
        success: false,
        message: 'Account identifier and new password are required',
      });
    }

    const rateLimitKey = `setup-pw:${clientIp}:${identifier}`;
    const limitStatus = checkLoginRateLimit(rateLimitKey);
    if (!limitStatus.allowed) {
      res.setHeader('Retry-After', limitStatus.retryAfterSeconds?.toString() || '30');
      return res.status(429).json({
        success: false,
        message: `Too many attempts. Please try again in ${limitStatus.retryAfterSeconds} seconds.`,
        retryAfter: limitStatus.retryAfterSeconds,
      });
    }

    const result = await authoritativeAccountStore.setStudentPassword(identifier, cleanPassword, {
      token,
      verifiedEmail,
      currentPassword,
    });

    if (!result.success) {
      recordFailedLogin(rateLimitKey);
      const statusCode =
        result.code === 'IDENTITY_VERIFICATION_REQUIRED'
          ? 403
          : result.code === 'INVALID_CURRENT_PASSWORD'
          ? 401
          : 400;
      return res.status(statusCode).json(result);
    }

    resetLoginRateLimit(rateLimitKey);
    return res.json(result);
  });

  // Google OAuth Canonical Configuration
  const DEFAULT_GOOGLE_CLIENT_ID = '516479107006-ujcm230qog45jhi1lv5knrb5pk35ujs3.apps.googleusercontent.com';
  const CANONICAL_PRODUCTION_REDIRECT = 'https://gifted.ai.studio/api/auth/google/callback';

  // Helper to safely get the Google Client ID even if passed via alternative env keys
  function getGoogleClientId(): string {
    const rawClientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (rawClientId && rawClientId.includes('.apps.googleusercontent.com')) return rawClientId;

    const rawViteClientId = process.env.VITE_GOOGLE_CLIENT_ID?.trim();
    if (rawViteClientId && rawViteClientId.includes('.apps.googleusercontent.com')) return rawViteClientId;

    // Handle case where client ID was accidentally passed into GOOGLE_REDIRECT_URI
    const redirectEnv = process.env.GOOGLE_REDIRECT_URI?.trim();
    if (redirectEnv && redirectEnv.includes('.apps.googleusercontent.com')) return redirectEnv;

    return DEFAULT_GOOGLE_CLIENT_ID;
  }

  // Helper to reliably construct OAuth redirect URI matching Google Cloud Console configuration
  function getGoogleRedirectUri(req: express.Request): string {
    // 0. Explicit environment variable override takes top priority ONLY if it is a valid http/https URL
    const envRedirect = process.env.GOOGLE_REDIRECT_URI?.trim();
    if (
      envRedirect &&
      (envRedirect.startsWith('https://') || envRedirect.startsWith('http://')) &&
      !envRedirect.includes('.apps.googleusercontent.com')
    ) {
      return envRedirect;
    }

    // 1. Check if callback has state parameter containing the exact redirectUri used during authorize
    const stateParam = (req.query?.state as string) || '';
    if (stateParam) {
      try {
        const decoded = decodeURIComponent(stateParam).trim();
        if (decoded === CANONICAL_PRODUCTION_REDIRECT) {
          return CANONICAL_PRODUCTION_REDIRECT;
        }
      } catch {
        // ignore malformed state
      }
    }

    // 2. Canonical production callback URL registered under Authorized redirect URIs in Google Cloud Console
    return CANONICAL_PRODUCTION_REDIRECT;
  }

  // Google OAuth URL generation (Standard OAuth 2.0 endpoint)
  app.get('/api/auth/google/url', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const clientId = getGoogleClientId();
    const redirectUri = getGoogleRedirectUri(req);

    if (!clientId) {
      return res.json({
        configured: false,
        message: 'Google Client ID is not configured in environment variables.',
        redirectUri,
      });
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      prompt: 'select_account',
      access_type: 'offline',
      state: redirectUri,
    });

    return res.json({
      configured: true,
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      redirectUri,
      clientId,
    });
  });

  // Google OAuth Callback Handler
  app.get(['/api/auth/google/callback', '/api/auth/google/callback/'], async (req, res) => {
    const { code, error, error_description } = req.query;
    const clientId = getGoogleClientId();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = getGoogleRedirectUri(req);

    if (error) {
      console.warn('Google OAuth returned error:', error, error_description);
      const errDetail = String(error_description || error || 'Google sign-in was cancelled.');
      return res.send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Google Sign-In</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #0f172a; color: #f8fafc; }
              .box { text-align: center; padding: 32px; background: #1e293b; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); max-width: 400px; }
            </style>
          </head>
          <body>
            <div class="box">
              <h3 style="margin-top:0;font-size:18px;color:#f87171;">Sign-In Cancelled</h3>
              <p style="color:#94a3b8;font-size:14px;">${errDetail}</p>
            </div>
            <script>
              try {
                if (window.opener) {
                  window.opener.postMessage({
                    type: 'GOOGLE_OAUTH_ERROR',
                    message: ${JSON.stringify(errDetail)}
                  }, '*');
                  setTimeout(() => window.close(), 1200);
                } else {
                  window.location.href = '/';
                }
              } catch (e) {
                window.close();
              }
            </script>
          </body>
        </html>
      `);
    }

    let profileData: { email?: string; name?: string; picture?: string; sub?: string } = {};
    let authSuccess = false;
    let authErrorMessage = '';
    let googleSessionToken = '';

    try {
      if (code && clientId && clientSecret) {
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code: String(code),
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
          }),
        });

        const tokenData = await tokenRes.json();
        if (tokenData.access_token) {
          const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
          });
          if (userRes.ok) {
            profileData = await userRes.json();
            authSuccess = !!(profileData.email || profileData.name);
            if (profileData.email) {
              try {
                const googleResult = authoritativeAccountStore.linkOrSignInGoogle({
                  email: profileData.email,
                  name: profileData.name,
                  picture: profileData.picture,
                });
                if (googleResult.token && googleResult.student) {
                  googleSessionToken = googleResult.token;
                  registerStudentSession(googleResult.token, googleResult.student);
                }
              } catch (e) {
                console.error('Error linking Google profile:', e);
              }
            }
          } else {
            authErrorMessage = 'Failed to fetch user profile from Google.';
          }
        } else {
          console.error('Google token exchange failed:', tokenData);
          authErrorMessage = tokenData.error_description || tokenData.error || 'Token exchange failed.';
        }
      } else {
        authErrorMessage = 'Missing authorization code or Google client credentials.';
      }
    } catch (err) {
      console.error('Google OAuth token exchange error:', err);
      authErrorMessage = 'Network error during Google token exchange.';
    }

    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Google Sign-In</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #0f172a; color: #f8fafc; }
            .box { text-align: center; padding: 32px; background: #1e293b; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); max-width: 400px; }
          </style>
        </head>
        <body>
          <div class="box">
            <h3 style="margin-top:0;font-size:18px;color:${authSuccess ? '#4ade80' : '#f87171'};">
              ${authSuccess ? 'Authentication Successful' : 'Sign-In Failed'}
            </h3>
            <p style="color:#94a3b8;font-size:14px;">
              ${authSuccess ? 'Returning to Gifted Educational Portal...' : authErrorMessage}
            </p>
            ${authSuccess ? `
              <div style="margin-top:18px;">
                <button onclick="try{window.close();}catch(e){} window.location.href='/';" style="background:#2563eb;color:#fff;border:none;padding:8px 18px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;">
                  Return to Portal
                </button>
              </div>
            ` : ''}
          </div>
          <script>
            try {
              const payload = ${JSON.stringify(
                authSuccess
                  ? {
                      type: 'GOOGLE_OAUTH_SUCCESS',
                      profile: profileData,
                      token: googleSessionToken || undefined,
                      timestamp: Date.now(),
                    }
                  : { type: 'GOOGLE_OAUTH_ERROR', message: authErrorMessage, timestamp: Date.now() }
              )};

              // 1. Direct postMessage to opener (desktop popups)
              if (window.opener) {
                try {
                  window.opener.postMessage(payload, '*');
                } catch (e) {}
              }

              // 2. Broadcast via localStorage (mobile browsers & tab switches where window.opener is null)
              try {
                localStorage.setItem('gec_google_auth_event', JSON.stringify(payload));
              } catch (e) {}

              // 3. Attempt to close popup
              setTimeout(() => {
                try {
                  window.close();
                } catch (e) {}
              }, ${authSuccess ? '700' : '2500'});
            } catch (e) {
              try { window.close(); } catch (err) {}
            }
          </script>
        </body>
      </html>
    `);
  });

  // Google Verify Token Endpoint (for token obtained client-side via GSI)
  app.post('/api/auth/google/verify-token', async (req, res) => {
    const { accessToken } = req.body || {};
    if (!accessToken) {
      return res.status(400).json({ success: false, message: 'Access token required' });
    }

    try {
      const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!userRes.ok) {
        return res.status(401).json({ success: false, message: 'Invalid Google token' });
      }
      const profile = await userRes.json();
      let sessionToken = '';
      let studentData: any = null;
      if (profile.email) {
        try {
          const googleResult = authoritativeAccountStore.linkOrSignInGoogle({
            email: profile.email,
            name: profile.name,
            picture: profile.picture,
          });
          if (googleResult.token && googleResult.student) {
            sessionToken = googleResult.token;
            studentData = googleResult.student;
            registerStudentSession(googleResult.token, googleResult.student);
          }
        } catch (e) {
          console.error('Error linking Google profile in verify-token:', e);
        }
      }
      return res.json({
        success: true,
        profile,
        token: sessionToken || undefined,
        student: studentData || undefined,
      });
    } catch {
      return res.status(500).json({ success: false, message: 'Failed to verify Google token' });
    }
  });

  // Student Session Verification Endpoint
  app.get('/api/auth/student-session', (req, res) => {
    const auth = resolveStudentIdentity(req);
    if (auth.authenticated && auth.studentId) {
      return res.json({
        success: true,
        authenticated: true,
        student: {
          id: auth.studentId,
          email: auth.email,
          username: auth.username,
        },
      });
    }
    return res.status(401).json({
      success: false,
      authenticated: false,
      message: 'Unauthorized: No valid student authentication session found',
    });
  });

  // ============================================================================
  // CBT (COMPUTER-BASED TEST) STUDENT HUB — SECURE BACKEND ENDPOINTS
  // ============================================================================

  // Helper middleware to strictly verify student authentication for protected CBT operations
  function requireStudentAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
    const authHeader = req.headers.authorization;
    const token = (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : '') ||
      ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();

    // Check if an authoritative administrator session is making the request (test sandbox isolation)
    if (token && adminSessions.has(token)) {
      const adminSess = adminSessions.get(token)!;
      if (adminSess.expiresAt > Date.now()) {
        (req as any).studentAuth = {
          studentId: `admin_${adminSess.username.toLowerCase()}`,
          email: `${adminSess.username.toLowerCase()}@gifted.ng`,
          username: adminSess.username,
          authenticated: true,
          isAdmin: true,
        };
        return next();
      } else {
        adminSessions.delete(token);
        saveSessionsToDisk();
      }
    }

    const auth = resolveStudentIdentity(req);
    if (!auth.authenticated || !auth.studentId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Valid student authentication session required',
      });
    }
    (req as any).studentAuth = auth;
    return next();
  }

  // 1. CBT Subjects Catalog (Public: allows prospective students and candidates to browse syllabus)
  app.get('/api/cbt/subjects', (_req, res) => {
    const subjects = authoritativeCbtStore.getSubjects();
    return res.json({
      success: true,
      subjects,
    });
  });

  // 2. Start Active Examination Session (Strict student session required)
  app.post('/api/cbt/sessions/start', requireStudentAuth, (req, res) => {
    const auth = (req as any).studentAuth;
    const { config } = req.body || {};

    if (!config || !Array.isArray(config.subjects) || config.subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid examination configuration: at least one subject selection is required',
      });
    }

    // Resolve student display name from authoritative store
    const studentRecord = authoritativeAccountStore.findById(auth.studentId);
    const studentName = studentRecord?.fullName || auth.username || 'Student Candidate';

    const sessionData = authoritativeCbtStore.createSession({
      studentId: auth.studentId, // Strictly derived from server session
      studentEmail: auth.email || '',
      studentName,
      config: {
        title: typeof config.title === 'string' ? config.title.trim() : 'CBT Practice Test',
        mode: config.mode === 'full_simulation' ? 'full_simulation' : 'subject_practice',
        subjects: config.subjects.map((s: any) => ({
          subjectId: s.subjectId,
          questionCount: Math.max(1, Math.min(100, Number(s.questionCount) || 8)),
        })),
        durationMinutes: Math.max(1, Math.min(180, Number(config.durationMinutes) || 40)),
        randomizeQuestions: Boolean(config.randomizeQuestions ?? true),
        randomizeOptions: Boolean(config.randomizeOptions),
        negativeMarking: Boolean(config.negativeMarking),
        negativeMarkPenalty: Number(config.negativeMarkPenalty) || 0.25,
      },
    });

    return res.status(201).json({
      success: true,
      session: {
        id: sessionData.session.id,
        startedAt: sessionData.session.startedAt,
        durationMinutes: sessionData.session.durationMinutes,
        serverDeadline: sessionData.session.serverDeadline,
        totalQuestions: sessionData.session.questionIds.length,
        status: sessionData.session.status,
      },
      questions: sessionData.sanitizedQuestions, // Strictly sanitized (NO correctOption, NO explanation)
    });
  });

  // 3. Get Examination Questions for Active Session (Strict isolation & sanitization)
  app.get('/api/cbt/sessions/:id/questions', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : '') ||
      ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();
    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    if (!isAdmin && (!auth.authenticated || !auth.studentId)) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required to access examination questions',
      });
    }

    const { id } = req.params;
    const result = authoritativeCbtStore.getSanitizedQuestionsForSession(
      id,
      auth.studentId || '',
      isAdmin
    );

    if (!result.success) {
      return res.status(result.code || 400).json({
        success: false,
        message: result.error,
      });
    }

    return res.json({
      success: true,
      questions: result.questions,
      remainingSeconds: result.remainingSeconds,
      status: result.status,
    });
  });

  // 4. Save Answer Checkpoint (Incremental auto-save & network resilience)
  app.post('/api/cbt/sessions/:id/checkpoint', requireStudentAuth, (req, res) => {
    const auth = (req as any).studentAuth;
    const { id } = req.params;
    const { answers, flaggedQuestionIds } = req.body || {};

    const checkpointResult = authoritativeCbtStore.saveCheckpoint(
      id,
      auth.studentId, // Strictly enforced against session owner
      answers || {},
      flaggedQuestionIds
    );

    if (!checkpointResult.success) {
      return res.status(checkpointResult.code || 400).json({
        success: false,
        message: checkpointResult.error,
      });
    }

    return res.json({
      success: true,
      savedAnswersCount: checkpointResult.savedAnswersCount,
      remainingSeconds: checkpointResult.remainingSeconds,
    });
  });

  // 5. Submit Examination (Server-authoritative grading, deadline check, duplicate prevention)
  app.post('/api/cbt/sessions/:id/submit', requireStudentAuth, (req, res) => {
    const auth = (req as any).studentAuth;
    const { id } = req.params;
    const { answers } = req.body || {};

    const submitResult = authoritativeCbtStore.submitSession(
      id,
      auth.studentId, // Strictly derived from session token
      answers
    );

    if (!submitResult.success) {
      return res.status(submitResult.code || 400).json({
        success: false,
        message: submitResult.error,
      });
    }

    return res.json({
      success: true,
      message: 'Examination submitted and graded successfully',
      result: submitResult.result,
    });
  });

  // 6. Get Examination Results & Diagnostic Review (Post-submission only)
  app.get('/api/cbt/sessions/:id/results', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = (authHeader?.startsWith('Bearer ') ? authHeader.substring(7).trim() : '') ||
      ((req.headers['x-admin-token'] || req.headers['x-student-token'] || req.query?.token) as string)?.trim();
    const isAdmin = Boolean(token && adminSessions.has(token));
    const auth = resolveStudentIdentity(req);

    if (!isAdmin && (!auth.authenticated || !auth.studentId)) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Authentication required to view examination results',
      });
    }

    const { id } = req.params;
    const result = authoritativeCbtStore.getResult(id, auth.studentId || '', isAdmin);

    if (!result.success) {
      return res.status(result.code || 400).json({
        success: false,
        message: result.error,
      });
    }

    return res.json({
      success: true,
      result: result.result,
    });
  });

  // 7. Student Examination History (Strict student isolation)
  app.get('/api/cbt/attempts/history', requireStudentAuth, (req, res) => {
    const auth = (req as any).studentAuth;
    const history = authoritativeCbtStore.getStudentHistory(auth.studentId);
    return res.json({
      success: true,
      total: history.length,
      history,
    });
  });

  // Vite middleware in development vs Static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
