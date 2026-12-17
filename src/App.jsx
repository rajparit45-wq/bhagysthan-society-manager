import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard, Building2, Receipt, Wallet, AlertTriangle,
  FileText, CheckCircle2, Settings, LogOut, ShieldCheck, Lock,
  Eye, Plus, Trash2, Printer, Mail, MessageCircle, Search, Download
} from 'lucide-react';

// ============================================================================
// 1. COMMITTEE ACCOUNTS (ROLE-BASED ACCESS CONTROL)
//    Treasurer = Full Financial Access (Add, Edit, Delete, Settings)
//    Chairman & Secretary = Read-Only Financial Access + Basic Ops (View, Filter, Print, Remind)
// ============================================================================
const DEFAULT_ACCOUNTS = [
  {
    id: 'TREASURER-01',
    username: 'treasurer@bhagysthan.chs',
    password: 'TRS@2026',
    role: 'Treasurer',
    name: 'Hon. Treasurer',
    canEditFinances: true,
    badgeColor: 'bg-emerald-700 text-white'
  },
  {
    id: 'CHAIRMAN-01',
    username: 'chairman@bhagysthan.chs',
    password: 'CHM@2026',
    role: 'Chairman',
    name: 'Hon. Chairman',
    canEditFinances: false,
    badgeColor: 'bg-blue-700 text-white'
  },
  {
    id: 'SECRETARY-01',
    username: 'secretary@bhagysthan.chs',
    password: 'SEC@2026',
    role: 'Secretary',
    name: 'Hon. Secretary',
    canEditFinances: false,
    badgeColor: 'bg-indigo-700 text-white'
  }
];

const DEFAULT_SETTINGS = {
  societyName: 'Bhagysthan Co-operative Housing Society Ltd.',
  regNo: 'Pune Rural/HSG/TC/0754/Year 2026',
  address: 'Survey No. 59/1+2/1 (New), Survey No. 48/1 & 48/2 (Old), Talegaon Dabhade, Taluka Maval, Pune - 410507',
  fy: 'FY 2026-27',
  monthsElapsed: 9,
  interestRate: 0.18,
  openingBalance: 850000,
  bankName: 'PDCC Bank, Talegaon Dabhade Branch',
  bankAccount: 'A/C 016000200001255 | IFSC: HDFC0CPDCCB',
  upiId: 'bhagysthanchs@pdcc',
  rates: {
    maintPerSqFt: 2.5,
    sinkingPerSqFt: 0.5,
    coveredParking: 500,
    openParking: 250,
    fixedFestival: 150,
    unitTypeRepairWater: {
      '1RK': 300,
      '1BHK': 450,
      '2BHK': 650,
      '3BHK': 850,
      'Shop': 800,
      'Plot': 350
    }
  }
};

// Generate 276 units across Wings B, C, D (Floor 0 Ground + Floors 1-7)
function generateInitialData() {
  const firstNames = ['Rajendra', 'Amit', 'Snehal', 'Prashant', 'Pooja', 'Vikram', 'Neha', 'Sandeep', 'Priya', 'Rohan', 'Kavita', 'Nikhil', 'Anjali', 'Suresh', 'Meera', 'Deepak', 'Swati', 'Manish', 'Sachin', 'Rahul'];
  const lastNames = ['Parit', 'Kulkarni', 'Deshmukh', 'Joshi', 'Patil', 'Shinde', 'More', 'Jadhav', 'Pawar', 'Chavan', 'Sawant', 'Gokhale', 'Apte', 'Bhosale', 'Kadam', 'Mehta'];
  const wings = ['B', 'C', 'D'];
  const units = [];
  const receipts = [];
  let sr = 1;
  let rcptId = 1;

  const calcM = (utype, area, cp, op) =>
    Math.round(area * 3 + cp * 500 + op * 250 + 150 + (DEFAULT_SETTINGS.rates.unitTypeRepairWater[utype] || 450));

  const defaulterSet = new Set(['B-104', 'B-209', 'B-412', 'B-603', 'B-SH02', 'C-002', 'C-203', 'C-311', 'C-508', 'C-704', 'D-004', 'D-110', 'D-302', 'D-501', 'D-711']);
  const pendingSet = new Set(['B-001', 'B-305', 'B-505', 'C-107', 'C-402', 'D-206', 'D-405']);

  wings.forEach((wing, wIdx) => {
    const groundDefs = [
      [`${wing}-001`, '1RK', 380, 0, 1],
      [`${wing}-002`, '1RK', 380, 0, 1],
      [`${wing}-003`, '1RK', 400, 1, 0],
      [`${wing}-004`, '1RK', 400, 0, 1],
      [`${wing}-SH01`, 'Shop', 450, 0, 1],
      [`${wing}-SH02`, 'Shop', 550, 1, 0],
      [`${wing}-P01`, 'Plot', 1500, 0, 0],
      [`${wing}-P02`, 'Plot', 1800, 0, 0],
    ];
    groundDefs.forEach(([unitNo, unitType, area, coveredPark, openPark]) => {
      const fn = firstNames[(sr * 7 + wIdx) % firstNames.length];
      const ln = lastNames[(sr * 5 + wIdx) % lastNames.length];
      const member = unitType === 'Shop' ? `${ln} Enterprises (${fn})` : `${fn} ${ln}`;
      const phone = `98${String(21000000 + sr * 12347).slice(0, 8)}`;
      const openingArrears = sr % 7 === 0 ? 2500 : 0;
      units.push({
        unitNo, wing, floor: '0 (Ground)', member, unitType, area, coveredPark, openPark,
        occupancy: sr % 3 === 0 ? 'Tenant' : 'Owner', phone, email: 'rajendraparit31@gmail.com',
        billingFreq: unitType === 'Plot' ? 'Yearly' : 'Monthly', openingArrears
      });
      const mChg = calcM(unitType, area, coveredPark, openPark);
      const paidMonths = defaulterSet.has(unitNo) ? 4 : pendingSet.has(unitNo) ? 8 : 9;
      receipts.push({
        id: `GV/26-27/${String(rcptId++).padStart(3, '0')}`,
        date: '2026-11-10',
        unitNo, wing, floor: '0 (Ground)', member,
        amount: (paidMonths === 9 ? openingArrears : 0) + mChg * paidMonths,
        mode: sr % 2 === 0 ? 'UPI' : 'NEFT / IMPS',
        ref: `UTR26${100000 + rcptId}`,
        period: paidMonths === 9 ? 'Apr-Dec 2026' : `Apr-${paidMonths}m 2026`,
        remarks: paidMonths === 9 ? 'Cleared' : 'Partial'
      });
      sr++;
    });

    for (let floor = 1; floor <= 7; floor++) {
      for (let u = 1; u <= 12; u++) {
        const unitNo = `${wing}-${floor}${String(u).padStart(2, '0')}`;
        const isB305 = unitNo === 'B-305';
        const fn = firstNames[(sr * 7 + floor) % firstNames.length];
        const ln = lastNames[(sr * 3 + u + wIdx) % lastNames.length];
        const unitType = isB305 ? '2BHK' : (u === 1 || u === 12) ? '3BHK' : [2, 3, 5, 6, 8, 9, 11].includes(u) ? '2BHK' : [4, 7].includes(u) ? '1BHK' : '1RK';
        const area = unitType === '3BHK' ? 1250 : unitType === '2BHK' ? 950 : unitType === '1BHK' ? 650 : 420;
        const coveredPark = unitType === '3BHK' || unitType === '2BHK' ? 1 : 0;
        const openPark = unitType === '3BHK' || unitType === '1BHK' || unitType === '1RK' ? 1 : 0;
        const member = isB305 ? 'Rajendra Parit' : `${fn} ${ln}`;
        const phone = isB305 ? '9822000305' : `98${String(22000000 + sr * 13579).slice(0, 8)}`;
        const openingArrears = isB305 ? 0 : (sr % 9 === 0 ? 3500 : 0);

        units.push({
          unitNo, wing, floor: String(floor), member, unitType, area, coveredPark, openPark,
          occupancy: isB305 ? 'Owner' : (sr % 4 === 0 ? 'Tenant' : 'Owner'),
          phone, email: 'rajendraparit31@gmail.com',
          billingFreq: u === 12 ? 'Yearly' : 'Monthly', openingArrears
        });

        const mChg = calcM(unitType, area, coveredPark, openPark);
        if (isB305) {
          receipts.push({
            id: `GV/26-27/${String(rcptId++).padStart(3, '0')}`,
            date: '2026-06-10', unitNo, wing, floor: '3', member,
            amount: mChg * 6, mode: 'UPI', ref: 'UPI6098123305', period: 'Apr-Sep 2026', remarks: 'Half-yearly'
          });
          receipts.push({
            id: `GV/26-27/${String(rcptId++).padStart(3, '0')}`,
            date: '2026-11-05', unitNo, wing, floor: '3', member,
            amount: mChg * 2, mode: 'NEFT / IMPS', ref: 'IMPS261105305', period: 'Oct-Nov 2026', remarks: 'Dec 2026 pending'
          });
        } else {
          const paidMonths = defaulterSet.has(unitNo) ? 4 : pendingSet.has(unitNo) ? 8 : 9;
          receipts.push({
            id: `GV/26-27/${String(rcptId++).padStart(3, '0')}`,
            date: '2026-11-15', unitNo, wing, floor: String(floor), member,
            amount: (paidMonths === 9 ? openingArrears : 0) + mChg * paidMonths,
            mode: sr % 3 === 0 ? 'Cheque' : 'UPI',
            ref: `REF26${100000 + rcptId}`,
            period: paidMonths === 9 ? 'Apr-Dec 2026' : `Apr-${paidMonths}m 2026`,
            remarks: paidMonths === 9 ? 'Cleared' : 'Pending dues'
          });
        }
        sr++;
      }
    }
  });

  const expenses = [
    { id: 'EXP-001', date: '2026-11-05', head: 'Security', vendor: 'Shield Security Services (B/C/D)', amount: 165000, mode: 'NEFT / IMPS', ref: 'NEFT110501', remarks: 'Nov 2026 Security' },
    { id: 'EXP-002', date: '2026-11-06', head: 'Housekeeping', vendor: 'CleanPro Facility Mgmt', amount: 115000, mode: 'NEFT / IMPS', ref: 'NEFT110602', remarks: 'Nov 2026 Housekeeping' },
    { id: 'EXP-003', date: '2026-11-08', head: 'Electricity (Common)', vendor: 'MSEDCL Common Meters', amount: 108000, mode: 'Bank Transfer', ref: 'MSEDCL1108', remarks: 'Common area bill' },
    { id: 'EXP-004', date: '2026-11-12', head: 'Water Supply', vendor: 'Municipal Corp / Tankers', amount: 54000, mode: 'UPI', ref: 'UPI111204', remarks: 'Water tankers' },
    { id: 'EXP-005', date: '2026-10-15', head: 'Lift AMC', vendor: 'Kone Elevators (6 Lifts)', amount: 84000, mode: 'Cheque', ref: 'CHQ445109', remarks: 'Quarterly Lift AMC' },
    { id: 'EXP-006', date: '2026-11-18', head: 'Repairs & Maintenance', vendor: 'Apex Civil & Plumbing', amount: 42000, mode: 'NEFT / IMPS', ref: 'UTR111806', remarks: 'Pump & pipeline repair' },
    { id: 'EXP-007', date: '2026-10-20', head: 'Festival / Events', vendor: 'Society Cultural Committee', amount: 60000, mode: 'UPI', ref: 'UPI102007', remarks: 'Festival celebration' },
    { id: 'EXP-008', date: '2026-11-22', head: 'Garden', vendor: 'GreenLeaf Landscapers', amount: 24000, mode: 'UPI', ref: 'UPI112208', remarks: 'Monthly garden care' },
  ];

  return { units, receipts, expenses };
}

const fmtINR = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

export default function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('bchs_user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [loginId, setLoginId] = useState('treasurer@bhagysthan.chs');
  const [loginPass, setLoginPass] = useState('TRS@2026');
  const [loginError, setLoginError] = useState('');

  // App data persisted in localStorage
  const initial = useMemo(() => generateInitialData(), []);
  const [settings, setSettings] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bchs_settings')) || DEFAULT_SETTINGS; } catch { return DEFAULT_SETTINGS; }
  });
  const [units] = useState(initial.units);
  const [receipts, setReceipts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bchs_receipts')) || initial.receipts; } catch { return initial.receipts; }
  });
  const [expenses, setExpenses] = useState(() => {
    try { return JSON.parse(localStorage.getItem('bchs_expenses')) || initial.expenses; } catch { return initial.expenses; }
  });

  useEffect(() => { localStorage.setItem('bchs_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('bchs_receipts', JSON.stringify(receipts)); }, [receipts]);
  useEffect(() => { localStorage.setItem('bchs_expenses', JSON.stringify(expenses)); }, [expenses]);

  const [activeTab, setActiveTab] = useState('dashboard');

  // Filters
  const [fWing, setFWing] = useState('All');
  const [fFloor, setFFloor] = useState('All');
  const [fType, setFType] = useState('All');
  const [searchQ, setSearchQ] = useState('');

  // Demand & Receipt selectors
  const [selWing, setSelWing] = useState('B');
  const [selFloor, setSelFloor] = useState('3');
  const [selUnitNo, setSelUnitNo] = useState('B-305');
  const [demandType, setDemandType] = useState('Monthly');
  const [billingPeriod, setBillingPeriod] = useState('December 2026');

  // New Entry Forms (Treasurer Only)
  const [newRcpt, setNewRcpt] = useState({ date: '2026-12-17', unitNo: 'B-305', amount: '', mode: 'UPI', ref: '', period: 'Dec 2026', remarks: '' });
  const [newExp, setNewExp] = useState({ date: '2026-12-17', head: 'Repairs & Maintenance', vendor: '', amount: '', mode: 'UPI', ref: '', remarks: '' });

  const isTreasurer = currentUser?.canEditFinances === true;

  const handleLogin = (e) => {
    e.preventDefault();
    const match = DEFAULT_ACCOUNTS.find(
      a => (a.username.toLowerCase() === loginId.trim().toLowerCase() || a.id.toLowerCase() === loginId.trim().toLowerCase()) && a.password === loginPass
    );
    if (!match) {
      setLoginError('Invalid Committee ID / Email or Password.');
      return;
    }
    setLoginError('');
    setCurrentUser(match);
    localStorage.setItem('bchs_user', JSON.stringify(match));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('bchs_user');
  };

  // Enriched units with live calculations
  const enrichedUnits = useMemo(() => {
    const paidMap = {};
    receipts.forEach(r => {
      paidMap[r.unitNo] = (paidMap[r.unitNo] || 0) + Number(r.amount || 0);
    });
    return units.map(u => {
      const r = settings.rates;
      const monthlyCharge = Math.round(
        u.area * (r.maintPerSqFt + r.sinkingPerSqFt) +
        u.coveredPark * r.coveredParking +
        u.openPark * r.openParking +
        r.fixedFestival +
        (r.unitTypeRepairWater[u.unitType] || 450)
      );
      const billedYTD = u.openingArrears + monthlyCharge * settings.monthsElapsed;
      const paidYTD = paidMap[u.unitNo] || 0;
      const pending = billedYTD - paidYTD;
      const monthsPending = pending > 0 ? Math.ceil(pending / monthlyCharge) : 0;
      const interest = pending > 0 ? Math.round(pending * (settings.interestRate / 12) * monthsPending) : 0;
      const totalPayable = Math.max(0, pending) + interest;
      const status = pending <= 0 ? 'Paid' : monthsPending >= 3 ? 'Defaulter' : 'Pending';
      return { ...u, monthlyCharge, billedYTD, paidYTD, pending, monthsPending, interest, totalPayable, status };
    });
  }, [units, receipts, settings]);

  // Dashboard KPIs
  const kpis = useMemo(() => {
    const totalBilled = enrichedUnits.reduce((s, u) => s + u.billedYTD, 0);
    const totalCollected = enrichedUnits.reduce((s, u) => s + u.paidYTD, 0);
    const totalPending = enrichedUnits.reduce((s, u) => s + Math.max(0, u.pending), 0);
    const totalInterest = enrichedUnits.reduce((s, u) => s + u.interest, 0);
    const pendingCount = enrichedUnits.filter(u => u.pending > 0).length;
    const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const closingBalance = settings.openingBalance + totalCollected - totalExpenses;
    const collectionPct = totalBilled > 0 ? (totalCollected / totalBilled) * 100 : 0;
    return { totalBilled, totalCollected, totalPending, totalInterest, pendingCount, totalExpenses, closingBalance, collectionPct };
  }, [enrichedUnits, expenses, settings]);

  // Filtered flats (changing Wing resets Floor & Type)
  const handleWingFilterChange = (val) => {
    setFWing(val);
    setFFloor('All');
    setFType('All');
  };

  const filteredUnits = useMemo(() => {
    return enrichedUnits.filter(u => {
      if (fWing !== 'All' && u.wing !== fWing) return false;
      if (fFloor !== 'All' && u.floor !== fFloor) return false;
      if (fType !== 'All' && u.unitType !== fType) return false;
      if (searchQ && !(`${u.unitNo} ${u.member}`.toLowerCase().includes(searchQ.toLowerCase()))) return false;
      return true;
    });
  }, [enrichedUnits, fWing, fFloor, fType, searchQ]);

  const defaulters = useMemo(() => {
    return enrichedUnits.filter(u => u.pending > 0).sort((a, b) => b.pending - a.pending);
  }, [enrichedUnits]);

  // Cascading selector for Demand Letter & Payment Receipt
  const selectorUnits = useMemo(() => {
    return enrichedUnits.filter(u => (selWing === 'All' || u.wing === selWing) && (selFloor === 'All' || u.floor === selFloor));
  }, [enrichedUnits, selWing, selFloor]);

  const handleSelWingChange = (w) => {
    setSelWing(w);
    setSelFloor('All');
    const first = enrichedUnits.find(u => w === 'All' || u.wing === w);
    if (first) setSelUnitNo(first.unitNo);
  };

  const handleSelFloorChange = (f) => {
    setSelFloor(f);
    const first = enrichedUnits.find(u => (selWing === 'All' || u.wing === selWing) && (f === 'All' || u.floor === f));
    if (first) setSelUnitNo(first.unitNo);
  };

  const activeUnit = enrichedUnits.find(u => u.unitNo === selUnitNo) || enrichedUnits[0];
  const latestReceiptForUnit = useMemo(() => {
    const list = receipts.filter(r => r.unitNo === activeUnit.unitNo);
    return list.length > 0 ? list[list.length - 1] : null;
  }, [receipts, activeUnit]);

  // Actions: WhatsApp & Email
  const sendWhatsApp = (u, type) => {
    const msg = type === 'demand'
      ? `Dear ${u.member}, Maintenance Demand (${u.billingFreq}) for Flat ${u.unitNo} (${settings.societyName}): Total Payable ${fmtINR(u.totalPayable)}. UPI: ${settings.upiId}`
      : `Dear ${u.member}, Thank you! Payment Receipt for Flat ${u.unitNo}: Total Paid YTD ${fmtINR(u.paidYTD)}, Balance Due ${fmtINR(Math.max(0, u.pending))}.`;
    window.open(`https://wa.me/91${u.phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const sendEmail = (u, type) => {
    const subj = type === 'demand' ? `Maintenance Demand - Flat ${u.unitNo}` : `Payment Receipt - Flat ${u.unitNo}`;
    const body = type === 'demand'
      ? `Dear ${u.member},\n\nTotal Payable for Flat ${u.unitNo}: ${fmtINR(u.totalPayable)}\nBank: ${settings.bankName} (${settings.bankAccount})\nUPI: ${settings.upiId}\n\nRegards,\n${settings.societyName}`
      : `Dear ${u.member},\n\nThank you for your payment for Flat ${u.unitNo}.\nTotal Paid YTD: ${fmtINR(u.paidYTD)}\nRemaining Balance: ${fmtINR(Math.max(0, u.pending))}\n\nRegards,\n${settings.societyName}`;
    window.location.href = `mailto:${u.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
  };

  // Treasurer-only mutations
  const addReceipt = (e) => {
    e.preventDefault();
    if (!isTreasurer) return;
    const u = enrichedUnits.find(x => x.unitNo === newRcpt.unitNo);
    if (!u || !Number(newRcpt.amount)) return;
    const nextNum = receipts.length + 1;
    const entry = {
      id: `GV/26-27/${String(nextNum).padStart(3, '0')}`,
      date: newRcpt.date,
      unitNo: u.unitNo, wing: u.wing, floor: u.floor, member: u.member,
      amount: Number(newRcpt.amount),
      mode: newRcpt.mode,
      ref: newRcpt.ref || `UPI${Date.now().toString().slice(-6)}`,
      period: newRcpt.period,
      remarks: newRcpt.remarks || 'Recorded by Treasurer'
    };
    setReceipts(prev => [...prev, entry]);
    setNewRcpt({ ...newRcpt, amount: '', ref: '', remarks: '' });
  };

  const deleteReceipt = (id) => {
    if (!isTreasurer) return;
    if (window.confirm(`Delete receipt ${id}?`)) setReceipts(prev => prev.filter(r => r.id !== id));
  };

  const addExpense = (e) => {
    e.preventDefault();
    if (!isTreasurer) return;
    if (!newExp.vendor || !Number(newExp.amount)) return;
    const entry = {
      id: `EXP-${String(expenses.length + 1).padStart(3, '0')}`,
      date: newExp.date,
      head: newExp.head,
      vendor: newExp.vendor,
      amount: Number(newExp.amount),
      mode: newExp.mode,
      ref: newExp.ref || `EXP${Date.now().toString().slice(-5)}`,
      remarks: newExp.remarks || 'Recorded by Treasurer'
    };
    setExpenses(prev => [...prev, entry]);
    setNewExp({ ...newExp, vendor: '', amount: '', ref: '', remarks: '' });
  };

  const deleteExpense = (id) => {
    if (!isTreasurer) return;
    if (window.confirm(`Delete expense ${id}?`)) setExpenses(prev => prev.filter(e => e.id !== id));
  };

  // ============================================================================
  // LOGIN SCREEN
  // ============================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
          <div className="bg-emerald-800 p-6 text-white text-center">
            <Building2 className="w-12 h-12 mx-auto mb-2 text-emerald-200" />
            <h1 className="text-xl font-bold">{settings.societyName}</h1>
            <p className="text-xs text-emerald-200 mt-1">Committee Management Portal (Wings B, C & D)</p>
          </div>
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Committee ID / Email</label>
              <input
                type="text"
                value={loginId}
                onChange={e => setLoginId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
                placeholder="treasurer@bhagysthan.chs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Password</label>
              <input
                type="password"
                value={loginPass}
                onChange={e => setLoginPass(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 outline-none"
                required
              />
            </div>
            {loginError && <p className="text-xs text-red-600 font-medium">{loginError}</p>}
            <button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2.5 rounded-lg transition">
              Sign In to Portal
            </button>

            <div className="border-t pt-4 mt-4">
              <p className="text-xs font-semibold text-slate-500 mb-2">Quick-Fill Demo Role Credentials:</p>
              <div className="grid grid-cols-3 gap-2">
                {DEFAULT_ACCOUNTS.map(acc => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => { setLoginId(acc.username); setLoginPass(acc.password); setLoginError(''); }}
                    className="text-xs border border-slate-200 hover:border-emerald-500 rounded-lg p-2 text-center bg-slate-50"
                  >
                    <div className="font-bold text-slate-800">{acc.role}</div>
                    <div className="text-[10px] text-slate-500">{acc.canEditFinances ? 'Full Access' : 'Read-Only'}</div>
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN APPLICATION LAYOUT
  // ============================================================================
  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'flats', label: 'Flats Master (276)', icon: Building2 },
    { id: 'receipts', label: 'Receipts (Credit)', icon: Receipt },
    { id: 'expenses', label: 'Expenses (Debit)', icon: Wallet },
    { id: 'defaulters', label: 'Defaulters', icon: AlertTriangle },
    { id: 'demand', label: 'Demand Letter', icon: FileText },
    { id: 'payreceipt', label: 'Payment Receipt', icon: CheckCircle2 },
    { id: 'settings', label: 'Setup & Roles', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Header */}
      <header className="no-print bg-emerald-900 text-white px-4 py-3 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Building2 className="w-7 h-7 text-emerald-300" />
          <div>
            <h1 className="font-bold text-base leading-tight">{settings.societyName}</h1>
            <p className="text-xs text-emerald-200">{settings.fy} • Wings B, C & D (276 Units)</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${currentUser.badgeColor}`}>
            {isTreasurer ? <ShieldCheck className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {currentUser.role} ({currentUser.id}) — {isTreasurer ? 'Full Financial Access' : 'Read-Only + Basic Ops'}
          </div>
          <button onClick={handleLogout} className="bg-emerald-800 hover:bg-emerald-700 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </header>

      {/* Navigation Bar */}
      <nav className="no-print bg-white border-b border-slate-200 px-4 flex overflow-x-auto gap-1">
        {navTabs.map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition ${
                active ? 'border-emerald-700 text-emerald-800 bg-emerald-50/50' : 'border-transparent text-slate-600 hover:text-emerald-700'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </nav>

      {/* Read-Only Banner for Chairman & Secretary */}
      {!isTreasurer && (
        <div className="no-print bg-blue-50 border-b border-blue-200 px-4 py-2 text-xs text-blue-800 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>
            <strong>{currentUser.role} View:</strong> Financial ledgers and charge rates are <strong>Read-Only</strong>. You can view dashboards, filter flats, print/download PDFs, and send WhatsApp/Email reminders. Only the <strong>Treasurer</strong> can add, edit, or delete financial entries.
          </span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 max-w-7xl w-full mx-auto">
        {/* ================= DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 font-medium">Total Billed (YTD)</div>
                <div className="text-xl font-bold text-slate-800 mt-1">{fmtINR(kpis.totalBilled)}</div>
                <div className="text-xs text-emerald-700 mt-1">276 Units (Wings B, C, D)</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 font-medium">Total Collected (YTD)</div>
                <div className="text-xl font-bold text-emerald-700 mt-1">{fmtINR(kpis.totalCollected)}</div>
                <div className="text-xs text-emerald-600 mt-1">Collection: {kpis.collectionPct.toFixed(1)}%</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 font-medium">Pending Dues</div>
                <div className="text-xl font-bold text-red-600 mt-1">{fmtINR(kpis.totalPending)}</div>
                <div className="text-xs text-red-500 mt-1">{kpis.pendingCount} Pending/Defaulter Units</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 font-medium">Closing Bank + Cash</div>
                <div className="text-xl font-bold text-blue-700 mt-1">{fmtINR(kpis.closingBalance)}</div>
                <div className="text-xs text-slate-500 mt-1">Expenses: {fmtINR(kpis.totalExpenses)}</div>
              </div>
            </div>

            {/* Wing-Wise Summary */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-emerald-800 text-white px-4 py-2.5 font-semibold text-sm">Wing-Wise Financial Summary (B, C & D)</div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="p-3 text-left">Wing</th>
                      <th className="p-3 text-center">Units</th>
                      <th className="p-3 text-right">Billed YTD</th>
                      <th className="p-3 text-right">Collected</th>
                      <th className="p-3 text-right">Pending Dues</th>
                      <th className="p-3 text-center">Quick Jump</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {['B', 'C', 'D'].map(w => {
                      const wu = enrichedUnits.filter(u => u.wing === w);
                      const billed = wu.reduce((s, u) => s + u.billedYTD, 0);
                      const paid = wu.reduce((s, u) => s + u.paidYTD, 0);
                      const pend = wu.reduce((s, u) => s + Math.max(0, u.pending), 0);
                      return (
                        <tr key={w} className="hover:bg-slate-50">
                          <td className="p-3 font-bold">Wing {w}</td>
                          <td className="p-3 text-center">{wu.length}</td>
                          <td className="p-3 text-right">{fmtINR(billed)}</td>
                          <td className="p-3 text-right text-emerald-700 font-medium">{fmtINR(paid)}</td>
                          <td className="p-3 text-right text-red-600 font-semibold">{fmtINR(pend)}</td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => { handleWingFilterChange(w); setActiveTab('flats'); }}
                              className="text-xs bg-emerald-100 text-emerald-800 hover:bg-emerald-200 px-3 py-1 rounded-full font-semibold"
                            >
                              View Wing {w} →
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= FLATS MASTER ================= */}
        {activeTab === 'flats' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Wing</label>
                <select value={fWing} onChange={e => handleWingFilterChange(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm bg-amber-50 font-semibold">
                  {['All', 'B', 'C', 'D'].map(w => <option key={w} value={w}>{w === 'All' ? 'All Wings' : `Wing ${w}`}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Floor (0-7)</label>
                <select value={fFloor} onChange={e => setFFloor(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm bg-amber-50 font-semibold">
                  {['All', '0 (Ground)', '1', '2', '3', '4', '5', '6', '7'].map(f => <option key={f} value={f}>{f === 'All' ? 'All Floors' : `Floor ${f}`}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Unit Type</label>
                <select value={fType} onChange={e => setFType(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm bg-amber-50 font-semibold">
                  {['All', '1RK', '1BHK', '2BHK', '3BHK', 'Shop', 'Plot'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex-1 min-w-[180px]">
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Search Flat / Member</label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-2 text-slate-400" />
                  <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="e.g., B-305 or Rajendra" className="w-full border rounded-lg pl-8 pr-3 py-1.5 text-sm" />
                </div>
              </div>
              <div className="text-right ml-auto">
                <div className="text-xs text-slate-500">Showing <strong>{filteredUnits.length}</strong> units</div>
                <div className="text-xs text-red-600 font-bold">Pending: {fmtINR(filteredUnits.reduce((s, u) => s + Math.max(0, u.pending), 0))}</div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-emerald-900 text-white">
                  <tr>
                    <th className="p-2.5 text-left">Unit</th>
                    <th className="p-2.5 text-left">Member</th>
                    <th className="p-2.5 text-center">Type</th>
                    <th className="p-2.5 text-right">Monthly</th>
                    <th className="p-2.5 text-right">Paid YTD</th>
                    <th className="p-2.5 text-right">Pending</th>
                    <th className="p-2.5 text-center">Status</th>
                    <th className="p-2.5 text-center">Demand (WA / Mail)</th>
                    <th className="p-2.5 text-center">Receipt (WA / Mail)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUnits.map(u => (
                    <tr key={u.unitNo} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-800">{u.unitNo} <span className="text-[10px] text-slate-400">({u.floor})</span></td>
                      <td className="p-2.5">{u.member}</td>
                      <td className="p-2.5 text-center">{u.unitType}</td>
                      <td className="p-2.5 text-right">{fmtINR(u.monthlyCharge)}</td>
                      <td className="p-2.5 text-right text-emerald-700 font-medium">{fmtINR(u.paidYTD)}</td>
                      <td className="p-2.5 text-right font-bold text-red-600">{fmtINR(Math.max(0, u.pending))}</td>
                      <td className="p-2.5 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : u.status === 'Defaulter' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                        }`}>{u.status}</span>
                      </td>
                      <td className="p-2.5 text-center space-x-1">
                        <button onClick={() => sendWhatsApp(u, 'demand')} className="bg-teal-600 hover:bg-teal-700 text-white px-2 py-1 rounded text-[10px] font-semibold">WA</button>
                        <button onClick={() => sendEmail(u, 'demand')} className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-[10px] font-semibold">Mail</button>
                      </td>
                      <td className="p-2.5 text-center space-x-1">
                        <button onClick={() => sendWhatsApp(u, 'receipt')} className="bg-emerald-700 hover:bg-emerald-800 text-white px-2 py-1 rounded text-[10px] font-semibold">WA</button>
                        <button onClick={() => sendEmail(u, 'receipt')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded text-[10px] font-semibold">Mail</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= RECEIPTS (CREDIT) ================= */}
        {activeTab === 'receipts' && (
          <div className="space-y-4">
            {isTreasurer ? (
              <form onSubmit={addReceipt} className="bg-white p-4 rounded-xl border border-emerald-200 shadow-sm grid grid-cols-2 md:grid-cols-7 gap-3 items-end">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Date</label>
                  <input type="date" value={newRcpt.date} onChange={e => setNewRcpt({ ...newRcpt, date: e.target.value })} className="w-full border rounded px-2 py-1.5 text-xs" required />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Unit No.</label>
                  <select value={newRcpt.unitNo} onChange={e => setNewRcpt({ ...newRcpt, unitNo: e.target.value })} className="w-full border rounded px-2 py-1.5 text-xs font-semibold">
                    {units.map(u => <option key={u.unitNo} value={u.unitNo}>{u.unitNo} - {u.member}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Amount (₹)</label>
                  <input type="number" value={newRcpt.amount} onChange={e => setNewRcpt({ ...newRcpt, amount: e.target.value })} placeholder="4150" className="w-full border rounded px-2 py-1.5 text-xs" required />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Mode</label>
                  <select value={newRcpt.mode} onChange={e => setNewRcpt({ ...newRcpt, mode: e.target.value })} className="w-full border rounded px-2 py-1.5 text-xs">
                    {['UPI', 'NEFT / IMPS', 'Cheque', 'Cash', 'Bank Transfer'].map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Ref / UTR</label>
                  <input value={newRcpt.ref} onChange={e => setNewRcpt({ ...newRcpt, ref: e.target.value })} placeholder="UTR..." className="w-full border rounded px-2 py-1.5 text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Period</label>
                  <input value={newRcpt.period} onChange={e => setNewRcpt({ ...newRcpt, period: e.target.value })} className="w-full border rounded px-2 py-1.5 text-xs" />
                </div>
                <button type="submit" className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Credit
                </button>
              </form>
            ) : (
              <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" /> Adding or deleting maintenance receipts is restricted to the <strong>Treasurer</strong>.
              </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-emerald-900 text-white">
                  <tr>
                    <th className="p-2.5 text-left">Receipt No.</th>
                    <th className="p-2.5 text-center">Date</th>
                    <th className="p-2.5 text-center">Unit</th>
                    <th className="p-2.5 text-left">Member</th>
                    <th className="p-2.5 text-right">Amount</th>
                    <th className="p-2.5 text-center">Mode</th>
                    <th className="p-2.5 text-left">Ref / UTR</th>
                    <th className="p-2.5 text-center">Period</th>
                    {isTreasurer && <th className="p-2.5 text-center">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...receipts].reverse().slice(0, 60).map(r => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-emerald-800">{r.id}</td>
                      <td className="p-2.5 text-center">{r.date}</td>
                      <td className="p-2.5 text-center font-semibold">{r.unitNo}</td>
                      <td className="p-2.5">{r.member}</td>
                      <td className="p-2.5 text-right font-bold">{fmtINR(r.amount)}</td>
                      <td className="p-2.5 text-center">{r.mode}</td>
                      <td className="p-2.5 text-slate-500">{r.ref}</td>
                      <td className="p-2.5 text-center">{r.period}</td>
                      {isTreasurer && (
                        <td className="p-2.5 text-center">
                          <button onClick={() => deleteReceipt(r.id)} className="text-red-600 hover:text-red-800"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= EXPENSES (DEBIT) ================= */}
        {activeTab === 'expenses' && (
          <div className="space-y-4">
            {isTreasurer ? (
              <form onSubmit={addExpense} className="bg-white p-4 rounded-xl border border-red-200 shadow-sm grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Date</label>
                  <input type="date" value={newExp.date} onChange={e => setNewExp({ ...newExp, date: e.target.value })} className="w-full border rounded px-2 py-1.5 text-xs" required />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Expense Head</label>
                  <select value={newExp.head} onChange={e => setNewExp({ ...newExp, head: e.target.value })} className="w-full border rounded px-2 py-1.5 text-xs">
                    {['Security', 'Housekeeping', 'Electricity (Common)', 'Lift AMC', 'Water Supply', 'Repairs & Maintenance', 'Garden', 'Festival / Events', 'Audit & Legal', 'Others'].map(h => <option key={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Vendor / Paid To</label>
                  <input value={newExp.vendor} onChange={e => setNewExp({ ...newExp, vendor: e.target.value })} placeholder="Vendor name" className="w-full border rounded px-2 py-1.5 text-xs" required />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Amount (₹)</label>
                  <input type="number" value={newExp.amount} onChange={e => setNewExp({ ...newExp, amount: e.target.value })} placeholder="15000" className="w-full border rounded px-2 py-1.5 text-xs" required />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Mode</label>
                  <select value={newExp.mode} onChange={e => setNewExp({ ...newExp, mode: e.target.value })} className="w-full border rounded px-2 py-1.5 text-xs">
                    {['UPI', 'NEFT / IMPS', 'Cheque', 'Cash', 'Bank Transfer'].map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <button type="submit" className="bg-red-700 hover:bg-red-800 text-white font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Expense
                </button>
              </form>
            ) : (
              <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-500" /> Adding or deleting society expenses is restricted to the <strong>Treasurer</strong>.
              </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-800 text-white">
                  <tr>
                    <th className="p-2.5 text-left">ID</th>
                    <th className="p-2.5 text-center">Date</th>
                    <th className="p-2.5 text-left">Expense Head</th>
                    <th className="p-2.5 text-left">Vendor</th>
                    <th className="p-2.5 text-right">Amount</th>
                    <th className="p-2.5 text-center">Mode</th>
                    {isTreasurer && <th className="p-2.5 text-center">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...expenses].reverse().map(e => (
                    <tr key={e.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold">{e.id}</td>
                      <td className="p-2.5 text-center">{e.date}</td>
                      <td className="p-2.5 font-semibold">{e.head}</td>
                      <td className="p-2.5">{e.vendor}</td>
                      <td className="p-2.5 text-right font-bold text-red-700">{fmtINR(e.amount)}</td>
                      <td className="p-2.5 text-center">{e.mode}</td>
                      {isTreasurer && (
                        <td className="p-2.5 text-center">
                          <button onClick={() => deleteExpense(e.id)} className="text-red-600 hover:text-red-800"><Trash2 className="w-3.5 h-3.5 inline" /></button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= DEFAULTERS ================= */}
        {activeTab === 'defaulters' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <div className="bg-red-700 text-white px-4 py-3 font-semibold text-sm flex justify-between">
              <span>Defaulters & Pending Maintenance ({defaulters.length} Units)</span>
              <span>Total Pending: {fmtINR(kpis.totalPending)}</span>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-2.5 text-center">Rank</th>
                  <th className="p-2.5 text-left">Unit</th>
                  <th className="p-2.5 text-left">Member</th>
                  <th className="p-2.5 text-right">Pending</th>
                  <th className="p-2.5 text-center">Months</th>
                  <th className="p-2.5 text-right">Interest</th>
                  <th className="p-2.5 text-right">Total Due</th>
                  <th className="p-2.5 text-center">Remind (WA / Mail)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {defaulters.map((u, i) => (
                  <tr key={u.unitNo} className="hover:bg-red-50/40">
                    <td className="p-2.5 text-center font-bold">{i + 1}</td>
                    <td className="p-2.5 font-bold">{u.unitNo}</td>
                    <td className="p-2.5">{u.member}</td>
                    <td className="p-2.5 text-right font-bold text-red-600">{fmtINR(u.pending)}</td>
                    <td className="p-2.5 text-center">{u.monthsPending}</td>
                    <td className="p-2.5 text-right">{fmtINR(u.interest)}</td>
                    <td className="p-2.5 text-right font-bold">{fmtINR(u.totalPayable)}</td>
                    <td className="p-2.5 text-center space-x-1">
                      <button onClick={() => sendWhatsApp(u, 'demand')} className="bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-1 rounded text-[10px] font-semibold">WhatsApp</button>
                      <button onClick={() => sendEmail(u, 'demand')} className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded text-[10px] font-semibold">Email</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ================= DEMAND LETTER & PAYMENT RECEIPT ================= */}
        {(activeTab === 'demand' || activeTab === 'payreceipt') && (
          <div className="space-y-4">
            <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Wing</label>
                <select value={selWing} onChange={e => handleSelWingChange(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm bg-amber-50 font-semibold">
                  {['All', 'B', 'C', 'D'].map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Floor</label>
                <select value={selFloor} onChange={e => handleSelFloorChange(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm bg-amber-50 font-semibold">
                  {['All', '0 (Ground)', '1', '2', '3', '4', '5', '6', '7'].map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Unit / Flat</label>
                <select value={selUnitNo} onChange={e => setSelUnitNo(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm bg-amber-50 font-semibold">
                  {selectorUnits.map(u => <option key={u.unitNo} value={u.unitNo}>{u.unitNo} - {u.member}</option>)}
                </select>
              </div>
              {activeTab === 'demand' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Frequency</label>
                  <select value={demandType} onChange={e => setDemandType(e.target.value)} className="border rounded-lg px-3 py-1.5 text-sm bg-amber-50 font-semibold">
                    <option>Monthly</option>
                    <option>Yearly</option>
                  </select>
                </div>
              )}
              <div className="ml-auto flex flex-wrap gap-2">
                <button onClick={() => window.print()} className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <Printer className="w-4 h-4" /> Print / Save PDF
                </button>
                <button onClick={() => sendWhatsApp(activeUnit, activeTab === 'demand' ? 'demand' : 'receipt')} className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </button>
                <button onClick={() => sendEmail(activeUnit, activeTab === 'demand' ? 'demand' : 'receipt')} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <Mail className="w-4 h-4" /> Email
                </button>
              </div>
            </div>

            {/* Printable Single-Page Bill / Receipt */}
            <div className="bg-white max-w-2xl mx-auto p-6 rounded-xl border border-slate-300 shadow-sm">
              <div className="text-center border-b pb-3 mb-4">
                <h2 className="text-lg font-bold text-emerald-900">{settings.societyName}</h2>
                <p className="text-xs text-slate-500">{settings.address}</p>
                <p className="text-xs text-slate-500">Reg No: {settings.regNo}</p>
                <div className="mt-3 bg-emerald-900 text-white py-1.5 font-bold text-sm rounded">
                  {activeTab === 'demand'
                    ? `${demandType.toUpperCase()} MAINTENANCE DEMAND LETTER — ${billingPeriod.toUpperCase()}`
                    : 'OFFICIAL MAINTENANCE PAYMENT RECEIPT'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs mb-4 bg-slate-50 p-3 rounded-lg border">
                <div><strong>Unit / Flat:</strong> {activeUnit.unitNo} (Wing {activeUnit.wing}, Flr {activeUnit.floor})</div>
                <div><strong>Member:</strong> {activeUnit.member}</div>
                <div><strong>Type / Area:</strong> {activeUnit.unitType} • {activeUnit.area} sq.ft</div>
                <div><strong>Parking:</strong> Cov: {activeUnit.coveredPark} | Open: {activeUnit.openPark}</div>
                <div><strong>WhatsApp:</strong> {activeUnit.phone}</div>
                <div><strong>Email:</strong> {activeUnit.email}</div>
              </div>

              {activeTab === 'demand' ? (
                <table className="w-full text-xs border-collapse border border-slate-200">
                  <thead className="bg-emerald-700 text-white">
                    <tr><th className="p-2 text-left">Particulars</th><th className="p-2 text-right">Amount (₹)</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr><td className="p-2">{demandType} Maintenance Charges</td><td className="p-2 text-right">{fmtINR(activeUnit.monthlyCharge * (demandType === 'Yearly' ? 12 : 1))}</td></tr>
                    <tr><td className="p-2">Previous Pending Arrears</td><td className="p-2 text-right">{fmtINR(Math.max(0, activeUnit.pending - activeUnit.monthlyCharge))}</td></tr>
                    <tr><td className="p-2">Interest on Arrears ({(settings.interestRate * 100).toFixed(0)}% p.a.)</td><td className="p-2 text-right">{fmtINR(activeUnit.interest)}</td></tr>
                    <tr className="bg-emerald-900 text-white font-bold text-sm">
                      <td className="p-2.5">TOTAL PAYABLE AMOUNT</td>
                      <td className="p-2.5 text-right">{fmtINR(activeUnit.monthlyCharge * (demandType === 'Yearly' ? 12 : 1) + Math.max(0, activeUnit.pending - activeUnit.monthlyCharge) + activeUnit.interest)}</td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <div className="space-y-3 text-xs">
                  {latestReceiptForUnit ? (
                    <table className="w-full border-collapse border border-slate-200">
                      <tbody className="divide-y divide-slate-200">
                        <tr><td className="p-2 font-semibold bg-slate-50">Latest Receipt No.</td><td className="p-2 font-bold text-emerald-800">{latestReceiptForUnit.id}</td></tr>
                        <tr><td className="p-2 font-semibold bg-slate-50">Payment Date</td><td className="p-2">{latestReceiptForUnit.date}</td></tr>
                        <tr><td className="p-2 font-semibold bg-slate-50">Mode & Reference</td><td className="p-2">{latestReceiptForUnit.mode} ({latestReceiptForUnit.ref})</td></tr>
                        <tr><td className="p-2 font-semibold bg-slate-50">Period Covered</td><td className="p-2">{latestReceiptForUnit.period}</td></tr>
                        <tr className="bg-emerald-900 text-white font-bold text-sm">
                          <td className="p-2.5">AMOUNT RECEIVED</td>
                          <td className="p-2.5 text-right">{fmtINR(latestReceiptForUnit.amount)}</td>
                        </tr>
                        <tr className="bg-emerald-50 font-bold">
                          <td className="p-2">Remaining Pending Balance</td>
                          <td className="p-2 text-right text-red-700">{fmtINR(Math.max(0, activeUnit.pending))}</td>
                        </tr>
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-center text-red-600 font-semibold py-4">No payment receipt recorded yet for {activeUnit.unitNo}.</p>
                  )}
                </div>
              )}

              <div className="mt-4 pt-3 border-t text-[11px] text-slate-600 text-center">
                <div><strong>Bank:</strong> {settings.bankName} • {settings.bankAccount}</div>
                <div className="mt-1"><strong>UPI ID:</strong> {settings.upiId} • Computer-generated document</div>
              </div>
            </div>
          </div>
        )}

        {/* ================= SETUP & ROLES ================= */}
        {activeTab === 'settings' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-emerald-900 border-b pb-2">Committee Login IDs & Access Matrix</h3>
              <table className="w-full text-xs">
                <thead className="bg-slate-100">
                  <tr><th className="p-2 text-left">Role</th><th className="p-2 text-left">ID / Email</th><th className="p-2 text-left">Access Level</th></tr>
                </thead>
                <tbody className="divide-y">
                  {DEFAULT_ACCOUNTS.map(a => (
                    <tr key={a.id}>
                      <td className="p-2 font-bold">{a.role}</td>
                      <td className="p-2 font-mono text-[11px]">{a.username}</td>
                      <td className="p-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${a.canEditFinances ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                          {a.canEditFinances ? 'Full Financial Access' : 'Read-Only + Basic Ops'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-slate-500">
                To change passwords before deploying to Vercel, edit <code>DEFAULT_ACCOUNTS</code> at the top of <code>src/App.jsx</code>.
              </p>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="font-bold text-emerald-900">Society Billing Settings</h3>
                {!isTreasurer && <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-semibold text-slate-600">Read-Only</span>}
              </div>
              <div className="space-y-2 text-xs">
                <div>
                  <label className="font-semibold text-slate-600">Society Name</label>
                  <input disabled={!isTreasurer} value={settings.societyName} onChange={e => setSettings({ ...settings, societyName: e.target.value })} className="w-full border rounded px-2.5 py-1.5 mt-0.5 disabled:bg-slate-100" />
                </div>
                <div>
                  <label className="font-semibold text-slate-600">Bank Account & IFSC</label>
                  <input disabled={!isTreasurer} value={settings.bankAccount} onChange={e => setSettings({ ...settings, bankAccount: e.target.value })} className="w-full border rounded px-2.5 py-1.5 mt-0.5 disabled:bg-slate-100" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-600">Billing Months Elapsed</label>
                    <input type="number" disabled={!isTreasurer} value={settings.monthsElapsed} onChange={e => setSettings({ ...settings, monthsElapsed: Number(e.target.value) })} className="w-full border rounded px-2.5 py-1.5 mt-0.5 disabled:bg-slate-100" />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-600">Opening Balance (₹)</label>
                    <input type="number" disabled={!isTreasurer} value={settings.openingBalance} onChange={e => setSettings({ ...settings, openingBalance: Number(e.target.value) })} className="w-full border rounded px-2.5 py-1.5 mt-0.5 disabled:bg-slate-100" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
