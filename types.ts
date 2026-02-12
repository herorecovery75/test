
export enum Role {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN'
}

export interface Booking {
  id: string;
  customerName: string;
  phone: string;
  date: string;
  time: string;
  service: string;
  duration: number; // in minutes
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
}

export interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
  metadata?: any;
}

export interface User {
  phone?: string;
  role: Role;
}
