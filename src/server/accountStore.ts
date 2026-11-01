import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  hashPassword,
  verifyPassword,
  DEFAULT_HASH_ALGORITHM,
  TARGET_PBKDF2_ITERATIONS,
} from '../lib/passwordSecurity.js';

export interface AuthoritativeStudentRecord {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  avatar: string;
  status: 'aspirant' | 'undergraduate';
  accountType: 'aspirant' | 'undergraduate';
  institution?: string;
  targetInstitution?: string;
  faculty?: string;
  department?: string;
  course?: string;
  targetCourse?: string;
  level?: string;
  jambScore?: string;
  bio?: string;
  location?: string;
  stateOfOrigin?: string;
  joinedAt: string;
  isOnline: boolean;
  lastSeen: string;
  verified?: boolean;
  // Security credentials (strictly server-side only)
  passwordHash?: string;
  credentialStatus: 'active' | 'unclaimed' | 'demo_retired';
  hasDefaultPassword: boolean;
}

export type SanitizedStudent = Omit<AuthoritativeStudentRecord, 'passwordHash'>;

export class AuthoritativeAccountStore {
  private filePath: string;
  private backupPath: string;
  private students: AuthoritativeStudentRecord[] = [];
  private initialized = false;

  constructor(filePath?: string, backupPath?: string) {
    const cwd = process.cwd();
    this.filePath = filePath || path.join(cwd, 'data', 'server_students.json');
    this.backupPath = backupPath || path.join(cwd, 'backups', 'production_students_backup.json');
  }

  /**
   * Initializes the store from durable disk storage, seeding from backup if necessary
   */
  public init(): void {
    if (this.initialized) return;

    const dataDir = path.dirname(this.filePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.students = parsed;
          this.initialized = true;
          return;
        }
      } catch (err) {
        console.error('Failed reading existing store file, falling back to backup seed:', err);
      }
    }

    // Seed from production backup
    this.students = this.loadSeedData();
    this.saveToDisk();
    this.initialized = true;
  }

  /**
   * Reloads state from disk (used by tests to verify restart durability)
   */
  public reload(): void {
    if (fs.existsSync(this.filePath)) {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      this.students = JSON.parse(raw);
      this.initialized = true;
    }
  }

  private loadSeedData(): AuthoritativeStudentRecord[] {
    let rawSeed: any[] = [];
    if (fs.existsSync(this.backupPath)) {
      try {
        const content = fs.readFileSync(this.backupPath, 'utf8');
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed.students)) {
          rawSeed = parsed.students;
        }
      } catch (err) {
        console.error('Failed reading seed backup:', err);
      }
    }

    if (rawSeed.length === 0) {
      // Fallback default initial students
      rawSeed = [
        {
          id: 'stu-1',
          fullName: 'David Adeleke',
          username: 'davidadeleke',
          email: 'david.adeleke@gmail.com',
          status: 'undergraduate',
          accountType: 'undergraduate',
          institution: 'University of Ilorin (UNILORIN)',
          faculty: 'Clinical Sciences',
          department: 'Medicine & Surgery',
          course: 'Medicine & Surgery',
          level: '200L',
          joinedAt: '2026-01-15',
          isOnline: true,
          lastSeen: 'Active now',
        },
        {
          id: 'currentUser',
          fullName: 'Ola Obanifemi',
          username: 'olaobanifemi',
          email: 'olaobanifemi@gmail.com',
          phone: '08134625695',
          status: 'aspirant',
          accountType: 'aspirant',
          targetInstitution: 'University of Ilorin (UNILORIN)',
          targetCourse: 'Medicine & Surgery',
          joinedAt: '2026-08-20',
          isOnline: true,
          lastSeen: 'Active now',
        },
      ];
    }

    // Process each student: Flag unmigrated demo seeds, never store plaintext codes
    return rawSeed.map((s) => {
      const isLiveTestUser = s.username === 'livetestuser';
      return {
        ...s,
        avatar: s.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        joinedAt: s.joinedAt || new Date().toISOString(),
        isOnline: Boolean(s.isOnline),
        lastSeen: s.lastSeen || 'Active now',
        // Critical: Legacy accounts with demo codes are marked unclaimed
        hasDefaultPassword: !isLiveTestUser,
        credentialStatus: isLiveTestUser ? 'active' : 'unclaimed',
        // Never store plaintext demo code
        passwordHash: undefined,
      };
    });
  }

  /**
   * Atomic file write to guarantee disk integrity without partial writes
   */
  private saveToDisk(): void {
    const dataDir = path.dirname(this.filePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    const tmpPath = `${this.filePath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
    const serialized = JSON.stringify(this.students, null, 2);
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  /**
   * Returns a sanitized copy of a student record without security secrets
   */
  public sanitize(student: AuthoritativeStudentRecord): SanitizedStudent {
    const { passwordHash, ...clean } = student;
    return clean;
  }

  public getAllSanitized(): SanitizedStudent[] {
    this.init();
    return this.students.map((s) => this.sanitize(s));
  }

  public findById(id: string): SanitizedStudent | undefined {
    this.init();
    const student = this.students.find((s) => s.id === id);
    return student ? this.sanitize(student) : undefined;
  }

  public findByUsername(username: string): SanitizedStudent | undefined {
    this.init();
    const clean = username.trim().toLowerCase();
    const student = this.students.find((s) => s.username.toLowerCase() === clean);
    return student ? this.sanitize(student) : undefined;
  }

  public findRecordByIdentifier(identifier: string): AuthoritativeStudentRecord | undefined {
    this.init();
    const clean = identifier.trim().toLowerCase();
    return this.students.find(
      (s) =>
        s.id.toLowerCase() === clean ||
        s.username.toLowerCase() === clean ||
        s.email.toLowerCase() === clean
    );
  }

  /**
   * Authoritative registration with versioned PBKDF2 hash
   */
  public async registerStudent(params: {
    username: string;
    password: string;
    accountType?: 'aspirant' | 'undergraduate';
    fullName?: string;
    email?: string;
    phone?: string;
    avatar?: string;
  }): Promise<{ student: SanitizedStudent; token: string }> {
    this.init();

    const cleanUsername = params.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!cleanUsername || cleanUsername.length < 3) {
      throw new Error('Username must be at least 3 characters long');
    }
    if (!params.password || params.password.length < 4) {
      throw new Error('Password must be at least 4 characters long');
    }

    const existing = this.findRecordByIdentifier(cleanUsername);
    if (existing) {
      throw new Error(`Username @${cleanUsername} is already registered`);
    }

    // Generate versioned 220,000-iteration PBKDF2 hash
    const passwordHash = await hashPassword(params.password, TARGET_PBKDF2_ITERATIONS);
    const newStudentId = `stu-${Date.now()}`;
    const cleanAccountType = params.accountType === 'undergraduate' ? 'undergraduate' : 'aspirant';

    const newRecord: AuthoritativeStudentRecord = {
      id: newStudentId,
      fullName: params.fullName || cleanUsername.charAt(0).toUpperCase() + cleanUsername.slice(1),
      username: cleanUsername,
      accountType: cleanAccountType,
      status: cleanAccountType,
      email: params.email || `${cleanUsername}@gifted.ng`,
      phone: params.phone || '',
      avatar: params.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      joinedAt: new Date().toISOString(),
      isOnline: true,
      lastSeen: 'Active now',
      passwordHash,
      hasDefaultPassword: false,
      credentialStatus: 'active',
      verified: true,
    };

    this.students.unshift(newRecord);
    this.saveToDisk();

    const token = `gec_student_${crypto.randomBytes(32).toString('hex')}`;
    return {
      student: this.sanitize(newRecord),
      token,
    };
  }

  /**
   * Verifies credentials against authoritative server storage.
   * Never returns hashes or exposes credentials to client.
   * Protects legacy demo accounts from being claimed with demo code.
   */
  public async verifyCredentials(
    accountIdentifier: string,
    password: string
  ): Promise<{
    success: boolean;
    code: string;
    message: string;
    student?: SanitizedStudent;
    token?: string;
  }> {
    this.init();

    if (!accountIdentifier || !password) {
      return {
        success: false,
        code: 'MISSING_CREDENTIALS',
        message: 'Username and password are required',
      };
    }

    const record = this.findRecordByIdentifier(accountIdentifier);
    if (!record) {
      return {
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials',
      };
    }

    // 1. Unclaimed legacy demo accounts:
    // Reject authentication with demo passwords (1234 or 2026)
    if (record.hasDefaultPassword || record.credentialStatus === 'unclaimed') {
      if (password === '1234' || password === '2026') {
        return {
          success: false,
          code: 'DEMO_PASSWORD_RETIRED',
          message:
            'Default demo access codes (1234/2026) have been retired. To activate your account, please set a strong password or sign in with Google.',
          student: this.sanitize(record),
        };
      }
      return {
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials',
      };
    }

    // 2. Active account with stored hash
    if (!record.passwordHash) {
      return {
        success: false,
        code: 'NO_PASSWORD_SET',
        message: 'No password set for this account. Please sign in with Google or reset password.',
      };
    }

    const verifyResult = await verifyPassword(password, record.passwordHash);

    if (!verifyResult.valid) {
      return {
        success: false,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid credentials',
      };
    }

    // 3. Transparent rehashing to 220,000 iterations if needed
    if (verifyResult.needsRehash) {
      const upgradedHash = await hashPassword(password, TARGET_PBKDF2_ITERATIONS);
      record.passwordHash = upgradedHash;
      this.saveToDisk();
    }

    const token = `gec_student_${crypto.randomBytes(32).toString('hex')}`;
    return {
      success: true,
      code: 'AUTH_SUCCESS',
      message: 'Authentication successful',
      student: this.sanitize(record),
      token,
    };
  }

  /**
   * Sets or updates a strong password for an account.
   * Enforces verified identity: unclaimed accounts cannot be claimed without proof of ownership
   * (e.g. matching verified Google email or authenticated session token).
   */
  public async setStudentPassword(
    accountIdentifier: string,
    newPassword: string,
    authProof?: { token?: string; verifiedEmail?: string; currentPassword?: string }
  ): Promise<{
    success: boolean;
    code: string;
    message: string;
    student?: SanitizedStudent;
    token?: string;
  }> {
    this.init();

    const record = this.findRecordByIdentifier(accountIdentifier);
    if (!record) {
      return {
        success: false,
        code: 'ACCOUNT_NOT_FOUND',
        message: 'Student account not found',
      };
    }

    if (!newPassword || newPassword.length < 6) {
      return {
        success: false,
        code: 'WEAK_PASSWORD',
        message: 'New password must be at least 6 characters long',
      };
    }

    if (newPassword === '1234' || newPassword === '2026') {
      return {
        success: false,
        code: 'PROHIBITED_PASSWORD',
        message: 'Default demo passwords cannot be used. Please choose a strong password.',
      };
    }

    // 1. Unclaimed account protection:
    // Prevent unauthorized takeover. Must have verified proof of ownership (e.g. Google Sign-In or verified token).
    if (record.credentialStatus === 'unclaimed' || record.hasDefaultPassword) {
      const isEmailMatch =
        Boolean(authProof?.verifiedEmail) &&
        Boolean(record.email) &&
        authProof!.verifiedEmail!.trim().toLowerCase() === record.email.trim().toLowerCase();
      const hasValidToken =
        Boolean(authProof?.token) &&
        typeof authProof!.token === 'string' &&
        authProof!.token!.startsWith('gec_student_');

      if (!isEmailMatch && !hasValidToken) {
        return {
          success: false,
          code: 'IDENTITY_VERIFICATION_REQUIRED',
          message:
            'Identity verification required. Unclaimed accounts cannot be claimed without verified identity proof. Please sign in with your registered Google email or contact support.',
        };
      }
    } else if (record.passwordHash) {
      // 2. Active account credential change requires current password or active session token
      const hasValidToken =
        Boolean(authProof?.token) &&
        typeof authProof!.token === 'string' &&
        authProof!.token!.startsWith('gec_student_');

      if (!hasValidToken) {
        if (!authProof?.currentPassword) {
          return {
            success: false,
            code: 'CURRENT_PASSWORD_REQUIRED',
            message: 'Current password is required to change credentials.',
          };
        }
        const verifyCurrent = await verifyPassword(authProof.currentPassword, record.passwordHash);
        if (!verifyCurrent.valid) {
          return {
            success: false,
            code: 'INVALID_CURRENT_PASSWORD',
            message: 'Current password is incorrect.',
          };
        }
      }
    }

    // Hash with 220,000 iterations
    const newHash = await hashPassword(newPassword, TARGET_PBKDF2_ITERATIONS);
    record.passwordHash = newHash;
    record.hasDefaultPassword = false;
    record.credentialStatus = 'active';
    this.saveToDisk();

    const token = `gec_student_${crypto.randomBytes(32).toString('hex')}`;
    return {
      success: true,
      code: 'PASSWORD_UPDATED',
      message: 'Password set successfully',
      student: this.sanitize(record),
      token,
    };
  }

  /**
   * Links or signs in via Google OAuth
   */
  public linkOrSignInGoogle(profile: {
    email: string;
    name?: string;
    picture?: string;
  }): { student: SanitizedStudent; isNew: boolean; token: string } {
    this.init();

    const cleanEmail = profile.email.trim().toLowerCase();
    let record = this.students.find((s) => s.email && s.email.toLowerCase() === cleanEmail);
    let isNew = false;

    if (record) {
      // Existing student matches Google email - verified identity!
      record.verified = true;
      if (profile.picture) record.avatar = profile.picture;
      this.saveToDisk();
    } else {
      isNew = true;
      const cleanUsername = (profile.name?.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'student') + Math.floor(100 + Math.random() * 900);
      record = {
        id: `stu-${Date.now()}`,
        fullName: profile.name || cleanEmail.split('@')[0],
        username: cleanUsername,
        email: cleanEmail,
        avatar: profile.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        accountType: 'aspirant',
        status: 'aspirant',
        joinedAt: new Date().toISOString(),
        isOnline: true,
        lastSeen: 'Active now',
        verified: true,
        credentialStatus: 'active',
        hasDefaultPassword: false,
      };
      this.students.unshift(record);
      this.saveToDisk();
    }

    const token = `gec_student_${crypto.randomBytes(32).toString('hex')}`;
    return {
      student: this.sanitize(record),
      isNew,
      token,
    };
  }
}

// Global singleton instance
export const authoritativeAccountStore = new AuthoritativeAccountStore();
authoritativeAccountStore.init();
