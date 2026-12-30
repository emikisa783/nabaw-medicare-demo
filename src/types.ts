export type Branch = 'Mukono' | 'Kayunga';

export type VisitStatus = 'Waiting' | 'In Consultation' | 'Lab' | 'Pharmacy' | 'Completed';

export type StaffRole = 'Admin' | 'Doctor' | 'Pharmacist' | 'Receptionist';

export interface PatientVisit {
  id: string;
  patientName: string;
  age: number;
  gender: 'M' | 'F';
  phone: string;
  branch: Branch;
  department: string;
  doctor: string;
  vitals: {
    bp: string;
    temp: string;
    pulse: string;
    spo2: string;
    weight: string;
  };
  status: VisitStatus;
  complaint: string;
  timeIn: string;
}

export interface WardBed {
  id: string;
  ward: 'Maternity Ward' | 'Surgical Recovery' | 'General Ward';
  bedLabel: string;
  branch: Branch;
  status: 'Occupied' | 'Available' | 'Cleaning';
  patientName?: string;
  diagnosis?: string;
  admittedAt?: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  phone: string;
  branch: Branch;
  department: string;
  preferredDate: string;
  notes: string;
  status: 'Pending' | 'Confirmed' | 'Checked In';
}

export interface LabOrder {
  id: string;
  patientName: string;
  branch: Branch;
  testName: string;
  orderedBy: string;
  status: 'Pending' | 'Completed';
  result?: string;
  priceUgx: number;
}

export interface PharmacyItem {
  id: string;
  name: string;
  category: 'Antibiotic' | 'Anti-Malarial' | 'Dermatology (Esapharma)' | 'Analgesic' | 'IV / Surgical';
  sku: string;
  stock: number;
  reorderLevel: number;
  unitPriceUgx: number;
  supplier: string;
}

export interface Invoice {
  id: string;
  patientName: string;
  branch: Branch;
  items: { description: string; amountUgx: number }[];
  totalUgx: number;
  status: 'Unpaid' | 'Paid';
  paymentMethod?: 'Cash' | 'MTN MoMo' | 'Airtel Money' | 'Insurance';
  date: string;
}
