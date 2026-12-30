import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Baby,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  HeartPulse,
  LayoutDashboard,
  Mail,
  MapPin,
  Microscope,
  PackageCheck,
  Phone,
  Search,
  ShieldCheck,
  Stethoscope,
  Scissors,
  X,
} from 'lucide-react';
import { Appointment, Branch, PharmacyItem } from '../types';
import { formatUgx } from '../data/initialData';

interface PublicWebsiteProps {
  onOpenHms: () => void;
  pharmacyItems: PharmacyItem[];
  onBookAppointment: (apt: Omit<Appointment, 'id' | 'status'>) => void;
}

const SERVICES = [
  {
    title: 'Outpatient Department (OPD)',
    desc: 'Prompt general consultations, vitals triage, chronic care, and 24/7 urgent medical attention.',
    icon: Stethoscope,
    tag: '24/7 Care',
  },
  {
    title: 'Major & Minor Surgery',
    desc: 'Equipped surgical theatre for safe minor procedures and specialized general surgical care.',
    icon: Scissors,
    tag: 'Theatre',
  },
  {
    title: 'Obstetrics & Gynecology',
    desc: 'Antenatal clinics, safe maternity deliveries, and specialized women’s wellness.',
    icon: HeartPulse,
    tag: 'Maternity',
  },
  {
    title: 'Pediatrics & Child Health',
    desc: 'Child-friendly consultations, immunizations, nutrition, and acute pediatric care.',
    icon: Baby,
    tag: 'Pediatrics',
  },
  {
    title: 'Laboratory & Diagnostics',
    desc: 'Fast, accurate malaria RDT/BS, CBC hematology, urinalysis, and clinical pathology.',
    icon: Microscope,
    tag: 'Rapid Lab',
  },
  {
    title: 'Ultrasound & Imaging',
    desc: 'High-resolution obstetric, abdominal, and pelvic ultrasound scans with same-day reports.',
    icon: Activity,
    tag: 'Imaging',
  },
];

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  onOpenHms,
  pharmacyItems,
  onBookAppointment,
}) => {
  const [medSearch, setMedSearch] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [form, setForm] = useState({
    patientName: '',
    phone: '',
    branch: 'Mukono' as Branch,
    department: 'Outpatient (OPD)',
    preferredDate: 'Today, Afternoon',
    notes: '',
  });

  const filteredMeds = pharmacyItems.filter(
    (m) =>
      m.name.toLowerCase().includes(medSearch.toLowerCase()) ||
      m.category.toLowerCase().includes(medSearch.toLowerCase())
  );

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.phone.trim()) return;
    onBookAppointment(form);
    setBookingSuccess(true);
    setForm({
      patientName: '',
      phone: '',
      branch: 'Mukono',
      department: 'Outpatient (OPD)',
      preferredDate: 'Today, Afternoon',
      notes: '',
    });
  };

  return (
    <div className="min-h-screen neu-surface text-slate-800">
      {/* Top Info Strip */}
      <div className="bg-emerald-900 text-emerald-50 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              NDA Licensed Importer, Wholesaler &amp; Medicare Centre (Est. 2005)
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-200">
              <MapPin className="w-3.5 h-3.5" /> Mukono &amp; Kayunga, Uganda
            </span>
          </div>
          <div className="flex items-center gap-4 font-medium">
            <a href="tel:+256782732865" className="hover:text-white inline-flex items-center gap-1">
              <Phone className="w-3 h-3" /> Mukono: +256 782 732 865
            </a>
            <a href="tel:+256777913792" className="hidden md:inline-flex hover:text-white items-center gap-1">
              <Phone className="w-3 h-3" /> Kayunga: +256 777 913 792
            </a>
          </div>
        </div>
      </div>

      {/* Neumorphic Sticky Navbar */}
      <header className="sticky top-0 z-40 neu-surface/95 backdrop-blur-md py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto neu-card-sm px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="neu-inset p-1.5 rounded-xl bg-white/60 flex items-center justify-center">
              <img
                src="/images/logo.avif"
                alt="Nabaw Medicare Centre & Pharmacy Logo"
                className="h-9 w-auto object-contain rounded-lg"
              />
            </div>
            <div>
              <div className="font-heading font-bold text-sm sm:text-base text-slate-900 leading-tight">
                Nabaw Medicare &amp; Pharmacy
              </div>
              <div className="text-[10px] sm:text-[11px] font-semibold text-emerald-700 tracking-wide uppercase">
                Hospital • Medical Centre • NDA Pharmacy
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#services" className="hover:text-emerald-700 transition-colors">
              Hospital Services
            </a>
            <a href="#diagnostics" className="hover:text-emerald-700 transition-colors">
              Lab &amp; Ultrasound
            </a>
            <a href="#pharmacy" className="hover:text-emerald-700 transition-colors">
              Pharmacy &amp; Wholesale
            </a>
            <a href="#branches" className="hover:text-emerald-700 transition-colors">
              Branches
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setBookingSuccess(false);
                setBookingOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-emerald-800 neu-btn cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-emerald-700" />
              Book Visit
            </button>
            <button
              onClick={onOpenHms}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold neu-btn-primary cursor-pointer"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Hospital System Demo</span>
            </button>
          </div>
        </div>
      </header>

      {/* Neumorphic Hero Section */}
      <section className="pt-10 pb-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full neu-card-sm text-emerald-800 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              Modern Hospital, Specialist Surgery &amp; Pharmacy
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
              Trusted Hospital Care &amp;{' '}
              <span className="text-emerald-700">Licensed Pharmacy</span> Together.
            </h1>

            <p className="text-base text-slate-600 leading-relaxed">
              Serving Mukono and Kayunga since 2005 — Nabaw Medicare Centre &amp; Pharmacy Ltd brings
              together 24/7 outpatient care, maternity, general surgery, rapid diagnostics, and
              NDA-licensed wholesale &amp; retail pharmaceuticals.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                onClick={() => {
                  setBookingSuccess(false);
                  setBookingOpen(true);
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm neu-btn-primary cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                Book Doctor / Scan
              </button>
              <button
                onClick={onOpenHms}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm text-slate-800 neu-btn cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4 text-emerald-700" />
                Open Hospital HMS Demo
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4">
              {[
                { val: '20+ Yrs', label: 'Trusted Since 2005' },
                { val: '2 Branches', label: 'Mukono & Kayunga' },
                { val: 'NDA & MoH', label: 'Licensed & Approved' },
              ].map((stat) => (
                <div key={stat.val} className="neu-card-sm p-3.5 text-center">
                  <div className="font-heading text-lg sm:text-xl font-bold text-emerald-800">
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Hero Image Frame (Neumorphic) */}
          <div className="lg:col-span-6">
            <div className="neu-card p-4 sm:p-5 space-y-4">
              <div className="neu-inset p-2 rounded-2xl overflow-hidden">
                <img
                  src="/images/hospital-hero.jpg"
                  alt="Nabaw Medicare Centre Reception & Care"
                  className="w-full h-72 sm:h-80 object-cover rounded-xl"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 px-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Integrated Patient Flow
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    OPD Triage → Lab &amp; Ultrasound → Direct Pharmacy Pickup
                  </div>
                </div>
                <button
                  onClick={onOpenHms}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-emerald-800 neu-btn cursor-pointer"
                >
                  Preview Staff HMS →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clinical & Hospital Services (Neumorphic Grid) */}
      <section id="services" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Nabaw Medicare Centre
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
              Complete Clinical &amp; Hospital Services
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Expanded in Mukono Municipality to deliver specialized general surgery, maternity,
              pediatrics, and diagnostics under one roof.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((svc) => (
              <div key={svc.title} className="neu-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-emerald-700">
                    <svc.icon className="w-6 h-6" />
                  </div>
                  <span className="neu-card-sm px-3 py-1 text-[11px] font-bold text-emerald-800">
                    {svc.tag}
                  </span>
                </div>
                <h3 className="font-heading text-lg font-bold text-slate-900">{svc.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{svc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Diagnostics & Lab Visual Feature */}
      <section id="diagnostics" className="py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto neu-card p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="neu-inset p-2 rounded-2xl overflow-hidden">
              <img
                src="/images/diagnostics-lab.jpg"
                alt="Nabaw Laboratory & Ultrasound Diagnostics"
                className="w-full h-64 sm:h-72 object-cover rounded-xl"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              In-House Diagnostics
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
              Same-Day Laboratory Testing &amp; Digital Ultrasound
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              No need to travel elsewhere for scans or blood work. Our laboratory and ultrasound suite
              delivers rapid malaria RDT/BS, Complete Blood Counts, urinalysis, and obstetric/abdominal
              scans linked directly to your consulting doctor.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {[
                'Obstetric & Abdominal Ultrasound',
                'Malaria RDT, Blood Smear & CBC',
                'Antenatal & Maternity Screening',
                'Nutrition & Chronic Care Counseling',
              ].map((item) => (
                <div key={item} className="neu-card-sm px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pharmacy & Wholesale Section with Live Stock Search */}
      <section id="pharmacy" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="neu-card p-3">
              <div className="neu-inset p-1.5 rounded-2xl overflow-hidden">
                <img
                  src="/images/pharmacy-care.jpg"
                  alt="Nabaw NDA-Licensed Pharmacy"
                  className="w-full h-56 object-cover rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-3 px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                NDA-Licensed Importer &amp; Wholesaler
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">
                Retail Pharmacy &amp; Wholesale Distribution
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Official distributor for <strong>Esapharma Milan</strong> (Movate®, Lemonvate®,
                Orangevate®) and Ministry of Health authorized first-line buyer of subsidized
                anti-malarials.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 neu-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900">
                  Live Pharmacy Stock Lookup
                </h3>
                <p className="text-xs text-slate-500">
                  Synced directly with the Nabaw Hospital &amp; Pharmacy System
                </p>
              </div>
              <span className="neu-card-sm px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <PackageCheck className="w-3.5 h-3.5" /> Live Stock
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Search medicines (e.g. Movate, Artemether, Amoxicillin)..."
                className="w-full pl-11 pr-4 py-3 neu-inset text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {filteredMeds.slice(0, 5).map((med) => (
                <div
                  key={med.id}
                  className="neu-card-sm p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{med.name}</div>
                    <div className="text-xs text-slate-500">
                      {med.category} • {med.supplier}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-slate-900">
                      {formatUgx(med.unitPriceUgx)}
                    </div>
                    <div
                      className={`text-[11px] font-semibold ${
                        med.stock > med.reorderLevel ? 'text-emerald-700' : 'text-amber-600'
                      }`}
                    >
                      {med.stock > 0 ? `${med.stock} units available` : 'Out of stock'}
                    </div>
                  </div>
                </div>
              ))}
              {filteredMeds.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-500 neu-inset">
                  No matching medicine found in demo inventory.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Branches & Contact */}
      <section id="branches" className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading text-3xl font-bold text-slate-900">
              Our Branches &amp; Contacts
            </h2>
            <p className="text-slate-600 mt-2 text-sm">
              Founded in 2005 by Dr. Nagimesi Annan &amp; Namata Rukia Badiru
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="neu-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl neu-inset text-emerald-700 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-900">
                    Mukono Branch (Medicare Centre &amp; Pharmacy)
                  </h3>
                  <span className="text-xs text-emerald-700 font-semibold">
                    OPD • Surgery • Lab • Ultrasound • Pharmacy
                  </span>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  500M along Mukono–Kayunga Road (Opposite Rubis / Delta Petrol Station), Mukono
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  +256 782 732 865 / +256 704 114 174
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                  Open Daily • 24/7 Clinical &amp; Pharmacy Care
                </p>
              </div>
            </div>

            <div className="neu-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl neu-inset text-teal-700 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-slate-900">
                    Kayunga Main Branch (Pharmacy &amp; Clinic)
                  </h3>
                  <span className="text-xs text-teal-700 font-semibold">
                    Wholesale • Retail • Outpatient Clinic
                  </span>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                  Plot 120, Kayunga–Busaana Road, Kayunga Town Council
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-teal-600 shrink-0" />
                  +256 777 913 792 / +256 708 544 037
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-teal-600 shrink-0" />
                  nabawpharmaltd@gmail.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 border-t border-slate-300/60">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img src="/images/logo.avif" alt="Nabaw Logo" className="h-6 w-auto rounded" />
            <span>
              © {new Date().getFullYear()} Nabaw Medicare Centre &amp; Pharmacy Ltd — Neumorphic UI Demo
            </span>
          </div>
          <button
            onClick={onOpenHms}
            className="text-emerald-700 hover:text-emerald-800 font-semibold cursor-pointer"
          >
            Launch Hospital &amp; Pharmacy Management System →
          </button>
        </div>
      </footer>

      {/* Neumorphic Booking Modal */}
      {bookingOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="neu-card max-w-md w-full p-6 relative">
            <button
              onClick={() => setBookingOpen(false)}
              className="absolute right-4 top-4 w-8 h-8 rounded-full neu-btn flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {bookingSuccess ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full neu-inset text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-heading text-xl font-bold text-slate-900">
                  Appointment Sent to Reception!
                </h3>
                <p className="text-sm text-slate-600">
                  Your booking is now live inside the <strong>HMS Appointments</strong> tab so Nabaw
                  staff can test the check-in flow.
                </p>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setBookingOpen(false)}
                    className="flex-1 py-2.5 rounded-xl neu-btn text-sm font-semibold text-slate-700 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setBookingOpen(false);
                      onOpenHms();
                    }}
                    className="flex-1 py-2.5 rounded-xl neu-btn-primary text-sm font-semibold cursor-pointer"
                  >
                    View in HMS
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <h3 className="font-heading text-xl font-bold text-slate-900">Book an Appointment</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sends directly to the live Nabaw HMS Reception queue
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    required
                    type="text"
                    value={form.patientName}
                    onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                    placeholder="e.g. Namazzi Grace"
                    className="w-full px-3.5 py-2.5 neu-inset text-sm focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                    <input
                      required
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+256 7XX XXX XXX"
                      className="w-full px-3.5 py-2.5 neu-inset text-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
                    <select
                      value={form.branch}
                      onChange={(e) => setForm({ ...form, branch: e.target.value as Branch })}
                      className="w-full px-3 py-2.5 neu-inset text-sm focus:outline-none"
                    >
                      <option value="Mukono">Mukono Branch</option>
                      <option value="Kayunga">Kayunga Branch</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                    <select
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full px-3 py-2.5 neu-inset text-sm focus:outline-none"
                    >
                      <option>Outpatient (OPD)</option>
                      <option>General Surgery</option>
                      <option>Obstetrics &amp; Gynecology</option>
                      <option>Pediatrics</option>
                      <option>Ultrasound &amp; Diagnostics</option>
                      <option>Laboratory</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Time</label>
                    <input
                      type="text"
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 neu-inset text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Reason / Symptoms</label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Optional notes..."
                    className="w-full px-3.5 py-2.5 neu-inset text-sm focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl neu-btn-primary font-semibold text-sm cursor-pointer"
                >
                  Confirm Booking
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
