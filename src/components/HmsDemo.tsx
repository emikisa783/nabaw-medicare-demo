import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
  Pill,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Appointment,
  Branch,
  Invoice,
  LabOrder,
  PatientVisit,
  PharmacyItem,
  StaffRole,
  VisitStatus,
  WardBed,
} from '../types';
import { formatUgx } from '../data/initialData';

interface HmsDemoProps {
  onBackToWebsite: () => void;
  onResetDemo: () => void;
  visits: PatientVisit[];
  wards: WardBed[];
  appointments: Appointment[];
  labOrders: LabOrder[];
  pharmacyItems: PharmacyItem[];
  invoices: Invoice[];
  onAddVisit: (visit: Omit<PatientVisit, 'id' | 'timeIn'>) => void;
  onAdvanceVisit: (id: string) => void;
  onToggleBedStatus: (id: string) => void;
  onCheckInAppointment: (aptId: string) => void;
  onAddLabOrder: (order: Omit<LabOrder, 'id' | 'status'>) => void;
  onCompleteLabOrder: (id: string, result: string) => void;
  onDispenseMedicine: (medId: string, qty: number, patientName: string, branch: Branch) => void;
  onRestockMedicine: (medId: string) => void;
  onPayInvoice: (id: string, method: NonNullable<Invoice['paymentMethod']>) => void;
}

type HmsTab = 'overview' | 'opd' | 'wards' | 'appointments' | 'lab' | 'pharmacy' | 'billing';

const STATUS_BADGE: Record<VisitStatus, string> = {
  Waiting: 'bg-slate-200/80 text-slate-700',
  'In Consultation': 'bg-blue-100 text-blue-700',
  Lab: 'bg-purple-100 text-purple-700',
  Pharmacy: 'bg-amber-100 text-amber-800',
  Completed: 'bg-emerald-100 text-emerald-700',
};

const NEXT_STATUS: Record<VisitStatus, string> = {
  Waiting: 'Start Consult',
  'In Consultation': 'Send to Lab',
  Lab: 'Send to Pharmacy',
  Pharmacy: 'Complete Visit',
  Completed: 'Completed',
};

export const HmsDemo: React.FC<HmsDemoProps> = ({
  onBackToWebsite,
  onResetDemo,
  visits,
  wards,
  appointments,
  labOrders,
  pharmacyItems,
  invoices,
  onAddVisit,
  onAdvanceVisit,
  onToggleBedStatus,
  onCheckInAppointment,
  onAddLabOrder,
  onCompleteLabOrder,
  onDispenseMedicine,
  onRestockMedicine,
  onPayInvoice,
}) => {
  const [tab, setTab] = useState<HmsTab>('overview');
  const [branchFilter, setBranchFilter] = useState<'All' | Branch>('All');
  const [role, setRole] = useState<StaffRole>('Admin');
  const [medSearch, setMedSearch] = useState('');
  const [receiptInvoice, setReceiptInvoice] = useState<Invoice | null>(null);

  const [showNewPatient, setShowNewPatient] = useState(false);
  const [newPatient, setNewPatient] = useState({
    patientName: '',
    age: 28,
    gender: 'F' as 'M' | 'F',
    phone: '',
    branch: 'Mukono' as Branch,
    department: 'Outpatient (OPD)',
    doctor: 'Dr. Nagimesi Annan',
    bp: '120/80',
    temp: '36.8°C',
    pulse: '78 bpm',
    spo2: '99%',
    weight: '65 kg',
    complaint: '',
  });

  const [showNewLab, setShowNewLab] = useState(false);
  const [newLab, setNewLab] = useState({
    patientName: visits[0]?.patientName ?? 'Nakato Sarah',
    branch: 'Mukono' as Branch,
    testName: 'Malaria RDT & Blood Smear',
    orderedBy: 'Dr. Nagimesi Annan',
    priceUgx: 15000,
  });
  const [labResultDrafts, setLabResultDrafts] = useState<Record<string, string>>({});

  const [dispenseMed, setDispenseMed] = useState<PharmacyItem | null>(null);
  const [dispenseQty, setDispenseQty] = useState(1);
  const [dispensePatient, setDispensePatient] = useState(visits[0]?.patientName ?? 'Walk-in Patient');

  const filterByBranch = <T extends { branch: Branch }>(items: T[]) =>
    branchFilter === 'All' ? items : items.filter((i) => i.branch === branchFilter);

  const visibleVisits = filterByBranch(visits);
  const visibleWards = filterByBranch(wards);
  const visibleAppointments = filterByBranch(appointments);
  const visibleLabs = filterByBranch(labOrders);
  const visibleInvoices = filterByBranch(invoices);
  const lowStockItems = pharmacyItems.filter((m) => m.stock <= m.reorderLevel);
  const occupiedBeds = visibleWards.filter((w) => w.status === 'Occupied').length;
  const totalRevenue = visibleInvoices
    .filter((i) => i.status === 'Paid')
    .reduce((sum, i) => sum + i.totalUgx, 0);

  const filteredMeds = pharmacyItems.filter(
    (m) =>
      m.name.toLowerCase().includes(medSearch.toLowerCase()) ||
      m.sku.toLowerCase().includes(medSearch.toLowerCase())
  );

  const handleCreatePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatient.patientName.trim()) return;
    onAddVisit({
      patientName: newPatient.patientName,
      age: Number(newPatient.age) || 25,
      gender: newPatient.gender,
      phone: newPatient.phone || '+256 700 000 000',
      branch: newPatient.branch,
      department: newPatient.department,
      doctor: newPatient.doctor,
      vitals: {
        bp: newPatient.bp,
        temp: newPatient.temp,
        pulse: newPatient.pulse,
        spo2: newPatient.spo2,
        weight: newPatient.weight,
      },
      status: 'Waiting',
      complaint: newPatient.complaint || 'General consultation',
    });
    setShowNewPatient(false);
    setNewPatient({ ...newPatient, patientName: '', phone: '', complaint: '' });
  };

  const handleCreateLab = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLabOrder(newLab);
    setShowNewLab(false);
  };

  const handleConfirmDispense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispenseMed || dispenseQty < 1) return;
    onDispenseMedicine(
      dispenseMed.id,
      dispenseQty,
      dispensePatient,
      branchFilter === 'All' ? 'Mukono' : branchFilter
    );
    setDispenseMed(null);
    setDispenseQty(1);
  };

  const navItems: {
    id: HmsTab;
    label: string;
    shortLabel: string;
    icon: React.ElementType;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Executive Dashboard', shortLabel: 'Overview', icon: LayoutDashboard },
    {
      id: 'opd',
      label: 'OPD & Triage Queue',
      shortLabel: 'OPD',
      icon: Users,
      badge: visibleVisits.filter((v) => v.status !== 'Completed').length,
    },
    { id: 'wards', label: 'Wards & Theatre', shortLabel: 'Wards', icon: BedDouble, badge: occupiedBeds },
    {
      id: 'appointments',
      label: 'Appointments',
      shortLabel: 'Bookings',
      icon: CalendarCheck,
      badge: visibleAppointments.filter((a) => a.status !== 'Checked In').length,
    },
    {
      id: 'lab',
      label: 'Lab & Ultrasound',
      shortLabel: 'Lab',
      icon: FlaskConical,
      badge: visibleLabs.filter((l) => l.status === 'Pending').length,
    },
    { id: 'pharmacy', label: 'Pharmacy & POS', shortLabel: 'Pharmacy', icon: Pill, badge: lowStockItems.length },
    {
      id: 'billing',
      label: 'Billing & MoMo',
      shortLabel: 'Billing',
      icon: Receipt,
      badge: visibleInvoices.filter((i) => i.status === 'Unpaid').length,
    },
  ];

  const deptBreakdown = [
    {
      name: 'Outpatient (OPD)',
      count: visibleVisits.filter((v) => v.department === 'Outpatient (OPD)').length + 14,
      pct: 72,
    },
    {
      name: 'Obstetrics & Gynecology',
      count: visibleVisits.filter((v) => v.department.includes('Obstetrics')).length + 8,
      pct: 54,
    },
    {
      name: 'Pediatrics',
      count: visibleVisits.filter((v) => v.department === 'Pediatrics').length + 6,
      pct: 42,
    },
    {
      name: 'General Surgery',
      count: visibleVisits.filter((v) => v.department.includes('Surgery')).length + 3,
      pct: 28,
    },
  ];

  return (
    <div className="min-h-screen neu-surface flex flex-col pb-8">
      {/* Top HMS Neumorphic Bar (Mobile Optimized) */}
      <header className="sticky top-0 z-40 neu-surface/95 backdrop-blur-md px-3 sm:px-6 pt-2.5 pb-2">
        <div className="max-w-7xl mx-auto neu-card-sm px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onBackToWebsite}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl neu-btn text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Site</span>
            </button>
            <div className="flex items-center gap-2">
              <img
                src="/images/logo.avif"
                alt="Nabaw Logo"
                className="h-7 w-auto object-contain rounded-md"
              />
              <div>
                <div className="font-heading font-bold text-xs sm:text-base text-slate-900 leading-tight">
                  Nabaw HMS
                </div>
                <div className="text-[9px] sm:text-[10px] font-semibold text-emerald-700 uppercase tracking-wider">
                  Hospital &amp; Pharmacy
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value as 'All' | Branch)}
              className="neu-inset px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-slate-700 focus:outline-none"
              aria-label="Branch filter"
            >
              <option value="All">All Branches</option>
              <option value="Mukono">Mukono</option>
              <option value="Kayunga">Kayunga</option>
            </select>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="neu-inset px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold text-emerald-800 focus:outline-none max-w-[105px] sm:max-w-none"
              aria-label="Role switcher"
            >
              <option value="Admin">Admin</option>
              <option value="Doctor">Doctor</option>
              <option value="Pharmacist">Pharmacist</option>
              <option value="Receptionist">Reception</option>
            </select>

            <button
              onClick={onResetDemo}
              title="Reset demo data"
              className="p-2 rounded-xl neu-btn text-slate-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Scrollable Navigation Tabs */}
        <div className="lg:hidden max-w-7xl mx-auto mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active ? 'neu-btn-primary' : 'neu-btn text-slate-700'
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                <span>{item.shortLabel}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-4 grid lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="neu-card p-3 space-y-1.5">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'neu-btn-primary'
                      : 'text-slate-600 hover:text-emerald-800 hover:bg-white/40'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        active ? 'bg-white/25 text-white' : 'neu-inset text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="neu-card p-4 text-xs space-y-2">
            <div className="font-bold text-emerald-800 uppercase tracking-wider text-[11px]">
              Active Session: {role}
            </div>
            <p className="text-slate-600 leading-relaxed">
              Interactive UI preview for <strong>Nabaw Medicare Centre &amp; Pharmacy</strong>.
              Test walk-in triage, ward beds, lab results, dispensing, and Mobile Money receipts.
            </p>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-5">
          {/* EXECUTIVE OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="neu-card p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Active OPD</div>
                  <div className="font-heading text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                    {visibleVisits.filter((v) => v.status !== 'Completed').length}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-emerald-700 font-semibold mt-0.5">
                    {visibleVisits.length} visits today
                  </div>
                </div>
                <div className="neu-card p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Ward Beds</div>
                  <div className="font-heading text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                    {occupiedBeds}/{visibleWards.length}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-blue-700 font-semibold mt-0.5">
                    Occupied
                  </div>
                </div>
                <div className="neu-card p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Lab / Alerts</div>
                  <div className="font-heading text-xl sm:text-2xl font-extrabold text-purple-700 mt-1">
                    {visibleLabs.filter((l) => l.status === 'Pending').length}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-0.5">
                    {lowStockItems.length} low stock
                  </div>
                </div>
                <div className="neu-card p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Revenue</div>
                  <div className="font-heading text-base sm:text-xl font-extrabold text-emerald-700 mt-1 truncate">
                    {formatUgx(totalRevenue)}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-0.5">
                    Cash &amp; MoMo
                  </div>
                </div>
              </div>

              {/* Department Load Visual + Quick Actions */}
              <div className="grid md:grid-cols-12 gap-5">
                <div className="md:col-span-7 neu-card p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900">
                      Department Volume (Today)
                    </h2>
                    <span className="text-xs font-semibold text-emerald-700">{branchFilter}</span>
                  </div>
                  <div className="space-y-3">
                    {deptBreakdown.map((d) => (
                      <div key={d.name} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold text-slate-700">
                          <span>{d.name}</span>
                          <span>{d.count} patients</span>
                        </div>
                        <div className="h-2.5 sm:h-3 neu-inset rounded-full overflow-hidden p-0.5">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-500"
                            style={{ width: `${d.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-5 neu-card p-4 sm:p-5 space-y-2.5">
                  <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900">
                    Quick Staff Actions
                  </h2>
                  <button
                    onClick={() => {
                      setTab('opd');
                      setShowNewPatient(true);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl neu-btn-primary text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" /> Register Walk-In Patient
                  </button>
                  <button
                    onClick={() => setTab('wards')}
                    className="w-full py-2.5 px-4 rounded-xl neu-btn text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <BedDouble className="w-4 h-4 text-emerald-700" /> Check Ward &amp; Theatre Beds
                  </button>
                  <button
                    onClick={() => setTab('pharmacy')}
                    className="w-full py-2.5 px-4 rounded-xl neu-btn text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Pill className="w-4 h-4 text-emerald-700" /> Open Pharmacy POS
                  </button>
                </div>
              </div>

              {/* Live Patient Flow: Mobile Cards + Desktop Table */}
              <div className="neu-card p-4 sm:p-5 space-y-3.5">
                <h2 className="font-heading font-bold text-sm sm:text-base text-slate-900">
                  Live Patient Flow Queue
                </h2>

                {/* Mobile Stacked Cards */}
                <div className="md:hidden space-y-3">
                  {visibleVisits.map((v) => (
                    <div key={v.id} className="neu-card-sm p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-slate-900">{v.patientName}</div>
                          <div className="text-[11px] text-slate-500">
                            {v.age}y {v.gender} • {v.branch} • {v.timeIn}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${STATUS_BADGE[v.status]}`}
                        >
                          {v.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">{v.department}</div>
                      <div className="text-[11px] text-slate-500">
                        BP {v.vitals.bp} • {v.vitals.temp} • SpO₂ {v.vitals.spo2}
                      </div>
                      {v.status !== 'Completed' && (
                        <button
                          onClick={() => onAdvanceVisit(v.id)}
                          className="w-full py-2 rounded-xl neu-btn text-emerald-800 text-xs font-semibold cursor-pointer"
                        >
                          {NEXT_STATUS[v.status]} →
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-300/70 text-xs text-slate-500">
                        <th className="py-2.5 pr-4">Patient</th>
                        <th className="py-2.5 pr-4">Branch / Dept</th>
                        <th className="py-2.5 pr-4">Vitals</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300/40">
                      {visibleVisits.map((v) => (
                        <tr key={v.id}>
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-slate-900">{v.patientName}</div>
                            <div className="text-xs text-slate-500">
                              {v.age}y {v.gender} • {v.timeIn}
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="text-xs font-semibold text-slate-800">{v.branch}</div>
                            <div className="text-xs text-slate-500">{v.department}</div>
                          </td>
                          <td className="py-3 pr-4 text-xs text-slate-600">
                            BP {v.vitals.bp} • {v.vitals.temp} • SpO₂ {v.vitals.spo2}
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[v.status]}`}
                            >
                              {v.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {v.status !== 'Completed' && (
                              <button
                                onClick={() => onAdvanceVisit(v.id)}
                                className="px-3 py-1.5 rounded-xl neu-btn text-emerald-800 text-xs font-semibold cursor-pointer"
                              >
                                {NEXT_STATUS[v.status]}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* OPD & TRIAGE TAB */}
          {tab === 'opd' && (
            <div className="neu-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900">
                    OPD Registration &amp; Triage
                  </h2>
                  <p className="text-xs text-slate-500">
                    Capture vitals and route patients across departments
                  </p>
                </div>
                <button
                  onClick={() => setShowNewPatient(!showNewPatient)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> New Patient
                </button>
              </div>

              {showNewPatient && (
                <form
                  onSubmit={handleCreatePatient}
                  className="neu-inset p-3.5 sm:p-4 grid sm:grid-cols-3 gap-3"
                >
                  <input
                    required
                    placeholder="Patient Full Name"
                    value={newPatient.patientName}
                    onChange={(e) => setNewPatient({ ...newPatient, patientName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                  />
                  <input
                    placeholder="Phone (+256...)"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Age"
                      value={newPatient.age}
                      onChange={(e) => setNewPatient({ ...newPatient, age: Number(e.target.value) })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                    />
                    <select
                      value={newPatient.gender}
                      onChange={(e) => setNewPatient({ ...newPatient, gender: e.target.value as 'M' | 'F' })}
                      className="w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                    >
                      <option value="F">Female</option>
                      <option value="M">Male</option>
                    </select>
                  </div>
                  <select
                    value={newPatient.branch}
                    onChange={(e) => setNewPatient({ ...newPatient, branch: e.target.value as Branch })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                  >
                    <option value="Mukono">Mukono Branch</option>
                    <option value="Kayunga">Kayunga Branch</option>
                  </select>
                  <select
                    value={newPatient.department}
                    onChange={(e) => setNewPatient({ ...newPatient, department: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                  >
                    <option>Outpatient (OPD)</option>
                    <option>General Surgery</option>
                    <option>Obstetrics &amp; Gynecology</option>
                    <option>Pediatrics</option>
                  </select>
                  <input
                    placeholder="BP (e.g. 120/80)"
                    value={newPatient.bp}
                    onChange={(e) => setNewPatient({ ...newPatient, bp: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                  />
                  <input
                    placeholder="Chief Complaint"
                    value={newPatient.complaint}
                    onChange={(e) => setNewPatient({ ...newPatient, complaint: e.target.value })}
                    className="sm:col-span-2 w-full px-3 py-2.5 rounded-xl bg-white/80 border border-white text-base sm:text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 rounded-xl neu-btn-primary text-sm font-semibold cursor-pointer"
                  >
                    Add to Queue
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {visibleVisits.map((v) => (
                  <div
                    key={v.id}
                    className="neu-card-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{v.patientName}</span>
                        <span className="text-xs text-slate-500">({v.id})</span>
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE[v.status]}`}>
                          {v.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        {v.branch} • {v.department} • {v.doctor}
                      </div>
                      <div className="text-xs text-slate-500">
                        {v.complaint} | BP {v.vitals.bp} • {v.vitals.temp} • SpO₂ {v.vitals.spo2}
                      </div>
                    </div>
                    {v.status !== 'Completed' && (
                      <button
                        onClick={() => onAdvanceVisit(v.id)}
                        className="w-full sm:w-auto px-3.5 py-2 rounded-xl neu-btn text-emerald-800 text-xs font-semibold cursor-pointer shrink-0"
                      >
                        {NEXT_STATUS[v.status]} →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WARDS & THEATRE TAB */}
          {tab === 'wards' && (
            <div className="neu-card p-4 sm:p-5 space-y-4">
              <div>
                <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900">
                  Inpatient Wards &amp; Surgical Recovery
                </h2>
                <p className="text-xs text-slate-500">
                  Tap Update Bed Status to cycle Available → Occupied → Cleaning
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleWards.map((bed) => (
                  <div key={bed.id} className="neu-card-sm p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-emerald-700">{bed.ward}</div>
                        <div className="font-heading font-bold text-base text-slate-900">
                          {bed.bedLabel} • {bed.branch}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          bed.status === 'Occupied'
                            ? 'bg-blue-100 text-blue-700'
                            : bed.status === 'Available'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {bed.status}
                      </span>
                    </div>

                    {bed.status === 'Occupied' ? (
                      <div className="neu-inset p-3 text-xs space-y-1">
                        <div className="font-bold text-slate-900">{bed.patientName}</div>
                        <div className="text-slate-600">{bed.diagnosis}</div>
                        <div className="text-slate-400">Admitted: {bed.admittedAt}</div>
                      </div>
                    ) : (
                      <div className="neu-inset p-3 text-xs text-slate-500">
                        {bed.status === 'Available'
                          ? 'Sanitized & ready for admission'
                          : 'Housekeeping in progress'}
                      </div>
                    )}

                    <button
                      onClick={() => onToggleBedStatus(bed.id)}
                      className="w-full py-2.5 rounded-xl neu-btn text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Update Bed Status
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* APPOINTMENTS TAB */}
          {tab === 'appointments' && (
            <div className="neu-card p-4 sm:p-5 space-y-4">
              <div>
                <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900">
                  Online &amp; Phone Appointments
                </h2>
                <p className="text-xs text-slate-500">
                  Bookings submitted from the public website appear here automatically
                </p>
              </div>
              <div className="space-y-3">
                {visibleAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="neu-card-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {apt.patientName}{' '}
                        <span className="text-xs font-normal text-slate-500">• {apt.phone}</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {apt.branch} Branch • {apt.department} • <strong>{apt.preferredDate}</strong>
                      </div>
                      {apt.notes && <div className="text-xs text-slate-500 mt-0.5">Note: {apt.notes}</div>}
                    </div>
                    <div>
                      {apt.status === 'Checked In' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 neu-inset px-3 py-2">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Checked In to OPD
                        </span>
                      ) : (
                        <button
                          onClick={() => onCheckInAppointment(apt.id)}
                          className="w-full sm:w-auto px-4 py-2.5 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer"
                        >
                          Check-In to OPD Queue
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LAB & ULTRASOUND TAB */}
          {tab === 'lab' && (
            <div className="neu-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900">
                    Laboratory &amp; Ultrasound
                  </h2>
                  <p className="text-xs text-slate-500">Record test findings and sync to billing</p>
                </div>
                <button
                  onClick={() => setShowNewLab(!showNewLab)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Order Test
                </button>
              </div>

              {showNewLab && (
                <form
                  onSubmit={handleCreateLab}
                  className="neu-inset p-3.5 grid sm:grid-cols-4 gap-3"
                >
                  <input
                    required
                    placeholder="Patient Name"
                    value={newLab.patientName}
                    onChange={(e) => setNewLab({ ...newLab, patientName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 text-base sm:text-sm"
                  />
                  <select
                    value={newLab.testName}
                    onChange={(e) => setNewLab({ ...newLab, testName: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 text-base sm:text-sm"
                  >
                    <option>Malaria RDT &amp; Blood Smear</option>
                    <option>Complete Blood Count (CBC)</option>
                    <option>Obstetric Ultrasound Scan</option>
                    <option>Urinalysis</option>
                  </select>
                  <select
                    value={newLab.branch}
                    onChange={(e) => setNewLab({ ...newLab, branch: e.target.value as Branch })}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/80 text-base sm:text-sm"
                  >
                    <option value="Mukono">Mukono</option>
                    <option value="Kayunga">Kayunga</option>
                  </select>
                  <button
                    type="submit"
                    className="w-full px-4 py-2.5 rounded-xl neu-btn-primary text-sm font-semibold cursor-pointer"
                  >
                    Submit Order
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {visibleLabs.map((lab) => (
                  <div key={lab.id} className="neu-card-sm p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-sm text-slate-900">{lab.testName}</span>
                        <span className="text-xs text-slate-500 block sm:inline sm:ml-2">
                          {lab.patientName} ({lab.branch})
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          lab.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {lab.status}
                      </span>
                    </div>

                    {lab.status === 'Completed' ? (
                      <div className="text-xs neu-inset p-3 text-slate-700">
                        <strong>Result:</strong> {lab.result}
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="Enter lab / scan finding..."
                          value={labResultDrafts[lab.id] ?? ''}
                          onChange={(e) =>
                            setLabResultDrafts({ ...labResultDrafts, [lab.id]: e.target.value })
                          }
                          className="flex-1 px-3 py-2.5 neu-inset text-base sm:text-xs focus:outline-none"
                        />
                        <button
                          onClick={() =>
                            onCompleteLabOrder(
                              lab.id,
                              labResultDrafts[lab.id] || 'Within normal reference range'
                            )
                          }
                          className="px-4 py-2.5 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer"
                        >
                          Save Result
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PHARMACY & POS TAB */}
          {tab === 'pharmacy' && (
            <div className="neu-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900">
                    NDA Pharmacy Inventory &amp; POS
                  </h2>
                  <p className="text-xs text-slate-500">
                    Dispensing deducts stock and updates patient billing
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={medSearch}
                    onChange={(e) => setMedSearch(e.target.value)}
                    placeholder="Search drug or SKU..."
                    className="w-full pl-9 pr-3 py-2.5 neu-inset text-base sm:text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {filteredMeds.map((med) => {
                  const low = med.stock <= med.reorderLevel;
                  return (
                    <div key={med.id} className="neu-card-sm p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold text-sm text-slate-900">{med.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {med.sku} • {med.supplier}
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                            low ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {low && <AlertTriangle className="w-3 h-3" />}
                          {med.stock}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="font-bold text-sm text-slate-900">
                          {formatUgx(med.unitPriceUgx)}
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onRestockMedicine(med.id)}
                            className="px-3 py-1.5 rounded-xl neu-btn text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            +20
                          </button>
                          <button
                            disabled={med.stock === 0}
                            onClick={() => {
                              setDispenseMed(med);
                              setDispensePatient(visits[0]?.patientName ?? 'Walk-in Patient');
                            }}
                            className="px-3.5 py-1.5 rounded-xl neu-btn-primary disabled:opacity-40 text-xs font-semibold cursor-pointer"
                          >
                            Dispense
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-300/70 text-xs text-slate-500">
                      <th className="py-2.5 pr-3">Medication / Product</th>
                      <th className="py-2.5 pr-3">Stock</th>
                      <th className="py-2.5 pr-3">Unit Price</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300/40">
                    {filteredMeds.map((med) => {
                      const low = med.stock <= med.reorderLevel;
                      return (
                        <tr key={med.id}>
                          <td className="py-3 pr-3">
                            <div className="font-semibold text-slate-900">{med.name}</div>
                            <div className="text-xs text-slate-500">
                              {med.sku} • {med.supplier}
                            </div>
                          </td>
                          <td className="py-3 pr-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                low ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {low && <AlertTriangle className="w-3 h-3" />}
                              {med.stock} units
                            </span>
                          </td>
                          <td className="py-3 pr-3 font-semibold text-slate-800">
                            {formatUgx(med.unitPriceUgx)}
                          </td>
                          <td className="py-3 text-right space-x-2">
                            <button
                              onClick={() => onRestockMedicine(med.id)}
                              className="px-2.5 py-1.5 rounded-xl neu-btn text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              +20 Restock
                            </button>
                            <button
                              disabled={med.stock === 0}
                              onClick={() => {
                                setDispenseMed(med);
                                setDispensePatient(visits[0]?.patientName ?? 'Walk-in Patient');
                              }}
                              className="px-3 py-1.5 rounded-xl neu-btn-primary disabled:opacity-40 text-xs font-semibold cursor-pointer"
                            >
                              Dispense
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BILLING & RECEIPTS TAB */}
          {tab === 'billing' && (
            <div className="neu-card p-4 sm:p-5 space-y-4">
              <div>
                <h2 className="font-heading font-bold text-base sm:text-lg text-slate-900">
                  Patient Billing &amp; Mobile Money
                </h2>
                <p className="text-xs text-slate-500">
                  Unified hospital + pharmacy invoices in UGX
                </p>
              </div>

              <div className="space-y-3">
                {visibleInvoices.map((inv) => (
                  <div key={inv.id} className="neu-card-sm p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-slate-900">{inv.patientName}</span>
                        <span className="text-xs text-slate-500 block sm:inline sm:ml-2">
                          {inv.id} • {inv.branch} • {inv.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-slate-900">
                          {formatUgx(inv.totalUgx)}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            inv.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {inv.status}
                          {inv.paymentMethod ? ` (${inv.paymentMethod})` : ''}
                        </span>
                        <button
                          onClick={() => setReceiptInvoice(inv)}
                          className="p-2 rounded-lg neu-btn text-slate-600 cursor-pointer"
                          title="Preview Receipt"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="neu-inset p-3 space-y-1 text-xs text-slate-600">
                      {inv.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span>{item.description}</span>
                          <span className="font-semibold text-slate-800 shrink-0">
                            {formatUgx(item.amountUgx)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {inv.status === 'Unpaid' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 w-full sm:w-auto">
                          <CreditCard className="w-3.5 h-3.5" /> Collect:
                        </span>
                        {(['Cash', 'MTN MoMo', 'Airtel Money', 'Insurance'] as const).map((method) => (
                          <button
                            key={method}
                            onClick={() => onPayInvoice(inv.id, method)}
                            className="px-3 py-2 rounded-xl neu-btn text-xs font-semibold text-slate-800 hover:text-emerald-800 cursor-pointer"
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Dispense Medicine Modal */}
      {dispenseMed && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmDispense}
            className="neu-card max-w-md w-full p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-emerald-700">
              <ClipboardList className="w-5 h-5" />
              <h3 className="font-heading font-bold text-lg text-slate-900">Dispense Medication</h3>
            </div>
            <div className="text-sm text-slate-700 neu-inset p-3">
              <div className="font-semibold">{dispenseMed.name}</div>
              <div className="text-xs text-slate-500">
                Available: {dispenseMed.stock} units • {formatUgx(dispenseMed.unitPriceUgx)} / unit
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Patient Name</label>
              <input
                required
                value={dispensePatient}
                onChange={(e) => setDispensePatient(e.target.value)}
                className="w-full px-3.5 py-2.5 neu-inset text-base sm:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Quantity</label>
              <input
                type="number"
                min={1}
                max={dispenseMed.stock}
                value={dispenseQty}
                onChange={(e) => setDispenseQty(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 neu-inset text-base sm:text-sm focus:outline-none"
              />
            </div>

            <div className="flex justify-between items-center text-sm font-bold pt-1">
              <span>Total Charge:</span>
              <span className="text-emerald-700">
                {formatUgx(dispenseMed.unitPriceUgx * dispenseQty)}
              </span>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDispenseMed(null)}
                className="flex-1 py-2.5 rounded-xl neu-btn text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl neu-btn-primary text-sm font-semibold cursor-pointer"
              >
                Confirm &amp; Bill
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Receipt Preview Modal */}
      {receiptInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 relative font-mono text-xs">
            <button
              onClick={() => setReceiptInvoice(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-center border-b border-dashed border-slate-300 pb-3 space-y-1">
              <img src="/images/logo.avif" alt="Nabaw Logo" className="h-8 mx-auto" />
              <div className="font-bold text-sm text-slate-900">NABAW MEDICARE &amp; PHARMACY</div>
              <div className="text-[11px] text-slate-500">{receiptInvoice.branch} Branch • NDA Licensed</div>
              <div className="text-[11px] text-slate-500">Receipt #{receiptInvoice.id}</div>
            </div>
            <div className="space-y-1 text-slate-700">
              <div><strong>Patient:</strong> {receiptInvoice.patientName}</div>
              <div><strong>Status:</strong> {receiptInvoice.status} {receiptInvoice.paymentMethod ? `(${receiptInvoice.paymentMethod})` : ''}</div>
            </div>
            <div className="border-y border-dashed border-slate-300 py-2.5 space-y-1.5">
              {receiptInvoice.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.description}</span>
                  <span>{formatUgx(item.amountUgx)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-sm text-slate-900">
              <span>TOTAL</span>
              <span>{formatUgx(receiptInvoice.totalUgx)}</span>
            </div>
            <button
              onClick={() => setReceiptInvoice(null)}
              className="w-full py-2.5 rounded-xl bg-emerald-700 text-white font-sans font-semibold text-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
