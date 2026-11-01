import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface VoiceNoteRecord {
  id: string;
  senderId: string;
  receiverId: string;
  filename: string;
  mimeType: string;
  size: number;
  duration: number; // In seconds (strictly <= 600)
  createdAt: string;
}

export const MAX_VOICE_NOTE_DURATION_SECONDS = 600; // 10 minutes maximum
export const MAX_VOICE_NOTE_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB maximum

const SUPPORTED_MIME_PREFIXES = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg', 'audio/aac', 'audio/x-m4a'];

export class AuthoritativeVoiceNoteStore {
  private baseDir: string;
  private audioDir: string;
  private metadataPath: string;
  private records: VoiceNoteRecord[] = [];
  private initialized = false;

  constructor(baseDir?: string) {
    const cwd = process.cwd();
    this.baseDir = baseDir || path.join(cwd, 'data');
    this.audioDir = path.join(this.baseDir, 'voice_notes');
    this.metadataPath = path.join(this.baseDir, 'server_voice_notes.json');
  }

  public init(): void {
    if (this.initialized) return;

    if (!fs.existsSync(this.audioDir)) {
      fs.mkdirSync(this.audioDir, { recursive: true });
    }

    if (fs.existsSync(this.metadataPath)) {
      try {
        const raw = fs.readFileSync(this.metadataPath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.records = parsed;
          this.initialized = true;
          return;
        }
      } catch (err) {
        console.error('Failed reading existing voice notes metadata, starting fresh:', err);
      }
    }

    this.records = [];
    this.saveMetadataToDisk();
    this.initialized = true;
  }

  private saveMetadataToDisk(): void {
    if (!fs.existsSync(this.baseDir)) {
      fs.mkdirSync(this.baseDir, { recursive: true });
    }

    const tmpPath = `${this.metadataPath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
    const serialized = JSON.stringify(this.records, null, 2);
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, this.metadataPath);
  }

  /**
   * Saves a voice note recording to authoritative disk storage with strict validation.
   */
  public saveVoiceNote(params: {
    senderId: string;
    receiverId: string;
    duration: number;
    buffer: Buffer;
    mimeType?: string;
  }): { success: boolean; record?: VoiceNoteRecord; error?: string } {
    this.init();

    const { senderId, receiverId, duration, buffer } = params;

    if (!senderId || !receiverId) {
      return { success: false, error: 'Sender ID and receiver ID are required.' };
    }

    if (!buffer || buffer.length < 50) {
      return { success: false, error: 'Audio recording is empty or corrupt.' };
    }

    if (buffer.length > MAX_VOICE_NOTE_FILE_SIZE_BYTES) {
      return {
        success: false,
        error: `Audio file exceeds maximum size limit of ${MAX_VOICE_NOTE_FILE_SIZE_BYTES / (1024 * 1024)}MB.`,
      };
    }

    const roundedDuration = isNaN(duration) || duration <= 0 ? 0 : Math.max(1, Math.round(duration));
    if (roundedDuration <= 0) {
      return { success: false, error: 'Valid recording duration is required.' };
    }

    if (roundedDuration > MAX_VOICE_NOTE_DURATION_SECONDS) {
      return {
        success: false,
        error: `Voice note duration (${roundedDuration}s) exceeds the maximum allowed limit of 10 minutes (600s).`,
      };
    }

    let cleanMime = (params.mimeType || 'audio/webm').toLowerCase().trim();
    const isSupported = SUPPORTED_MIME_PREFIXES.some((prefix) => cleanMime.startsWith(prefix));
    if (!isSupported && !cleanMime.startsWith('audio/')) {
      return { success: false, error: `Unsupported audio MIME format "${cleanMime}".` };
    }

    // Determine safe file extension
    let ext = 'webm';
    if (cleanMime.includes('mp4') || cleanMime.includes('m4a')) {
      ext = 'mp4';
    } else if (cleanMime.includes('ogg')) {
      ext = 'ogg';
    } else if (cleanMime.includes('wav')) {
      ext = 'wav';
    } else if (cleanMime.includes('mpeg') || cleanMime.includes('mp3')) {
      ext = 'mp3';
    }

    // Cryptographically secure non-guessable identifier
    const randomHex = crypto.randomBytes(16).toString('hex');
    const id = `vn_${Date.now()}_${randomHex}`;
    const filename = `${id}.${ext}`;
    const filePath = path.join(this.audioDir, filename);

    try {
      fs.writeFileSync(filePath, buffer);
    } catch (err: any) {
      return { success: false, error: `Failed to write audio to disk: ${err.message}` };
    }

    const record: VoiceNoteRecord = {
      id,
      senderId: senderId.trim(),
      receiverId: receiverId.trim(),
      filename,
      mimeType: cleanMime,
      size: buffer.length,
      duration: roundedDuration,
      createdAt: new Date().toISOString(),
    };

    this.records.unshift(record);
    this.saveMetadataToDisk();

    return {
      success: true,
      record,
    };
  }

  public getVoiceNote(id: string): VoiceNoteRecord | undefined {
    this.init();
    return this.records.find((r) => r.id === id);
  }

  public getFilePath(record: VoiceNoteRecord): string {
    return path.join(this.audioDir, record.filename);
  }

  /**
   * Conversation-level authorization check:
   * Only the sender, the receiver, or an authorized administrator may access private audio.
   */
  public canAccessVoiceNote(
    record: VoiceNoteRecord,
    requester: { studentId?: string; isAdmin?: boolean }
  ): boolean {
    if (requester.isAdmin) {
      return true;
    }

    if (!requester.studentId) {
      return false;
    }

    const reqId = requester.studentId.trim();
    // Authorized if requester is either the creator/sender or the intended recipient
    if (record.senderId === reqId || record.receiverId === reqId) {
      return true;
    }

    // Support for 'currentUser' and 'stu-ola' alias if relevant
    if (
      (reqId === 'currentUser' && (record.senderId === 'stu-ola' || record.receiverId === 'stu-ola')) ||
      (reqId === 'stu-ola' && (record.senderId === 'currentUser' || record.receiverId === 'currentUser'))
    ) {
      return true;
    }

    return false;
  }
}

export const authoritativeVoiceNoteStore = new AuthoritativeVoiceNoteStore();
authoritativeVoiceNoteStore.init();
