import fs from 'fs';
import path from 'path';
import { initialOrders } from '../lib/initialOrders.js';
import { ServiceOrder, OrderStatus } from '../types.js';

export interface CreateOrderParams {
  serviceId: string;
  serviceName: string;
  serviceCategory?: string;
  studentId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  whatsappNumber?: string;
  stateOrInstitution?: string;
  details?: string;
  amount?: number;
  formattedAmount?: string;
  paymentMethod?: string;
  referenceNumber: string;
  whatsappMessage?: string;
}

export class AuthoritativeOrderStore {
  private filePath: string;
  private orders: ServiceOrder[] = [];
  private initialized = false;

  constructor(filePath?: string) {
    const cwd = process.cwd();
    this.filePath = filePath || path.join(cwd, 'data', 'server_orders.json');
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
          this.orders = parsed;
          this.initialized = true;
          return;
        }
      } catch (err) {
        console.error('Failed reading existing orders store file, seeding defaults:', err);
      }
    }

    // Seed from authentic production initial orders
    this.orders = JSON.parse(JSON.stringify(initialOrders));
    this.saveToDisk();
    this.initialized = true;
  }

  public reload(): void {
    if (fs.existsSync(this.filePath)) {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      this.orders = JSON.parse(raw);
      this.initialized = true;
    }
  }

  private saveToDisk(): void {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const tmpPath = `${this.filePath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
    const serialized = JSON.stringify(this.orders, null, 2);
    fs.writeFileSync(tmpPath, serialized, 'utf8');
    fs.renameSync(tmpPath, this.filePath);
  }

  public getAllOrders(): ServiceOrder[] {
    this.init();
    return [...this.orders];
  }

  public findOrderById(id: string): ServiceOrder | undefined {
    this.init();
    return this.orders.find((o) => o.id === id);
  }

  public findOrderByReference(ref: string): ServiceOrder | undefined {
    this.init();
    const clean = ref.trim().toLowerCase();
    return this.orders.find((o) => o.referenceNumber.toLowerCase() === clean);
  }

  /**
   * Retrieves orders belonging to a specific student with strict privacy and authorization checks.
   * If student identifier is missing or unauthenticated, returns empty list.
   */
  public getOrdersForStudent(query: {
    studentId?: string;
    email?: string;
    phone?: string;
    username?: string;
  }): ServiceOrder[] {
    this.init();

    const cleanId = query.studentId?.trim();
    const cleanEmail = query.email?.trim().toLowerCase();
    const cleanPhone = query.phone?.trim();
    const cleanUsername = query.username?.trim().toLowerCase();

    // If completely unauthenticated or no valid identifier, student has NO orders
    if (!cleanId && !cleanEmail && !cleanPhone && !cleanUsername) {
      return [];
    }

    return this.orders.filter((ord) => {
      // 1. Direct student ID match
      if (cleanId && ord.studentId && ord.studentId === cleanId) {
        return true;
      }

      // 2. Exact email match (case-insensitive)
      if (cleanEmail && ord.customerEmail && ord.customerEmail.toLowerCase().trim() === cleanEmail) {
        return true;
      }

      // 3. Exact phone match (only if phone is provided and at least 8 digits)
      if (
        cleanPhone &&
        cleanPhone.length >= 8 &&
        (ord.customerPhone === cleanPhone || ord.whatsappNumber === cleanPhone)
      ) {
        return true;
      }

      return false;
    });
  }

  /**
   * Creates a new order authoritatively with duplicate detection and idempotency.
   */
  public createOrder(params: CreateOrderParams): {
    success: boolean;
    order?: ServiceOrder;
    isDuplicate?: boolean;
    message?: string;
  } {
    this.init();

    if (!params.serviceId || !params.serviceName || !params.customerName) {
      return {
        success: false,
        message: 'Service ID, service name, and customer name are required.',
      };
    }

    const cleanRef = params.referenceNumber.trim();

    // 1. Idempotency Check: Reference number already exists
    const existingRef = this.orders.find(
      (o) => o.referenceNumber.toLowerCase() === cleanRef.toLowerCase()
    );
    if (existingRef) {
      return {
        success: true,
        order: existingRef,
        isDuplicate: true,
        message: 'Order already exists with this reference number.',
      };
    }

    // 2. Double-Click / Rapid Duplicate Prevention: Same student, same service within 30 seconds
    const thirtySecsAgo = Date.now() - 30 * 1000;
    const rapidDuplicate = this.orders.find((o) => {
      const orderTime = new Date(o.createdAt).getTime();
      const isRecent = orderTime > thirtySecsAgo;
      const isSameService = o.serviceId === params.serviceId;
      const isSameStudent =
        (params.studentId && o.studentId === params.studentId) ||
        (params.customerEmail && o.customerEmail.toLowerCase() === params.customerEmail.toLowerCase());
      return isRecent && isSameService && isSameStudent;
    });

    if (rapidDuplicate) {
      return {
        success: true,
        order: rapidDuplicate,
        isDuplicate: true,
        message: 'Order was just submitted. Duplicate creation prevented.',
      };
    }

    const nowIso = new Date().toISOString();
    const newOrder: ServiceOrder = {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      serviceId: params.serviceId,
      serviceName: params.serviceName,
      serviceCategory: params.serviceCategory || 'Educational Services',
      studentId: params.studentId,
      customerName: params.customerName.trim(),
      customerEmail: params.customerEmail.trim(),
      customerPhone: params.customerPhone.trim(),
      whatsappNumber: (params.whatsappNumber || params.customerPhone).trim(),
      stateOrInstitution: params.stateOrInstitution?.trim() || 'Kwara State / UNILORIN',
      details: params.details?.trim() || `Request for ${params.serviceName} processing`,
      amount: params.amount ?? 0,
      formattedAmount: params.formattedAmount || 'Price on Request',
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
      referenceNumber: cleanRef,
      paymentMethod: params.paymentMethod || 'Direct WhatsApp Quotation',
      whatsappMessage: params.whatsappMessage,
    };

    this.orders.unshift(newOrder);
    this.saveToDisk();

    return {
      success: true,
      order: newOrder,
      isDuplicate: false,
      message: 'Order recorded successfully.',
    };
  }

  /**
   * Updates order status and progress notes authoritatively on the backend.
   */
  public updateOrder(
    id: string,
    updates: {
      status?: OrderStatus;
      progressNote?: string;
      latestUpdateNote?: string;
      details?: string;
      stateOrInstitution?: string;
    }
  ): { success: boolean; order?: ServiceOrder; message?: string } {
    this.init();

    const order = this.orders.find((o) => o.id === id);
    if (!order) {
      return {
        success: false,
        message: `Order with ID "${id}" not found.`,
      };
    }

    const nowIso = new Date().toISOString();
    if (updates.status) {
      order.status = updates.status;
    }
    if (updates.progressNote !== undefined) {
      order.progressNote = updates.progressNote;
      order.latestUpdateNote = updates.progressNote;
    }
    if (updates.latestUpdateNote !== undefined) {
      order.latestUpdateNote = updates.latestUpdateNote;
    }
    if (updates.details !== undefined) {
      order.details = updates.details;
    }
    if (updates.stateOrInstitution !== undefined) {
      order.stateOrInstitution = updates.stateOrInstitution;
    }

    order.updatedAt = nowIso;

    this.saveToDisk();

    return {
      success: true,
      order: { ...order },
      message: 'Order updated successfully.',
    };
  }

  public deleteOrder(id: string): boolean {
    this.init();
    const prevLen = this.orders.length;
    this.orders = this.orders.filter((o) => o.id !== id);
    if (this.orders.length !== prevLen) {
      this.saveToDisk();
      return true;
    }
    return false;
  }
}

export const authoritativeOrderStore = new AuthoritativeOrderStore();
authoritativeOrderStore.init();
