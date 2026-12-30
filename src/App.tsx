import { useEffect, useState } from 'react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_INVOICES,
  INITIAL_LAB_ORDERS,
  INITIAL_PHARMACY,
  INITIAL_VISITS,
  INITIAL_WARDS,
} from './data/initialData';
import {
  Appointment,
  Branch,
  Invoice,
  LabOrder,
  PatientVisit,
  PharmacyItem,
  VisitStatus,
  WardBed,
} from './types';
import { PublicWebsite } from './components/PublicWebsite';
import { HmsDemo } from './components/HmsDemo';

const STORAGE_KEY = 'nabaw_medicare_demo_v2';

const STATUS_FLOW: VisitStatus[] = ['Waiting', 'In Consultation', 'Lab', 'Pharmacy', 'Completed'];

export function App() {
  const [mode, setMode] = useState<'website' | 'hms'>('website');

  const [visits, setVisits] = useState<PatientVisit[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).visits ?? INITIAL_VISITS : INITIAL_VISITS;
  });
  const [wards, setWards] = useState<WardBed[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).wards ?? INITIAL_WARDS : INITIAL_WARDS;
  });
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).appointments ?? INITIAL_APPOINTMENTS : INITIAL_APPOINTMENTS;
  });
  const [labOrders, setLabOrders] = useState<LabOrder[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).labOrders ?? INITIAL_LAB_ORDERS : INITIAL_LAB_ORDERS;
  });
  const [pharmacyItems, setPharmacyItems] = useState<PharmacyItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).pharmacyItems ?? INITIAL_PHARMACY : INITIAL_PHARMACY;
  });
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved).invoices ?? INITIAL_INVOICES : INITIAL_INVOICES;
  });

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ visits, wards, appointments, labOrders, pharmacyItems, invoices })
    );
  }, [visits, wards, appointments, labOrders, pharmacyItems, invoices]);

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setVisits(INITIAL_VISITS);
    setWards(INITIAL_WARDS);
    setAppointments(INITIAL_APPOINTMENTS);
    setLabOrders(INITIAL_LAB_ORDERS);
    setPharmacyItems(INITIAL_PHARMACY);
    setInvoices(INITIAL_INVOICES);
  };

  const handleBookAppointment = (apt: Omit<Appointment, 'id' | 'status'>) => {
    const newApt: Appointment = {
      ...apt,
      id: `APT-${Math.floor(200 + Math.random() * 800)}`,
      status: 'Pending',
    };
    setAppointments((prev) => [newApt, ...prev]);
  };

  const handleAddVisit = (visit: Omit<PatientVisit, 'id' | 'timeIn'>) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newVisit: PatientVisit = {
      ...visit,
      id: `VIS-${Math.floor(100 + Math.random() * 900)}`,
      timeIn: now,
    };
    setVisits((prev) => [newVisit, ...prev]);
    setInvoices((prev) => [
      {
        id: `INV-${Math.floor(500 + Math.random() * 500)}`,
        patientName: visit.patientName,
        branch: visit.branch,
        items: [{ description: `${visit.department} Consultation`, amountUgx: 20000 }],
        totalUgx: 20000,
        status: 'Unpaid',
        date: 'Today',
      },
      ...prev,
    ]);
  };

  const handleAdvanceVisit = (id: string) => {
    setVisits((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const idx = STATUS_FLOW.indexOf(v.status);
        const next = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
        return { ...v, status: next };
      })
    );
  };

  const handleToggleBedStatus = (id: string) => {
    const order: WardBed['status'][] = ['Available', 'Occupied', 'Cleaning'];
    setWards((prev) =>
      prev.map((w) => {
        if (w.id !== id) return w;
        const next = order[(order.indexOf(w.status) + 1) % order.length];
        return {
          ...w,
          status: next,
          patientName: next === 'Occupied' ? w.patientName || 'Admitted Patient' : undefined,
          diagnosis: next === 'Occupied' ? w.diagnosis || 'Post-op / Inpatient observation' : undefined,
          admittedAt: next === 'Occupied' ? w.admittedAt || 'Just now' : undefined,
        };
      })
    );
  };

  const handleCheckInAppointment = (aptId: string) => {
    const apt = appointments.find((a) => a.id === aptId);
    if (!apt) return;
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: 'Checked In' } : a))
    );
    handleAddVisit({
      patientName: apt.patientName,
      age: 30,
      gender: 'F',
      phone: apt.phone,
      branch: apt.branch,
      department: apt.department,
      doctor: 'Dr. Nagimesi Annan',
      vitals: { bp: '120/80', temp: '36.7°C', pulse: '76 bpm', spo2: '99%', weight: '65 kg' },
      status: 'Waiting',
      complaint: apt.notes || 'Scheduled appointment',
    });
  };

  const handleAddLabOrder = (order: Omit<LabOrder, 'id' | 'status'>) => {
    setLabOrders((prev) => [
      { ...order, id: `LAB-${Math.floor(300 + Math.random() * 700)}`, status: 'Pending' },
      ...prev,
    ]);
  };

  const handleCompleteLabOrder = (id: string, result: string) => {
    setLabOrders((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: 'Completed', result } : l))
    );
  };

  const handleDispenseMedicine = (
    medId: string,
    qty: number,
    patientName: string,
    branch: Branch
  ) => {
    const med = pharmacyItems.find((m) => m.id === medId);
    if (!med || med.stock < qty) return;

    setPharmacyItems((prev) =>
      prev.map((m) => (m.id === medId ? { ...m, stock: m.stock - qty } : m))
    );

    const charge = med.unitPriceUgx * qty;
    setInvoices((prev) => {
      const existing = prev.find(
        (i) => i.patientName.toLowerCase() === patientName.toLowerCase() && i.status === 'Unpaid'
      );
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id
            ? {
                ...i,
                items: [...i.items, { description: `${med.name} x${qty}`, amountUgx: charge }],
                totalUgx: i.totalUgx + charge,
              }
            : i
        );
      }
      return [
        {
          id: `INV-${Math.floor(500 + Math.random() * 500)}`,
          patientName,
          branch,
          items: [{ description: `${med.name} x${qty}`, amountUgx: charge }],
          totalUgx: charge,
          status: 'Unpaid',
          date: 'Today',
        },
        ...prev,
      ];
    });
  };

  const handleRestockMedicine = (medId: string) => {
    setPharmacyItems((prev) =>
      prev.map((m) => (m.id === medId ? { ...m, stock: m.stock + 20 } : m))
    );
  };

  const handlePayInvoice = (id: string, method: NonNullable<Invoice['paymentMethod']>) => {
    setInvoices((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: 'Paid', paymentMethod: method } : i))
    );
  };

  if (mode === 'hms') {
    return (
      <HmsDemo
        onBackToWebsite={() => setMode('website')}
        onResetDemo={handleResetDemo}
        visits={visits}
        wards={wards}
        appointments={appointments}
        labOrders={labOrders}
        pharmacyItems={pharmacyItems}
        invoices={invoices}
        onAddVisit={handleAddVisit}
        onAdvanceVisit={handleAdvanceVisit}
        onToggleBedStatus={handleToggleBedStatus}
        onCheckInAppointment={handleCheckInAppointment}
        onAddLabOrder={handleAddLabOrder}
        onCompleteLabOrder={handleCompleteLabOrder}
        onDispenseMedicine={handleDispenseMedicine}
        onRestockMedicine={handleRestockMedicine}
        onPayInvoice={handlePayInvoice}
      />
    );
  }

  return (
    <PublicWebsite
      onOpenHms={() => setMode('hms')}
      pharmacyItems={pharmacyItems}
      onBookAppointment={handleBookAppointment}
    />
  );
}

export default App;
