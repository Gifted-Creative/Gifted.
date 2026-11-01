import fs from 'fs';
import path from 'path';
import { EventEmitter } from 'events';
import { initialMessages } from '../lib/initialMessages.js';
import { DirectMessage, MessageAttachment } from '../types.js';

export interface CreateMessageParams {
  id?: string;
  senderId: string;
  receiverId: string;
  content: string;
  text?: string;
  attachments?: MessageAttachment[];
  isVoiceNote?: boolean;
  voiceNoteDuration?: number;
}

export class AuthoritativeMessageStore {
  private filePath: string;
  private messages: DirectMessage[] = [];
  private initialized = false;
  public readonly events = new EventEmitter();

  constructor(filePath?: string) {
    const cwd = process.cwd();
    this.filePath = filePath || path.join(cwd, 'data', 'server_messages.json');
    this.events.setMaxListeners(100);
  }

  public init(): void {
    if (this.initialized) return;

    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.messages = parsed;
          this.initialized = true;
          return;
        }
      } catch (err) {
        console.error('Failed reading existing messages store, starting fresh:', err);
      }
    }

    // Seed with initial baseline messages
    this.messages = JSON.parse(JSON.stringify(initialMessages));
    this.saveToDisk();
    this.initialized = true;
  }

  private saveToDisk(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const tmpPath = `${this.filePath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
    const serialized = JSON.stringify(this.messages, null, 2);
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  /**
   * Returns messages filtered strictly by user authorization.
   * Admin can access all messages.
   * A student can ONLY access messages where they are the sender or receiver.
   */
  public getMessagesForUser(requester: { studentId?: string; isAdmin?: boolean }): DirectMessage[] {
    this.init();

    if (requester.isAdmin) {
      return [...this.messages];
    }

    if (!requester.studentId) {
      return [];
    }

    const reqId = requester.studentId.trim();

    return this.messages.filter((m) => {
      if (m.senderId === reqId || m.receiverId === reqId) {
        return true;
      }
      // Support for 'currentUser' and 'stu-ola' alias
      if (
        (reqId === 'currentUser' && (m.senderId === 'stu-ola' || m.receiverId === 'stu-ola')) ||
        (reqId === 'stu-ola' && (m.senderId === 'currentUser' || m.receiverId === 'currentUser'))
      ) {
        return true;
      }
      return false;
    });
  }

  /**
   * Persists a new message to the authoritative server store.
   * Emits 'message_created' for real-time delivery.
   */
  public createMessage(params: CreateMessageParams): { success: boolean; message?: DirectMessage; isDuplicate?: boolean; error?: string } {
    this.init();

    const senderId = (params.senderId || '').trim();
    const receiverId = (params.receiverId || '').trim();
    const content = (params.content || params.text || '').trim();

    if (!senderId || !receiverId) {
      return { success: false, error: 'Sender ID and Receiver ID are required.' };
    }

    if (!content && (!params.attachments || params.attachments.length === 0)) {
      return { success: false, error: 'Message content or attachment is required.' };
    }

    // Voice note attachment validation
    if (params.isVoiceNote) {
      const voiceAtt = params.attachments?.[0];
      if (!voiceAtt || !voiceAtt.url) {
        return { success: false, error: 'Voice note message requires a valid audio attachment URL.' };
      }
      const dur = params.voiceNoteDuration || voiceAtt.duration || 0;
      if (dur > 600) {
        return { success: false, error: 'Voice note duration exceeds maximum allowed limit of 10 minutes (600s).' };
      }
    }

    const id = params.id || `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();

    const existingIndex = this.messages.findIndex((m) => m.id === id);
    if (existingIndex >= 0) {
      // Idempotent retry: return already existing message
      return { success: true, message: this.messages[existingIndex], isDuplicate: true };
    }

    const newMsg: DirectMessage = {
      id,
      senderId,
      receiverId,
      content,
      text: content,
      attachments: params.attachments,
      isVoiceNote: params.isVoiceNote,
      voiceNoteDuration: params.voiceNoteDuration,
      isRead: false,
      read: false,
      status: 'delivered',
      createdAt: nowIso,
      timestamp: nowIso,
    };

    this.messages.push(newMsg);
    this.saveToDisk();

    // Broadcast in real-time
    this.events.emit('message_created', newMsg);

    return { success: true, message: newMsg, isDuplicate: false };
  }

  /**
   * Marks messages as read for a given conversation.
   * Emits 'messages_read' event for instant read receipts.
   */
  public markAsRead(requester: { studentId?: string; isAdmin?: boolean }, senderId: string): { changed: boolean; count: number } {
    this.init();

    let count = 0;
    const reqId = requester.studentId?.trim();
    const cleanSender = senderId.trim();

    this.messages = this.messages.map((m) => {
      const isSenderMatch =
        m.senderId === cleanSender ||
        (cleanSender === 'currentUser' && m.senderId === 'stu-ola') ||
        (cleanSender === 'stu-ola' && m.senderId === 'currentUser');

      const isTarget = requester.isAdmin
        ? isSenderMatch && (m.receiverId === 'admin' || m.receiverId === 'gifted-admin')
        : isSenderMatch &&
          (m.receiverId === reqId ||
            (reqId === 'currentUser' && m.receiverId === 'stu-ola') ||
            (reqId === 'stu-ola' && m.receiverId === 'currentUser'));

      if (isTarget && (!m.isRead || m.status !== 'read')) {
        count++;
        return { ...m, isRead: true, read: true, status: 'read' };
      }
      return m;
    });

    if (count > 0) {
      this.saveToDisk();
      this.events.emit('messages_read', {
        readerId: reqId,
        isAdmin: requester.isAdmin,
        senderId: cleanSender,
        count,
      });
    }

    return { changed: count > 0, count };
  }
}

export const authoritativeMessageStore = new AuthoritativeMessageStore();
authoritativeMessageStore.init();
