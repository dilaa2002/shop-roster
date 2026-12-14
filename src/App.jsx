import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  Users,
  Clock,
  BarChart3,
  Plus,
  Trash2,
  Settings,
  Coffee,
  Share2,
  MapPin,
  Phone,
  Code2,
  Image as ImageIcon,
  X,
  Download,
  Store,
  Camera,
  Pencil,
  Check,
  Copy,
  MessageSquare,
  Upload,
  Sparkles,
  Eye,
  UserCheck,
  Cloud,
  RefreshCw,
  Lock
} from 'lucide-react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const BRANCHES = ['Dhalugama', 'Kelaniya', 'Jude Place'];
const ROLES = ['Supervisor', 'Cashier', 'Staff', 'Training'];
const NORMAL_WORK_HOURS = 8;

const VECTOR_POSTERS = [
  { id: 'obsidian_emerald', label: '01. Obsidian Emerald', accent: '#10b981', bgStart: '#020406', bgMid: '#04120d', bgEnd: '#010203' },
  { id: 'carbon_grid', label: '02. Carbon Grid', accent: '#38bdf8', bgStart: '#020305', bgMid: '#050e1a', bgEnd: '#010203' },
  { id: 'noir_gold', label: '03. Noir Gold', accent: '#f59e0b', bgStart: '#040302', bgMid: '#120c04', bgEnd: '#020201' },
  { id: 'royal_violet', label: '04. Royal Violet', accent: '#a78bfa', bgStart: '#030206', bgMid: '#0e071c', bgEnd: '#020104' },
  { id: 'crimson_pulse', label: '05. Crimson Pulse', accent: '#fb7185', bgStart: '#050203', bgMid: '#17060b', bgEnd: '#020102' },
  { id: 'cyan_circuit', label: '06. Cyan Circuit', accent: '#22d3ee', bgStart: '#020405', bgMid: '#04151a', bgEnd: '#010203' },
  { id: 'midnight_wave', label: '07. Midnight Wave', accent: '#60a5fa', bgStart: '#020306', bgMid: '#060c1f', bgEnd: '#010204' },
  { id: 'shadow_rose', label: '08. Shadow Rose', accent: '#f472b6', bgStart: '#050204', bgMid: '#170712', bgEnd: '#020102' },
  { id: 'steel_hex', label: '09. Steel Hex', accent: '#94a3b8', bgStart: '#030405', bgMid: '#0c1015', bgEnd: '#010202' },
  { id: 'dark_aurora', label: '10. Dark Aurora', accent: '#4ade80', bgStart: '#020403', bgMid: '#06160e', bgEnd: '#010202' }
];

const parseTime24To12 = (time24 = '') => {
  if (!time24 || !time24.includes(':')) {
    return { h12: '', min: '00', period: 'AM' };
  }
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    return { h12: '', min: '00', period: 'AM' };
  }
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return {
    h12: String(hour12).padStart(2, '0'),
    min: String(m).padStart(2, '0'),
    period
  };
};

const buildTime24From12 = (h12, min, period) => {
  if (!h12) return '';
  let hour = Number(h12);
  const minute = String(Number(min || 0)).padStart(2, '0');
  if (period === 'AM') {
    if (hour === 12) hour = 0;
  } else {
    if (hour !== 12) hour += 12;
  }
  return `${String(hour).padStart(2, '0')}:${minute}`;
};

const getPreviousDateStr = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const dt = new Date(parts[0], parts[1] - 1, parts[2] - 1);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

function Time12Picker({ label, value24, onChange24 }) {
  const { h12, min, period } = parseTime24To12(value24);

  const handleHourChange = (newH12) => {
    if (!newH12) {
      onChange24('');
      return;
    }
    onChange24(buildTime24From12(newH12, min || '00', period || 'AM'));
  };

  const handleMinChange = (newMin) => {
    if (!h12) {
      onChange24(buildTime24From12('08', newMin, period || 'AM'));
      return;
    }
    onChange24(buildTime24From12(h12, newMin, period || 'AM'));
  };

  const handlePeriodChange = (newPeriod) => {
    if (!h12) {
      onChange24(buildTime24From12('08', min || '00', newPeriod));
      return;
    }
    onChange24(buildTime24From12(h12, min || '00', newPeriod));
  };

  return (
    <div className="bg-slate-800/80 p-2 rounded-lg border border-slate-700/90">
      <div className="flex items-center justify-between mb-1">
        <label className="text-[10px] text-slate-400 font-medium">{label}</label>
        {value24 && (
          <button
            type="button"
            onClick={() => onChange24('')}
            className="text-[10px] text-rose-400 hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex items-center gap-1">
        <select
          value={h12}
          onChange={(e) => handleHourChange(e.target.value)}
          className="bg-slate-900 text-white text-xs font-semibold px-1.5 py-1.5 rounded border border-slate-700 flex-1 focus:outline-none focus:border-emerald-500"
        >
          <option value="">Hr</option>
          {Array.from({ length: 12 }, (_, idx) => {
            const val = String(idx + 1).padStart(2, '0');
            return <option key={val} value={val}>{val}</option>;
          })}
        </select>

        <span className="text-slate-400 font-bold text-xs">:</span>

        <select
          value={h12 ? min : ''}
          onChange={(e) => handleMinChange(e.target.value)}
          className="bg-slate-900 text-white text-xs font-semibold px-1.5 py-1.5 rounded border border-slate-700 flex-1 focus:outline-none focus:border-emerald-500"
        >
          <option value="">Min</option>
          {Array.from({ length: 60 }, (_, idx) => {
            const val = String(idx).padStart(2, '0');
            return <option key={val} value={val}>{val}</option>;
          })}
        </select>

        <select
          value={period}
          onChange={(e) => handlePeriodChange(e.target.value)}
          className="bg-emerald-500/15 text-emerald-300 text-xs font-bold px-1.5 py-1.5 rounded border border-emerald-500/30 focus:outline-none"
        >
          <option value="AM" className="bg-slate-900 text-white">AM</option>
          <option value="PM" className="bg-slate-900 text-white">PM</option>
        </select>
      </div>
    </div>
  );
}
export default function App() {
  const [adminPassword, setAdminPassword] = useState(() => {
    return localStorage.getItem('shop_admin_password') || '1234';
  });
  const [viewerPassword, setViewerPassword] = useState(() => {
    return localStorage.getItem('shop_viewer_password') || '0000';
  });
  const [userRole, setUserRole] = useState(() => {
    const savedRole = sessionStorage.getItem('shop_user_role');
    return savedRole === 'admin' || savedRole === 'viewer' ? savedRole : '';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [newAdminPassInput, setNewAdminPassInput] = useState('');
  const [newViewerPassInput, setNewViewerPassInput] = useState('');

  const isUnlocked = userRole === 'admin' || userRole === 'viewer';
  const isAdmin = userRole === 'admin';
  const isViewer = userRole === 'viewer';

  const [activeTab, setActiveTab] = useState('roster');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [reportStaffId, setReportStaffId] = useState('all');
  const [branchFilter, setBranchFilter] = useState('All');
  const [statusMsg, setStatusMsg] = useState('');

  const [syncRoomId, setSyncRoomId] = useState(() => {
    return localStorage.getItem('shop_sync_room') || 'shop-roster-main';
  });
  const [syncRoomInput, setSyncRoomInput] = useState(() => {
    return localStorage.getItem('shop_sync_room') || 'shop-roster-main';
  });
  const [syncState, setSyncState] = useState('connecting');
  const isRemoteApplyingRef = useRef(false);
  const hasLoadedInitialCloudRef = useRef(false);

  const [selectedPosterId, setSelectedPosterId] = useState(() => {
    return localStorage.getItem('shop_selected_poster') || VECTOR_POSTERS[0].id;
  });
  const [showPosterPicker, setShowPosterPicker] = useState(false);
  const [posterActionMode, setPosterActionMode] = useState('whatsapp');
  const [isExportingPoster, setIsExportingPoster] = useState(false);
  const [previewThumbnails, setPreviewThumbnails] = useState({});
  const [isRenderingThumbs, setIsRenderingThumbs] = useState(false);
  const [zoomedPosterId, setZoomedPosterId] = useState(null);

  const [shopName, setShopName] = useState(() => {
    return localStorage.getItem('shop_name') || 'Shop Roster Manager';
  });
  const [shopLogo, setShopLogo] = useState(() => {
    return localStorage.getItem('shop_logo') || '';
  });

  const [bgImage, setBgImage] = useState(() => {
    return localStorage.getItem('shop_bg_image') || '';
  });
  const [bgOverlay, setBgOverlay] = useState(() => {
    return Number(localStorage.getItem('shop_bg_overlay')) || 75;
  });

  const [staffList, setStaffList] = useState(() => {
    const saved = localStorage.getItem('shop_staff_v3');
    if (saved) return JSON.parse(saved);
    const oldSaved = localStorage.getItem('shop_staff_v2');
    if (oldSaved) return JSON.parse(oldSaved);
    return [
      { id: '1', name: 'කමල් (Kamal)', role: 'Supervisor', defaultBranch: 'Dhalugama', photo: '' },
      { id: '2', name: 'නිමල් (Nimal)', role: 'Cashier', defaultBranch: 'Kelaniya', photo: '' },
      { id: '3', name: 'සුනිල් (Sunil)', role: 'Staff', defaultBranch: 'Jude Place', photo: '' }
    ];
  });

  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Staff');
  const [newStaffBranch, setNewStaffBranch] = useState(BRANCHES[0]);
  const [newStaffPhoto, setNewStaffPhoto] = useState('');

  const [editingStaffId, setEditingStaffId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('Staff');
  const [editBranch, setEditBranch] = useState(BRANCHES[0]);
  const [editPhoto, setEditPhoto] = useState('');

  const [rosterData, setRosterData] = useState(() => {
    const saved = localStorage.getItem('shop_roster_v2');
    return saved ? JSON.parse(saved) : {};
  });

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  useEffect(() => {
    if (isViewer && activeTab === 'settings') {
      setActiveTab('roster');
    }
  }, [isViewer, activeTab]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === adminPassword) {
      setUserRole('admin');
      sessionStorage.setItem('shop_user_role', 'admin');
      setPasswordInput('');
      setLoginError('');
      showToast('Admin Login සාර්ථකයි! (Full Edit)');
    } else if (passwordInput === viewerPassword) {
      setUserRole('viewer');
      sessionStorage.setItem('shop_user_role', 'viewer');
      setActiveTab('roster');
      setPasswordInput('');
      setLoginError('');
      showToast('Viewer Login සාර්ථකයි! (View Only)');
    } else {
      setLoginError('Password එක වැරදියි. නැවත උත්සාහ කරන්න.');
    }
  };

  const handleLockApp = () => {
    setUserRole('');
    sessionStorage.removeItem('shop_user_role');
    setPasswordInput('');
    setLoginError('');
  };

  const pushStateToCloud = async (overrides = {}) => {
    const cleanRoom = (overrides.roomId || syncRoomId || 'shop-roster-main').trim();
    if (!cleanRoom) return;

    const payload = {
      shopName: overrides.shopName !== undefined ? overrides.shopName : shopName,
      selectedPosterId: overrides.selectedPosterId !== undefined ? overrides.selectedPosterId : selectedPosterId,
      adminPassword: overrides.adminPassword !== undefined ? overrides.adminPassword : adminPassword,
      viewerPassword: overrides.viewerPassword !== undefined ? overrides.viewerPassword : viewerPassword,
      staffList: overrides.staffList !== undefined ? overrides.staffList : staffList,
      rosterData: overrides.rosterData !== undefined ? overrides.rosterData : rosterData,
      updatedAt: Date.now()
    };

    try {
      setSyncState('syncing');
      await setDoc(doc(db, 'rosters', cleanRoom), payload, { merge: true });
      setSyncState('live');
    } catch (err) {
      console.error('Firebase sync write error:', err);
      setSyncState('error');
    }
  };

  const handleSavePasswords = () => {
    const nextAdmin = newAdminPassInput.trim() || adminPassword;
    const nextViewer = newViewerPassInput.trim() || viewerPassword;

    if (nextAdmin.length < 4 || nextViewer.length < 4) {
      alert('Admin සහ Viewer passwords දෙකම අවම අකුරු/ඉලක්කම් 4ක් විය යුතුයි.');
      return;
    }
    if (nextAdmin === nextViewer) {
      alert('Admin Password එක සහ Viewer Password එක වෙනස් විය යුතුයි.');
      return;
    }

    setAdminPassword(nextAdmin);
    setViewerPassword(nextViewer);
    localStorage.setItem('shop_admin_password', nextAdmin);
    localStorage.setItem('shop_viewer_password', nextViewer);
    setNewAdminPassInput('');
    setNewViewerPassInput('');
    pushStateToCloud({
      adminPassword: nextAdmin,
      viewerPassword: nextViewer
    });
    showToast('Admin & Viewer Passwords Update & Sync වුණා!');
  };

  useEffect(() => {
    const cleanRoom = (syncRoomId || 'shop-roster-main').trim();
    if (!cleanRoom) return;

    hasLoadedInitialCloudRef.current = false;
    setSyncState('connecting');

    const docRef = doc(db, 'rosters', cleanRoom);
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() || {};
          isRemoteApplyingRef.current = true;

          if (typeof data.shopName === 'string' && data.shopName.trim()) {
            setShopName(data.shopName);
            localStorage.setItem('shop_name', data.shopName);
          }
          if (typeof data.selectedPosterId === 'string') {
            setSelectedPosterId(data.selectedPosterId);
            localStorage.setItem('shop_selected_poster', data.selectedPosterId);
          }
          if (typeof data.adminPassword === 'string' && data.adminPassword.trim()) {
            setAdminPassword(data.adminPassword);
            localStorage.setItem('shop_admin_password', data.adminPassword);
          }
          if (typeof data.viewerPassword === 'string' && data.viewerPassword.trim()) {
            setViewerPassword(data.viewerPassword);
            localStorage.setItem('shop_viewer_password', data.viewerPassword);
          }
          if (Array.isArray(data.staffList)) {
            setStaffList(data.staffList);
            localStorage.setItem('shop_staff_v3', JSON.stringify(data.staffList));
          }
          if (data.rosterData && typeof data.rosterData === 'object') {
            setRosterData(data.rosterData);
            localStorage.setItem('shop_roster_v2', JSON.stringify(data.rosterData));
          }

          setTimeout(() => {
            isRemoteApplyingRef.current = false;
          }, 50);
          setSyncState('live');
        } else {
          pushStateToCloud({ roomId: cleanRoom });
        }
        hasLoadedInitialCloudRef.current = true;
      },
      (err) => {
        console.error('Firebase snapshot error:', err);
        setSyncState('error');
      }
    );

    return () => unsubscribe();
  }, [syncRoomId]);

  useEffect(() => {
    localStorage.setItem('shop_name', shopName);
  }, [shopName]);

  useEffect(() => {
    localStorage.setItem('shop_selected_poster', selectedPosterId);
  }, [selectedPosterId]);

  useEffect(() => {
    localStorage.setItem('shop_bg_overlay', bgOverlay);
  }, [bgOverlay]);

  useEffect(() => {
    try {
      localStorage.setItem('shop_staff_v3', JSON.stringify(staffList));
    } catch (err) {
      alert('Photos ගබඩා කිරීමට ඉඩ මදියි. කරුණාකර පොඩි Photos භාවිතා කරන්න.');
    }
  }, [staffList]);

  useEffect(() => {
    localStorage.setItem('shop_roster_v2', JSON.stringify(rosterData));
  }, [rosterData]);

  const handleApplySyncRoom = () => {
    if (!isAdmin) return;
    const cleaned = syncRoomInput.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
    if (!cleaned) {
      alert('වලංගු Sync Room Code එකක් ඇතුළත් කරන්න.');
      return;
    }
    setSyncRoomInput(cleaned);
    setSyncRoomId(cleaned);
    localStorage.setItem('shop_sync_room', cleaned);
    showToast(`Sync Room: ${cleaned} වෙත සම්බන්ධ වුණා!`);
  };

  const getRolePriority = (role = '') => {
    const r = role.toLowerCase();
    if (r.includes('supervisor') || r.includes('සුපර්')) return 1;
    if (r.includes('cashier') || r.includes('කැෂියර්')) return 2;
    return 3;
  };

  const sortStaffByPriority = (list) => {
    return [...list].sort((a, b) => {
      const pA = getRolePriority(a.role);
      const pB = getRolePriority(b.role);
      if (pA !== pB) return pA - pB;
      return (a.name || '').localeCompare(b.name || '');
    });
  };

  const compressImageFile = (file, maxSize, quality, callback) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        callback(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleNewStaffPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 160, 0.7, (dataUrl) => {
      setNewStaffPhoto(dataUrl);
    });
  };

  const handleEditStaffPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 160, 0.7, (dataUrl) => {
      setEditPhoto(dataUrl);
    });
  };

  const startEditStaff = (staff) => {
    if (!isAdmin) return;
    setEditingStaffId(staff.id);
    setEditName(staff.name);
    setEditRole(ROLES.includes(staff.role) ? staff.role : (staff.role || 'Staff'));
    setEditBranch(BRANCHES.includes(staff.defaultBranch) ? staff.defaultBranch : BRANCHES[0]);
    setEditPhoto(staff.photo || '');
  };

  const saveEditStaff = (staffId) => {
    if (!isAdmin) return;
    if (!editName.trim()) {
      alert('සේවකයාගේ නම ඇතුළත් කරන්න.');
      return;
    }
    const nextStaff = staffList.map(s =>
      s.id === staffId
        ? {
            ...s,
            name: editName.trim(),
            role: editRole,
            defaultBranch: editBranch,
            photo: editPhoto
          }
        : s
    );
    setStaffList(nextStaff);
    setEditingStaffId(null);
    pushStateToCloud({ staffList: nextStaff });
    showToast('Staff Details Update & Sync වුණා!');
  };

  const StaffAvatar = ({ staff, size = 'md' }) => {
    const sizeClasses = {
      sm: 'w-9 h-9 text-xs',
      md: 'w-11 h-11 text-sm',
      lg: 'w-14 h-14 text-base'
    }[size] || 'w-11 h-11 text-sm';

    const initial = (staff.name || '?').trim().charAt(0).toUpperCase();

    if (staff.photo) {
      return (
        <img
          src={staff.photo}
          alt={staff.name}
          className={`${sizeClasses} rounded-full object-cover border-2 border-emerald-500/60 shadow shrink-0`}
        />
      );
    }

    return (
      <div
        className={`${sizeClasses} rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center justify-center font-bold shrink-0`}
      >
        {initial}
      </div>
    );
  };

  const handleLogoUpload = (e) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 300, 0.85, (logoDataUrl) => {
      try {
        localStorage.setItem('shop_logo', logoDataUrl);
        setShopLogo(logoDataUrl);
        showToast('Logo එක Update වුණා!');
      } catch (err) {
        alert('Logo photo එක විශාල වැඩියි.');
      }
    });
  };

  const removeShopLogo = () => {
    if (!isAdmin) return;
    localStorage.removeItem('shop_logo');
    setShopLogo('');
    showToast('Logo එක ඉවත් කළා.');
  };

  const handleBgUpload = (e) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 1080, 0.75, (compressedDataUrl) => {
      try {
        localStorage.setItem('shop_bg_image', compressedDataUrl);
        setBgImage(compressedDataUrl);
        showToast('Background Photo එක Update වුණා!');
      } catch (err) {
        alert('Photo එක විශාල වැඩියි. කරුණාකර වෙනත් Photo එකක් තෝරන්න.');
      }
    });
  };

  const removeBgImage = () => {
    if (!isAdmin) return;
    localStorage.removeItem('shop_bg_image');
    setBgImage('');
  };

  const calcDiffHours = (start, end) => {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    let startMins = sh * 60 + sm;
    let endMins = eh * 60 + em;
    if (endMins < startMins) endMins += 24 * 60;
    return Math.max(0, (endMins - startMins) / 60);
  };

  const formatHours = (decHours) => {
    const totalMins = Math.round(decHours * 60);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${h}h ${m}m`;
  };

  const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${m.toString().padStart(2, '0')} ${ampm}`;
  };

  const getShift = (staff, date = selectedDate) => {
    const raw = rosterData[date]?.[staff.id];
    const baseBranch = raw?.branch || staff.defaultBranch || BRANCHES[0];
    return {
      branch: baseBranch,
      s1Branch: raw?.s1Branch || baseBranch,
      s2Branch: raw?.s2Branch || raw?.s1Branch || baseBranch,
      s1In: raw?.s1In || '',
      s1Out: raw?.s1Out || '',
      s2In: raw?.s2In || '',
      s2Out: raw?.s2Out || '',
      isOff: Boolean(raw?.isOff)
    };
  };

  const updateShift = (staff, field, value) => {
    if (!isAdmin) return;
    const dateData = rosterData[selectedDate] || {};
    const currentShift = getShift(staff, selectedDate);
    const updated = {
      ...currentShift,
      [field]: value
    };

    if (field === 's1Branch') {
      updated.branch = value;
    }

    if (['s1In', 's1Out', 's2In', 's2Out'].includes(field) && value !== '') {
      updated.isOff = false;
    }

    const nextRoster = {
      ...rosterData,
      [selectedDate]: {
        ...dateData,
        [staff.id]: updated
      }
    };

    setRosterData(nextRoster);
    pushStateToCloud({ rosterData: nextRoster });
  };

  const copyPreviousDayRoster = () => {
    if (!isAdmin) return;
    const prevDate = getPreviousDateStr(selectedDate);
    const prevDayRecords = rosterData[prevDate];

    if (!prevDayRecords || Object.keys(prevDayRecords).length === 0) {
      alert(`කලින් දවසේ (${prevDate}) Roster දත්ත හමු නොවුණි.`);
      return;
    }

    const existingCurrent = rosterData[selectedDate] || {};
    const mergedCurrent = { ...existingCurrent };

    Object.entries(prevDayRecords).forEach(([staffId, rec]) => {
      if (!rec) return;
      const baseBranch = rec.branch || BRANCHES[0];
      mergedCurrent[staffId] = {
        branch: baseBranch,
        s1Branch: rec.s1Branch || baseBranch,
        s2Branch: rec.s2Branch || rec.s1Branch || baseBranch,
        s1In: rec.s1In || '',
        s1Out: rec.s1Out || '',
        s2In: rec.s2In || '',
        s2Out: rec.s2Out || '',
        isOff: Boolean(rec.isOff)
      };
    });

    const nextRoster = {
      ...rosterData,
      [selectedDate]: mergedCurrent
    };

    setRosterData(nextRoster);
    pushStateToCloud({ rosterData: nextRoster });
    showToast(`${prevDate} Roster එක ${selectedDate} වෙත Copy & Sync කළා!`);
  };

  const applyPreset = (staff, type) => {
    if (!isAdmin) return;
    const currentShift = getShift(staff);
    let updatedShift = currentShift;

    if (type === 'full') {
      updatedShift = { ...currentShift, s1In: '05:30', s1Out: '21:00', s2In: '', s2Out: '', isOff: false };
    } else if (type === 'split3') {
      updatedShift = { ...currentShift, s1In: '05:30', s1Out: '13:00', s2In: '16:00', s2Out: '21:00', isOff: false };
    } else if (type === 'off') {
      updatedShift = { ...currentShift, s1In: '', s1Out: '', s2In: '', s2Out: '', isOff: true };
    }

    const nextRoster = {
      ...rosterData,
      [selectedDate]: {
        ...(rosterData[selectedDate] || {}),
        [staff.id]: updatedShift
      }
    };

    setRosterData(nextRoster);
    pushStateToCloud({ rosterData: nextRoster });
  };

  const getDailyStats = (shift) => {
    if (!shift || shift.isOff) return { total: 0, breakHours: 0, s1Hours: 0, s2Hours: 0, otHours: 0 };
    const s1Hours = calcDiffHours(shift.s1In, shift.s1Out);
    const s2Hours = calcDiffHours(shift.s2In, shift.s2Out);
    const total = s1Hours + s2Hours;
    const breakHours = (shift.s1Out && shift.s2In) ? calcDiffHours(shift.s1Out, shift.s2In) : 0;
    const otHours = Math.max(0, total - NORMAL_WORK_HOURS);
    return { total, breakHours, s1Hours, s2Hours, otHours };
  };

  const getDailyRosterEntries = () => {
    const branchesToInclude = branchFilter === 'All' ? BRANCHES : [branchFilter];
    const sortedAll = sortStaffByPriority(staffList);
    const groups = [];

    branchesToInclude.forEach(branch => {
      const rows = [];

      sortedAll.forEach(staff => {
        const shift = getShift(staff);
        const roleLabel = staff.role || 'Staff';
        const s1Branch = shift.s1Branch || shift.branch || staff.defaultBranch;
        const s2Branch = shift.s2Branch || s1Branch;

        if (shift.isOff) {
          if (s1Branch === branch) {
            rows.push({
              name: staff.name,
              role: roleLabel,
              photo: staff.photo || '',
              timeLines: ['OFF DAY'],
              badgeText: 'OFF',
              isOff: true
            });
          }
          return;
        }

        const hasS1 = Boolean(shift.s1In && shift.s1Out);
        const hasS2 = Boolean(shift.s2In && shift.s2Out);

        if (hasS1 && hasS2 && s1Branch !== s2Branch) {
          if (s1Branch === branch) {
            rows.push({
              name: staff.name,
              role: `${roleLabel} (Session 1)`,
              photo: staff.photo || '',
              timeLines: [`S1: ${formatTime12h(shift.s1In)} - ${formatTime12h(shift.s1Out)}`],
              badgeText: 'SHIFT',
              isOff: false
            });
          }
          if (s2Branch === branch) {
            rows.push({
              name: staff.name,
              role: `${roleLabel} (Session 2)`,
              photo: staff.photo || '',
              timeLines: [`S2: ${formatTime12h(shift.s2In)} - ${formatTime12h(shift.s2Out)}`],
              badgeText: 'SHIFT',
              isOff: false
            });
          }
          return;
        }

        const sessionLines = [];
        if (hasS1 && s1Branch === branch) {
          sessionLines.push(`S1: ${formatTime12h(shift.s1In)} - ${formatTime12h(shift.s1Out)}`);
        }
        if (hasS2 && s2Branch === branch) {
          sessionLines.push(`S2: ${formatTime12h(shift.s2In)} - ${formatTime12h(shift.s2Out)}`);
        }

        if (sessionLines.length > 0) {
          rows.push({
            name: staff.name,
            role: roleLabel,
            photo: staff.photo || '',
            timeLines: sessionLines,
            badgeText: 'SHIFT',
            isOff: false
          });
        } else if (!hasS1 && !hasS2 && s1Branch === branch) {
          rows.push({
            name: staff.name,
            role: roleLabel,
            photo: staff.photo || '',
            timeLines: ['Not Assigned'],
            badgeText: '-',
            isOff: false
          });
        }
      });

      if (rows.length > 0) {
        groups.push({ branch, rows });
      }
    });

    return groups;
  };

  const buildRosterWhatsAppText = () => {
    const groups = getDailyRosterEntries();
    let msg = `📅 *${shopName.toUpperCase()} - DAILY ROSTER*\n`;
    msg += `📆 Date: *${selectedDate}*\n`;
    msg += `📍 Branch: *${branchFilter}*\n\n`;

    if (groups.length === 0) {
      msg += `_No staff shifts recorded for this selection._`;
      return msg;
    }

    groups.forEach(group => {
      msg += `🏢 *${group.branch}*\n`;
      group.rows.forEach(row => {
        if (row.isOff) {
          msg += `• *${row.name}* (${row.role}) — 🔴 *OFF DAY*\n`;
        } else {
          msg += `• *${row.name}* (${row.role})\n`;
          row.timeLines.forEach(line => {
            msg += `   🕒 ${line}\n`;
          });
        }
      });
      msg += `\n`;
    });

    return msg.trim();
  };

  const copyRosterWhatsAppText = async () => {
    if (!isAdmin) return;
    const text = buildRosterWhatsAppText();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast('WhatsApp Text Copy වුණා! (Hours නැතුව)');
    } catch (err) {
      alert('Copy කිරීමට නොහැකි විය.');
    }
  };

  const shareRosterWhatsAppText = () => {
    if (!isAdmin) return;
    const text = buildRosterWhatsAppText();
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const loadCanvasImage = (src) => {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  };

  const drawDarkVectorPosterBg = (ctx, width, height, poster) => {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, poster.bgStart);
    grad.addColorStop(0.55, poster.bgMid);
    grad.addColorStop(1, poster.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    const glow = ctx.createRadialGradient(width * 0.82, height * 0.16, 15, width * 0.82, height * 0.16, 360);
    glow.addColorStop(0, `${poster.accent}38`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = `${poster.accent}24`;
    ctx.lineWidth = 2;

    if (poster.id === 'carbon_grid') {
      for (let x = 0; x <= width; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    } else if (poster.id === 'noir_gold' || poster.id === 'midnight_wave') {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        const baseY = 250 + i * 175;
        ctx.moveTo(-40, baseY);
        ctx.bezierCurveTo(width * 0.35, baseY - 120, width * 0.65, baseY + 120, width + 40, baseY - 30);
        ctx.stroke();
      }
    } else if (poster.id === 'royal_violet' || poster.id === 'shadow_rose') {
      [200, 310, 420].forEach((r) => {
        ctx.beginPath();
        ctx.arc(width * 0.85, height * 0.82, r, 0, Math.PI * 2);
        ctx.stroke();
      });
    } else if (poster.id === 'steel_hex') {
      for (let y = 160; y < height; y += 140) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width * 0.45, y + 65);
        ctx.lineTo(width, y - 20);
        ctx.stroke();
      }
    } else {
      for (let i = -2; i < 12; i++) {
        ctx.beginPath();
        ctx.moveTo(-60, i * 130);
        ctx.lineTo(width + 60, i * 130 + 260);
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  const drawCircularAvatar = (ctx, img, fallbackLetter, cx, cy, radius, accent = '#10b981') => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (img) {
      ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
    } else {
      ctx.fillStyle = `${accent}33`;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.font = `bold ${Math.round(radius * 1.08)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fallbackLetter, cx, cy + 1);
    }
    ctx.restore();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  };

  const createDailyRosterCanvas = async (posterId = selectedPosterId) => {
    const poster = VECTOR_POSTERS.find(p => p.id === posterId) || VECTOR_POSTERS[0];
    const logoImg = await loadCanvasImage(shopLogo);
    const groups = getDailyRosterEntries();

    const avatarMap = {};
    for (const g of groups) {
      for (const r of g.rows) {
        if (r.photo && !avatarMap[r.photo]) {
          avatarMap[r.photo] = await loadCanvasImage(r.photo);
        }
      }
    }

    const getRowBoxHeight = (row) => {
      const extraLines = Math.max(0, row.timeLines.length - 1);
      return 102 + extraLines * 36;
    };

    const contentHeight = groups.reduce((acc, g) => {
      const rowsSum = g.rows.reduce((rAcc, r) => rAcc + getRowBoxHeight(r) + 16, 0);
      return acc + 68 + rowsSum + 16;
    }, 0);

    const width = 720;
    const minPortraitHeight = 1280;
    const neededHeight = 230 + Math.max(160, contentHeight) + 96;
    const height = Math.max(minPortraitHeight, neededHeight);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    drawDarkVectorPosterBg(ctx, width, height, poster);

    ctx.fillStyle = poster.accent;
    ctx.fillRect(0, 0, width, 12);

    let textStartX = 36;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(36, 32, 84, 84, 16);
      ctx.clip();
      ctx.drawImage(logoImg, 36, 32, 84, 84);
      ctx.restore();
      textStartX = 136;
    }

    ctx.fillStyle = poster.accent;
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(shopName.toUpperCase(), textStartX, 68);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('DAILY SHIFT ROSTER', textStartX, 104);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`Date: ${selectedDate}  •  ${branchFilter}`, 36, 158);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 180);
    ctx.lineTo(width - 36, 180);
    ctx.stroke();

    let y = 224;

    if (groups.length === 0) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('No staff shifts recorded for this selection.', 36, y + 32);
    } else {
      groups.forEach(group => {
        ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
        ctx.fillRect(36, y - 28, width - 72, 46);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 25px sans-serif';
        ctx.fillText(`BRANCH: ${group.branch.toUpperCase()}`, 50, y + 3);
        y += 34;

        group.rows.forEach(row => {
          const boxH = getRowBoxHeight(row);

          ctx.fillStyle = 'rgba(4, 6, 10, 0.9)';
          ctx.fillRect(36, y - 14, width - 72, boxH);
          ctx.strokeStyle = 'rgba(71, 85, 105, 0.85)';
          ctx.lineWidth = 2;
          ctx.strokeRect(36, y - 14, width - 72, boxH);

          const letter = (row.name || '?').trim().charAt(0).toUpperCase();
          const avatarCenterY = y - 14 + boxH / 2;
          drawCircularAvatar(ctx, row.photo ? avatarMap[row.photo] : null, letter, 82, avatarCenterY, 30, poster.accent);

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 31px sans-serif';
          ctx.fillText(`${row.name}  •  ${row.role}`, 124, y + 18);

          row.timeLines.forEach((line, lineIdx) => {
            ctx.fillStyle = row.isOff ? '#fda4af' : '#f8fafc';
            ctx.font = 'bold 27px sans-serif';
            ctx.fillText(line, 124, y + 54 + lineIdx * 36);
          });

          ctx.fillStyle = row.isOff ? '#fda4af' : poster.accent;
          ctx.font = 'bold 23px sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(row.badgeText, width - 52, avatarCenterY + 8);
          ctx.textAlign = 'left';

          y += boxH + 16;
        });

        y += 16;
      });
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, height - 84);
    ctx.lineTo(width - 36, height - 84);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('Developed by RUMESH DILSHAN EKANAYAKE  •  0701418815', 36, height - 40);

    return canvas;
  };
  const renderAllPosterPreviews = async () => {
    setIsRenderingThumbs(true);
    try {
      const nextThumbs = {};
      for (const poster of VECTOR_POSTERS) {
        const fullCanvas = await createDailyRosterCanvas(poster.id);
        const thumbCanvas = document.createElement('canvas');
        const targetW = 360;
        const targetH = Math.round((fullCanvas.height / fullCanvas.width) * targetW);
        thumbCanvas.width = targetW;
        thumbCanvas.height = targetH;
        const tCtx = thumbCanvas.getContext('2d');
        tCtx.drawImage(fullCanvas, 0, 0, targetW, targetH);
        nextThumbs[poster.id] = thumbCanvas.toDataURL('image/jpeg', 0.82);
      }
      setPreviewThumbnails(nextThumbs);
    } finally {
      setIsRenderingThumbs(false);
    }
  };

  const openPosterPicker = async (mode = 'whatsapp') => {
    if (!isAdmin) return;
    setPosterActionMode(mode);
    setZoomedPosterId(null);
    setShowPosterPicker(true);
    await renderAllPosterPreviews();
  };

  const executeSelectedPosterAction = async (posterId = selectedPosterId, mode = posterActionMode) => {
    if (!isAdmin || isExportingPoster) return;
    setIsExportingPoster(true);
    try {
      const canvas = await createDailyRosterCanvas(posterId);
      const fileName = `Roster-${selectedDate}-${branchFilter}-${posterId}.png`;

      if (mode === 'download') {
        const link = document.createElement('a');
        link.download = fileName;
        link.href = canvas.toDataURL('image/png');
        link.click();
        setShowPosterPicker(false);
        setZoomedPosterId(null);
        showToast('Roster Photo එක Download වුණා! (Hours නැතුව)');
        return;
      }

      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], fileName, { type: 'image/png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: `${shopName} - Daily Roster (${selectedDate})`,
              text: `📅 ${shopName} - Daily Shift Roster (${selectedDate})`
            });
            setShowPosterPicker(false);
            setZoomedPosterId(null);
            showToast('WhatsApp / Share menu එක open වුණා!');
            return;
          } catch (err) {
            // fallback below
          }
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = fileName;
        link.href = url;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        const text = `📅 *${shopName.toUpperCase()} - DAILY ROSTER*\n📆 Date: *${selectedDate}*\n📍 Branch: *${branchFilter}*\n_Photo downloaded. Attach it in WhatsApp._`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
        setShowPosterPicker(false);
        setZoomedPosterId(null);
        showToast('Photo එක Save වුණා! WhatsApp එකෙන් Attach කරන්න.');
      }, 'image/png');
    } finally {
      setIsExportingPoster(false);
    }
  };

  const getIndividualMonthlyDetails = (staff) => {
    const datesInMonth = Object.keys(rosterData)
      .filter(date => date.startsWith(selectedMonth))
      .sort();

    let daysWorked = 0;
    let offDays = 0;
    let totalHours = 0;
    let totalOtHours = 0;
    const dayLogs = [];

    datesInMonth.forEach(date => {
      const shift = rosterData[date]?.[staff.id];
      if (!shift) return;

      const baseBranch = shift.branch || staff.defaultBranch || BRANCHES[0];
      const s1B = shift.s1Branch || baseBranch;
      const s2B = shift.s2Branch || s1B;

      if (shift.isOff) {
        offDays += 1;
        dayLogs.push({
          date,
          isOff: true,
          branchText: s1B,
          sessions: [],
          total: 0,
          otHours: 0
        });
        return;
      }

      const stats = getDailyStats(shift);
      if (stats.total > 0) {
        daysWorked += 1;
        totalHours += stats.total;
        totalOtHours += stats.otHours;

        const sessions = [];
        if (shift.s1In && shift.s1Out) {
          sessions.push(`S1 (${s1B}): ${formatTime12h(shift.s1In)} - ${formatTime12h(shift.s1Out)}`);
        }
        if (shift.s2In && shift.s2Out) {
          sessions.push(`S2 (${s2B}): ${formatTime12h(shift.s2In)} - ${formatTime12h(shift.s2Out)}`);
        }

        const branchText = s1B !== s2B && (shift.s2In || shift.s2Out)
          ? `${s1B} → ${s2B}`
          : s1B;

        dayLogs.push({
          date,
          isOff: false,
          branchText,
          sessions,
          total: stats.total,
          otHours: stats.otHours
        });
      }
    });

    return {
      ...staff,
      daysWorked,
      offDays,
      totalHours,
      totalOtHours,
      dayLogs
    };
  };

  const getMonthlyReport = () => {
    const sorted = sortStaffByPriority(staffList);
    return sorted.map(staff => getIndividualMonthlyDetails(staff));
  };

  const buildIndividualReportText = (detail) => {
    let txt = `📊 *${shopName.toUpperCase()} - INDIVIDUAL MONTHLY REPORT*\n`;
    txt += `👤 Staff: *${detail.name}* (${detail.role})\n`;
    txt += `📆 Month: *${selectedMonth}*\n`;
    txt += `📍 Default Branch: *${detail.defaultBranch}*\n\n`;
    txt += `✅ Worked Days: *${detail.daysWorked}*\n`;
    txt += `🔴 OFF Days: *${detail.offDays}*\n`;
    txt += `⏱️ Total Hours: *${formatHours(detail.totalHours)}*\n`;
    txt += `⚡ OT Hours: *${formatHours(detail.totalOtHours)}*\n\n`;

    if (detail.dayLogs.length === 0) {
      txt += `_No recorded entries for this month._`;
      return txt.trim();
    }

    txt += `🗓️ *Day-by-Day Log:*\n`;
    detail.dayLogs.forEach(log => {
      if (log.isOff) {
        txt += `• ${log.date} (${log.branchText}) — 🔴 OFF DAY\n`;
      } else {
        const otLabel = log.otHours > 0 ? ` | OT: ${formatHours(log.otHours)}` : '';
        txt += `• ${log.date} — *${formatHours(log.total)}*${otLabel}\n`;
        log.sessions.forEach(s => {
          txt += `   🕒 ${s}\n`;
        });
      }
    });

    return txt.trim();
  };

  const copyIndividualReportText = async (detail) => {
    if (!isAdmin) return;
    const text = buildIndividualReportText(detail);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast(`${detail.name} ගේ Monthly Report Copy වුණා!`);
    } catch (err) {
      alert('Copy කිරීමට නොහැකි විය.');
    }
  };

  const downloadIndividualReportPng = async (detail) => {
    if (!isAdmin) return;
    const poster = VECTOR_POSTERS.find(p => p.id === selectedPosterId) || VECTOR_POSTERS[0];
    const logoImg = await loadCanvasImage(shopLogo);
    const avatarImg = await loadCanvasImage(detail.photo);

    const width = 720;
    const logRowHeight = 76;
    const logsHeight = Math.max(110, detail.dayLogs.length * (logRowHeight + 10) + 24);
    const height = Math.max(1100, 390 + logsHeight + 90);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    drawDarkVectorPosterBg(ctx, width, height, poster);

    ctx.fillStyle = poster.accent;
    ctx.fillRect(0, 0, width, 12);

    let textStartX = 36;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(36, 30, 76, 76, 14);
      ctx.clip();
      ctx.drawImage(logoImg, 36, 30, 76, 76);
      ctx.restore();
      textStartX = 128;
    }

    ctx.fillStyle = poster.accent;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(shopName.toUpperCase(), textStartX, 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`INDIVIDUAL MONTHLY REPORT • ${selectedMonth}`, textStartX, 98);

    ctx.fillStyle = 'rgba(10, 14, 22, 0.9)';
    ctx.fillRect(36, 126, width - 72, 110);
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.8)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 126, width - 72, 110);

    const letter = (detail.name || '?').trim().charAt(0).toUpperCase();
    drawCircularAvatar(ctx, avatarImg, letter, 84, 181, 32, poster.accent);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(detail.name, 130, 170);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${detail.role}  •  ${detail.defaultBranch}`, 130, 206);

    const cards = [
      { label: 'WORKED DAYS', val: `${detail.daysWorked} Days`, color: '#ffffff' },
      { label: 'OFF DAYS', val: `${detail.offDays} Days`, color: '#fda4af' },
      { label: 'TOTAL HOURS', val: formatHours(detail.totalHours), color: poster.accent },
      { label: 'OT HOURS', val: formatHours(detail.totalOtHours), color: '#fcd34d' }
    ];

    const cardW = (width - 72 - 16) / 2;
    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 36 + col * (cardW + 16);
      const y = 252 + row * 82;

      ctx.fillStyle = 'rgba(4, 6, 10, 0.9)';
      ctx.fillRect(x, y, cardW, 70);
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.75)';
      ctx.strokeRect(x, y, cardW, 70);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(c.label, x + 16, y + 26);

      ctx.fillStyle = c.color;
      ctx.font = 'bold 25px sans-serif';
      ctx.fillText(c.val, x + 16, y + 56);
    });

    let y = 434;
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 23px sans-serif';
    ctx.fillText('DAY-BY-DAY ATTENDANCE LOG', 36, y);
    y += 22;

    if (detail.dayLogs.length === 0) {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('No recorded entries for this month.', 36, y + 28);
    } else {
      detail.dayLogs.forEach(log => {
        ctx.fillStyle = 'rgba(4, 6, 10, 0.88)';
        ctx.fillRect(36, y, width - 72, logRowHeight);
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.75)';
        ctx.strokeRect(36, y, width - 72, logRowHeight);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(`${log.date}  •  ${log.branchText}`, 52, y + 30);

        const subText = log.isOff
          ? 'OFF DAY'
          : (log.sessions.join('  |  ') || 'Recorded');
        ctx.fillStyle = log.isOff ? '#fda4af' : '#cbd5e1';
        ctx.font = 'bold 19px sans-serif';
        ctx.fillText(subText, 52, y + 60);

        const rightText = log.isOff
          ? 'OFF'
          : `${formatHours(log.total)}${log.otHours > 0 ? ` (+${formatHours(log.otHours)} OT)` : ''}`;
        ctx.fillStyle = log.isOff ? '#fda4af' : poster.accent;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(rightText, width - 52, y + 44);
        ctx.textAlign = 'left';

        y += logRowHeight + 10;
      });
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, height - 80);
    ctx.lineTo(width - 36, height - 80);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Developed by RUMESH DILSHAN EKANAYAKE  •  0701418815', 36, height - 38);

    const safeName = (detail.name || 'Staff').replace(/[^a-zA-Z0-9_-]/g, '_');
    const link = document.createElement('a');
    link.download = `MonthlyReport-${safeName}-${selectedMonth}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast(`${detail.name} ගේ Report PNG Download වුණා!`);
  };

  const handleExportBackup = () => {
    if (!isAdmin) return;
    const backupPayload = {
      app: 'ShopRosterManager',
      version: 1,
      exportedAt: new Date().toISOString(),
      shopName,
      shopLogo,
      bgImage,
      bgOverlay,
      selectedPosterId,
      staffList,
      rosterData
    };

    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `ShopRoster-Backup-${new Date().toISOString().split('T')[0]}.json`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Backup File එක Download වුණා!');
  };

  const handleImportBackup = (e) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!Array.isArray(parsed.staffList) || typeof parsed.rosterData !== 'object') {
          alert('වලංගු Backup file එකක් නොවේ.');
          return;
        }

        if (!confirm('දැනට ඇති Staff සහ Roster දත්ත Backup එකේ දත්ත වලින් Replace කරන්නද?')) {
          return;
        }

        const nextName = typeof parsed.shopName === 'string' && parsed.shopName.trim()
          ? parsed.shopName.trim()
          : shopName;
        const nextPoster = typeof parsed.selectedPosterId === 'string'
          ? parsed.selectedPosterId
          : selectedPosterId;

        setShopName(nextName);
        localStorage.setItem('shop_name', nextName);

        if (typeof parsed.shopLogo === 'string') {
          setShopLogo(parsed.shopLogo);
          if (parsed.shopLogo) localStorage.setItem('shop_logo', parsed.shopLogo);
          else localStorage.removeItem('shop_logo');
        }
        if (typeof parsed.bgImage === 'string') {
          setBgImage(parsed.bgImage);
          if (parsed.bgImage) localStorage.setItem('shop_bg_image', parsed.bgImage);
          else localStorage.removeItem('shop_bg_image');
        }
        if (typeof parsed.bgOverlay === 'number') {
          setBgOverlay(parsed.bgOverlay);
          localStorage.setItem('shop_bg_overlay', String(parsed.bgOverlay));
        }

        setSelectedPosterId(nextPoster);
        localStorage.setItem('shop_selected_poster', nextPoster);

        setStaffList(parsed.staffList);
        setRosterData(parsed.rosterData);
        localStorage.setItem('shop_staff_v3', JSON.stringify(parsed.staffList));
        localStorage.setItem('shop_roster_v2', JSON.stringify(parsed.rosterData));

        pushStateToCloud({
          shopName: nextName,
          selectedPosterId: nextPoster,
          staffList: parsed.staffList,
          rosterData: parsed.rosterData
        });

        showToast('Backup Data සාර්ථකව Restore & Sync වුණා!');
      } catch (err) {
        alert('Backup file එක කියවීමේදී දෝෂයක් ඇති විය.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!isAdmin || !newStaffName.trim()) return;
    const nextStaff = [
      ...staffList,
      {
        id: Date.now().toString(),
        name: newStaffName.trim(),
        role: newStaffRole,
        defaultBranch: newStaffBranch,
        photo: newStaffPhoto
      }
    ];
    setStaffList(nextStaff);
    setNewStaffName('');
    setNewStaffRole('Staff');
    setNewStaffPhoto('');
    pushStateToCloud({ staffList: nextStaff });
    showToast('සේවකයා Add & Sync කළා!');
  };

  const handleDeleteStaff = (id) => {
    if (!isAdmin) return;
    if (confirm('මෙම සේවකයා ඉවත් කරන්නද?')) {
      const nextStaff = staffList.filter(s => s.id !== id);
      setStaffList(nextStaff);
      if (editingStaffId === id) setEditingStaffId(null);
      if (reportStaffId === id) setReportStaffId('all');
      pushStateToCloud({ staffList: nextStaff });
    }
  };

  const filteredStaff = sortStaffByPriority(
    staffList.filter(staff => {
      if (branchFilter === 'All') return true;
      const shift = getShift(staff);
      const s1B = shift.s1Branch || shift.branch || staff.defaultBranch;
      const s2B = shift.s2Branch || s1B;
      if (shift.isOff) return s1B === branchFilter;
      return s1B === branchFilter || (Boolean(shift.s2In || shift.s2Out) && s2B === branchFilter) || s2B === branchFilter;
    })
  );

  const zoomedPosterObj = zoomedPosterId
    ? VECTOR_POSTERS.find(p => p.id === zoomedPosterId)
    : null;

  const selectedSingleStaff = reportStaffId !== 'all'
    ? staffList.find(s => s.id === reportStaffId)
    : null;

  const individualDetail = selectedSingleStaff
    ? getIndividualMonthlyDetails(selectedSingleStaff)
    : null;

  const syncBadge = {
    live: { label: 'LIVE SYNC', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
    syncing: { label: 'SYNCING...', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
    connecting: { label: 'CONNECTING', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
    error: { label: 'SYNC ERROR', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' }
  }[syncState] || { label: 'LIVE SYNC', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-sm bg-slate-900/95 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="text-center space-y-2">
            {shopLogo ? (
              <img
                src={shopLogo}
                alt="Shop Logo"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/60 mx-auto shadow"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                <Lock className="w-7 h-7" />
              </div>
            )}
            <h1 className="text-lg font-bold text-white">{shopName}</h1>
            <p className="text-xs text-slate-400">
              Admin හෝ Viewer Password එක ඇතුළත් කර Login වන්න
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-3">
            <div>
              <label className="text-xs text-slate-300 block mb-1">Password</label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (loginError) setLoginError('');
                }}
                placeholder="Enter password"
                className="w-full bg-slate-800 text-white text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 font-medium">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-lg"
            >
              Login
            </button>
          </form>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 text-[11px] text-slate-400 space-y-1">
            <p>• <span className="text-emerald-300 font-semibold">Admin</span> (Default: <span className="font-mono">1234</span>): Edit, Staff, Reports & Settings</p>
            <p>• <span className="text-sky-300 font-semibold">Viewer</span> (Default: <span className="font-mono">0000</span>): Roster & Report View Only (Hours Hidden)</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-28 font-sans relative">
      {bgImage && (
        <div
          className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none"
          style={{ backgroundImage: `url(${bgImage})` }}
        >
          <div
            className="absolute inset-0 bg-slate-950 transition-opacity"
            style={{ opacity: bgOverlay / 100 }}
          />
        </div>
      )}

      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800/90 sticky top-0 z-20 px-4 py-2.5 flex items-center justify-between shadow-md gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <label className={`relative group shrink-0 ${isAdmin ? 'cursor-pointer' : 'cursor-default'}`} title={isAdmin ? 'Logo එක වෙනස් කරන්න' : shopName}>
            {shopLogo ? (
              <img
                src={shopLogo}
                alt="Shop Logo"
                className="w-11 h-11 rounded-xl object-cover border-2 border-emerald-500/60 shadow-md"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-slate-800 border-2 border-dashed border-emerald-500/50 flex flex-col items-center justify-center text-emerald-400">
                <Store className="w-5 h-5" />
                {isAdmin && <span className="text-[8px] font-bold mt-0.5">+ LOGO</span>}
              </div>
            )}
            {isAdmin && (
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            )}
          </label>

          <div className="min-w-0">
            <h1 className="text-base font-bold text-emerald-400 leading-tight truncate">{shopName}</h1>
            <p className="text-[11px] text-slate-400 truncate">Dhalugama • Kelaniya • Jude Place</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold ${
              isAdmin
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
            }`}>
              {isAdmin ? 'ADMIN' : 'VIEW ONLY'}
            </span>
            <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold flex items-center gap-1 ${syncBadge.cls}`}>
              <Cloud className="w-2.5 h-2.5" />
              {syncBadge.label}
            </span>
            <button
              type="button"
              onClick={handleLockApp}
              className="text-[9px] px-2 py-0.5 rounded-full border border-slate-700 bg-slate-800 text-slate-300 hover:text-white font-bold flex items-center gap-1"
              title="Lock / Switch User"
            >
              <Lock className="w-2.5 h-2.5 text-amber-400" />
              Lock
            </button>
          </div>
          <span className="text-[9px] text-slate-400 font-medium">5:30 AM - 9:00 PM</span>
        </div>
      </header>

      {statusMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 bg-emerald-500 text-slate-950 text-xs font-bold px-4 py-2 rounded-full shadow-xl">
          {statusMsg}
        </div>
      )}

      {showPosterPicker && isAdmin && (
        <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  Roster Applied Dark Posters 10 (බලලා Select කරන්න)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPosterPicker(false);
                  setZoomedPosterId(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-4 pt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setPosterActionMode('whatsapp')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border ${
                  posterActionMode === 'whatsapp'
                    ? 'bg-[#25D366] text-slate-950 border-[#25D366]'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                WhatsApp Send
              </button>
              <button
                type="button"
                onClick={() => setPosterActionMode('download')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border ${
                  posterActionMode === 'download'
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                Download PNG
              </button>
            </div>

            {isRenderingThumbs ? (
              <div className="p-10 text-center text-xs text-slate-300 flex-1 flex flex-col items-center justify-center gap-2">
                <Sparkles className="w-6 h-6 text-emerald-400 animate-spin" />
                <span>Daily Roster එක Dark Posters 10ට Apply කරමින් පවතී...</span>
              </div>
            ) : zoomedPosterObj ? (
              <div className="p-4 overflow-y-auto flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setZoomedPosterId(null)}
                    className="text-xs font-bold text-emerald-400 hover:underline"
                  >
                    ← Posters 10 ට ආපසු යන්න
                  </button>
                  <span className="text-xs font-bold text-white">{zoomedPosterObj.label}</span>
                </div>
                <div className="rounded-xl overflow-hidden border-2 border-emerald-400 bg-black">
                  {previewThumbnails[zoomedPosterObj.id] && (
                    <img
                      src={previewThumbnails[zoomedPosterObj.id]}
                      alt={zoomedPosterObj.label}
                      className="w-full h-auto block"
                    />
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3 overflow-y-auto grid grid-cols-2 gap-3 flex-1">
                {VECTOR_POSTERS.map((poster) => {
                  const isSelected = selectedPosterId === poster.id;
                  const thumbSrc = previewThumbnails[poster.id];

                  return (
                    <div
                      key={poster.id}
                      onClick={() => setSelectedPosterId(poster.id)}
                      className={`rounded-xl border-2 overflow-hidden cursor-pointer transition-all bg-slate-950 flex flex-col ${
                        isSelected
                          ? 'border-emerald-400 ring-2 ring-emerald-400/30 scale-[1.01]'
                          : 'border-slate-700/70 opacity-90 hover:opacity-100'
                      }`}
                    >
                      <div className="relative bg-black aspect-[9/16] w-full overflow-hidden">
                        {thumbSrc ? (
                          <img
                            src={thumbSrc}
                            alt={poster.label}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div
                            style={{
                              background: `linear-gradient(155deg, ${poster.bgStart} 0%, ${poster.bgMid} 55%, ${poster.bgEnd} 100%)`
                            }}
                            className="w-full h-full flex items-center justify-center text-[11px] text-slate-300"
                          >
                            {poster.label}
                          </div>
                        )}

                        {isSelected && (
                          <span className="absolute top-2 left-2 text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-500 text-slate-950 shadow">
                            SELECTED
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPosterId(poster.id);
                            setZoomedPosterId(poster.id);
                          }}
                          className="absolute bottom-2 right-2 bg-slate-900/90 hover:bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded-lg border border-slate-600 flex items-center gap-1 shadow"
                        >
                          <Eye className="w-3 h-3 text-emerald-400" />
                          View
                        </button>
                      </div>

                      <div className="px-2.5 py-2 bg-slate-900 flex items-center justify-between gap-1">
                        <span className="text-[11px] font-bold text-white truncate">{poster.label}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: poster.accent }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="p-3.5 border-t border-slate-800 bg-slate-950/80 space-y-2">
              <div className="text-[11px] text-slate-300 flex items-center justify-between px-1">
                <span>තෝරාගත් Poster:</span>
                <span className="font-bold text-emerald-400">
                  {VECTOR_POSTERS.find(p => p.id === selectedPosterId)?.label}
                </span>
              </div>
              <button
                type="button"
                disabled={isExportingPoster || isRenderingThumbs}
                onClick={() => executeSelectedPosterAction(selectedPosterId, posterActionMode)}
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] disabled:opacity-60 text-slate-950 font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg"
              >
                {posterActionMode === 'download' ? (
                  <>
                    <Download className="w-4 h-4" />
                    {isExportingPoster ? 'Downloading...' : 'Selected Poster Download කරන්න'}
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    {isExportingPoster ? 'Sending...' : 'Selected Poster WhatsApp එකට Send කරන්න'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="p-4 max-w-lg mx-auto relative z-10">
        {activeTab === 'roster' && (
          <div className="space-y-4">
            <div className="bg-slate-900/85 backdrop-blur-md p-3.5 rounded-xl border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2 shrink-0">
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  දිනය:
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-slate-800 text-white text-sm px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={copyPreviousDayRoster}
                  className="w-full bg-slate-800/90 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Copy className="w-3.5 h-3.5" />
                  ඊයේ Roster එක ({getPreviousDateStr(selectedDate)}) Copy කරන්න
                </button>
              )}

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {['All', ...BRANCHES].map(b => (
                  <button
                    key={b}
                    onClick={() => setBranchFilter(b)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all ${
                      branchFilter === b
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800/90 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>

              {isAdmin && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openPosterPicker('download')}
                      className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 font-bold py-2.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      10 Posters (Save)
                    </button>
                    <button
                      type="button"
                      onClick={() => openPosterPicker('whatsapp')}
                      className="bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold py-2.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
                    >
                      <Share2 className="w-4 h-4" />
                      10 Posters (WA)
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={copyRosterWhatsAppText}
                      className="bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Copy className="w-3.5 h-3.5 text-emerald-400" />
                      Copy WA Text
                    </button>
                    <button
                      type="button"
                      onClick={shareRosterWhatsAppText}
                      className="bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/30 font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Send WA Text
                    </button>
                  </div>
                </>
              )}
            </div>

            {filteredStaff.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm bg-slate-900/70 backdrop-blur-md rounded-xl p-4">
                මෙම Branch එකට සේවකයන් නොමැත. {isAdmin ? '"Staff" ටැබ් එකෙන් සේවකයන් ඇතුළත් කරන්න.' : ''}
              </div>
            ) : (
              filteredStaff.map(staff => {
                const shift = getShift(staff);
                const stats = getDailyStats(shift);
                const isSplitBranch = !shift.isOff && shift.s1Branch !== shift.s2Branch && (shift.s2In || shift.s2Out);

                return (
                  <div key={staff.id} className={`bg-slate-900/85 backdrop-blur-md rounded-xl border p-4 transition-all ${shift.isOff ? 'border-rose-900/50 opacity-80' : 'border-slate-800/80'}`}>
                    <div className="flex justify-between items-start mb-2.5 gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <StaffAvatar staff={staff} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-bold text-base text-white truncate">{staff.name}</h3>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs text-emerald-300 font-medium">{staff.role}</span>
                            {isSplitBranch && (
                              <span className="text-[10px] bg-amber-500/15 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30">
                                {shift.s1Branch} → {shift.s2Branch}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        {shift.isOff ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400">OFF DAY</span>
                        ) : isAdmin ? (
                          <div className="space-y-0.5">
                            <div className="text-sm font-bold text-emerald-400">මුළු: {formatHours(stats.total)}</div>
                            {stats.otHours > 0 && (
                              <div className="text-[10px] font-semibold text-amber-300">OT: {formatHours(stats.otHours)}</div>
                            )}
                          </div>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300">
                            ACTIVE
                          </span>
                        )}
                      </div>
                    </div>

                    {isAdmin ? (
                      <>
                        <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
                          <button
                            onClick={() => applyPreset(staff, 'full')}
                            className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700 whitespace-nowrap"
                          >
                            Full (5:30 AM - 9:00 PM)
                          </button>
                          <button
                            onClick={() => applyPreset(staff, 'split3')}
                            className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700 whitespace-nowrap"
                          >
                            3h Break Shift
                          </button>
                          <button
                            onClick={() => applyPreset(staff, 'off')}
                            className="text-[11px] bg-rose-950/70 hover:bg-rose-900/70 text-rose-300 px-2.5 py-1 rounded-md border border-rose-800/50 whitespace-nowrap"
                          >
                            Mark Off
                          </button>
                        </div>

                        {!shift.isOff && (
                          <div className="space-y-2.5">
                            <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] text-slate-300 font-medium">Session 1 (උදේ වරුව)</span>
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-emerald-400" />
                                  <select
                                    value={shift.s1Branch}
                                    onChange={(e) => updateShift(staff, 's1Branch', e.target.value)}
                                    className="bg-slate-800 text-emerald-300 text-[11px] font-semibold px-2 py-1 rounded border border-slate-700 focus:outline-none"
                                  >
                                    {BRANCHES.map(b => (
                                      <option key={b} value={b}>{b}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-2">
                                <Time12Picker
                                  label="Shift On (In)"
                                  value24={shift.s1In}
                                  onChange24={(val) => updateShift(staff, 's1In', val)}
                                />
                                <Time12Picker
                                  label="Shift Off (Out)"
                                  value24={shift.s1Out}
                                  onChange24={(val) => updateShift(staff, 's1Out', val)}
                                />
                              </div>
                            </div>

                            <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 space-y-2">
                              <div className="flex justify-between items-center gap-2 flex-wrap">
                                <span className="text-[11px] text-slate-300 font-medium flex items-center gap-1">
                                  <Coffee className="w-3 h-3 text-amber-400" />
                                  Session 2 (Break පසු)
                                </span>

                                <div className="flex items-center gap-2">
                                  {stats.breakHours > 0 && (
                                    <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                                      Break: {formatHours(stats.breakHours)}
                                    </span>
                                  )}
                                  <div className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-emerald-400" />
                                    <select
                                      value={shift.s2Branch}
                                      onChange={(e) => updateShift(staff, 's2Branch', e.target.value)}
                                      className="bg-slate-800 text-emerald-300 text-[11px] font-semibold px-2 py-1 rounded border border-slate-700 focus:outline-none"
                                    >
                                      {BRANCHES.map(b => (
                                        <option key={b} value={b}>{b}</option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-2">
                                <Time12Picker
                                  label="Re-Start (In)"
                                  value24={shift.s2In}
                                  onChange24={(val) => updateShift(staff, 's2In', val)}
                                />
                                <Time12Picker
                                  label="Final Off (Out)"
                                  value24={shift.s2Out}
                                  onChange24={(val) => updateShift(staff, 's2Out', val)}
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="bg-slate-950/65 p-2.5 rounded-lg border border-slate-800/80 text-xs space-y-1">
                        {shift.isOff ? (
                          <p className="text-rose-400 font-semibold">OFF DAY ({shift.s1Branch})</p>
                        ) : (
                          <>
                            {shift.s1In && shift.s1Out && (
                              <p className="text-slate-200">
                                Session 1 ({shift.s1Branch}): <span className="font-semibold text-emerald-300">{formatTime12h(shift.s1In)} - {formatTime12h(shift.s1Out)}</span>
                              </p>
                            )}
                            {shift.s2In && shift.s2Out && (
                              <p className="text-slate-200">
                                Session 2 ({shift.s2Branch}): <span className="font-semibold text-amber-300">{formatTime12h(shift.s2In)} - {formatTime12h(shift.s2Out)}</span>
                              </p>
                            )}
                            {!shift.s1In && !shift.s1Out && !shift.s2In && !shift.s2Out && (
                              <p className="text-slate-400">Shift Not Assigned ({shift.s1Branch})</p>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'report' && (
          <div className="space-y-4">
            <div className="bg-slate-900/85 backdrop-blur-md p-3.5 rounded-xl border border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">මාසය තෝරන්න:</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-slate-800 text-white text-sm px-3 py-1.5 rounded-lg border border-slate-700"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1.5 mb-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  සේවකයා තෝරන්න (වෙනම Monthly Report සඳහා):
                </label>
                <select
                  value={reportStaffId}
                  onChange={(e) => setReportStaffId(e.target.value)}
                  className="w-full bg-slate-800 text-white text-sm px-3 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">All Staff (සියලුම සේවකයන්)</option>
                  {sortStaffByPriority(staffList).map(s => (
                    <option key={s.id} value={s.id}>{s.name} — {s.role}</option>
                  ))}
                </select>
              </div>

              <p className="text-[11px] text-emerald-300/90">
                {isAdmin
                  ? `Admin View • OT threshold: ${NORMAL_WORK_HOURS}h/day.`
                  : 'Viewer Read-Only View • Total & OT Hours Hidden.'}
              </p>
            </div>

            {individualDetail ? (
              <div className="space-y-3">
                <div className="bg-slate-900/90 backdrop-blur-md p-4 rounded-xl border border-emerald-500/40 space-y-3">
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-800 gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <StaffAvatar staff={individualDetail} size="lg" />
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-white truncate">{individualDetail.name}</h3>
                        <p className="text-xs text-slate-400 truncate">
                          {individualDetail.role} • <span className="text-emerald-400">{individualDetail.defaultBranch}</span>
                        </p>
                      </div>
                    </div>
                    <span className="bg-emerald-500/15 text-emerald-300 text-xs font-bold px-2.5 py-1 rounded-full shrink-0">
                      {selectedMonth}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-slate-950/75 p-2.5 rounded-lg">
                      <p className="text-[11px] text-slate-400">වැඩ කළ දවස්</p>
                      <p className="text-sm font-bold text-white mt-0.5">{individualDetail.daysWorked} Days</p>
                    </div>
                    <div className="bg-slate-950/75 p-2.5 rounded-lg">
                      <p className="text-[11px] text-slate-400">OFF දවස්</p>
                      <p className="text-sm font-bold text-rose-400 mt-0.5">{individualDetail.offDays} Days</p>
                    </div>
                    {isAdmin && (
                      <>
                        <div className="bg-slate-950/75 p-2.5 rounded-lg">
                          <p className="text-[11px] text-slate-400">මාසික මුළු පැය</p>
                          <p className="text-sm font-bold text-emerald-400 mt-0.5">{formatHours(individualDetail.totalHours)}</p>
                        </div>
                        <div className="bg-slate-950/75 p-2.5 rounded-lg">
                          <p className="text-[11px] text-slate-400">අතිරේක පැය (OT)</p>
                          <p className="text-sm font-bold text-amber-300 mt-0.5">{formatHours(individualDetail.totalOtHours)}</p>
                        </div>
                      </>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => copyIndividualReportText(individualDetail)}
                        className="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy Report
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadIndividualReportPng(individualDetail)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Save PNG
                      </button>
                    </div>
                  )}
                </div>

                <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-2.5">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide">
                    දිනෙන් දින විස්තරය ({individualDetail.dayLogs.length})
                  </h4>

                  {individualDetail.dayLogs.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      මෙම මාසය සඳහා {individualDetail.name} ගේ Shift දත්ත හමු නොවුණි.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {individualDetail.dayLogs.map(log => (
                        <div
                          key={log.date}
                          className="bg-slate-950/75 p-3 rounded-lg border border-slate-800/90 flex justify-between items-start gap-2"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-white">{log.date}</span>
                              <span className="text-[10px] bg-slate-800 text-emerald-300 px-2 py-0.5 rounded">
                                {log.branchText}
                              </span>
                            </div>
                            {log.isOff ? (
                              <span className="text-xs font-semibold text-rose-400">OFF DAY</span>
                            ) : (
                              <div className="space-y-0.5">
                                {log.sessions.map((s, i) => (
                                  <p key={i} className="text-[11px] text-slate-300">{s}</p>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            {log.isOff ? (
                              <span className="text-xs font-bold text-rose-400">OFF</span>
                            ) : isAdmin ? (
                              <>
                                <div className="text-xs font-bold text-emerald-400">{formatHours(log.total)}</div>
                                {log.otHours > 0 && (
                                  <div className="text-[10px] font-semibold text-amber-300">
                                    +{formatHours(log.otHours)} OT
                                  </div>
                                )}
                              </>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-300">WORKED</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {getMonthlyReport().map(item => (
                  <div key={item.id} className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80">
                    <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800 gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <StaffAvatar staff={item} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-bold text-white truncate">{item.name}</h3>
                          <p className="text-xs text-slate-400 truncate">
                            {item.role} • <span className="text-emerald-400">{item.defaultBranch}</span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReportStaffId(item.id)}
                        className="bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold px-2.5 py-1 rounded-lg shrink-0"
                      >
                        වෙනම බලන්න
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-slate-950/70 p-2.5 rounded-lg">
                        <p className="text-[11px] text-slate-400">වැඩ කළ දවස්</p>
                        <p className="text-sm font-bold text-white mt-0.5">{item.daysWorked} Days</p>
                      </div>
                      <div className="bg-slate-950/70 p-2.5 rounded-lg">
                        <p className="text-[11px] text-slate-400">OFF දවස්</p>
                        <p className="text-sm font-bold text-rose-400 mt-0.5">{item.offDays} Days</p>
                      </div>
                      {isAdmin && (
                        <>
                          <div className="bg-slate-950/70 p-2.5 rounded-lg">
                            <p className="text-[11px] text-slate-400">මාසික මුළු පැය</p>
                            <p className="text-sm font-bold text-emerald-400 mt-0.5">{formatHours(item.totalHours)}</p>
                          </div>
                          <div className="bg-slate-950/70 p-2.5 rounded-lg">
                            <p className="text-[11px] text-slate-400">අතිරේක පැය (OT)</p>
                            <p className="text-sm font-bold text-amber-300 mt-0.5">{formatHours(item.totalOtHours)}</p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'staff' && (
          <div className="space-y-4">
            {isAdmin && (
              <form onSubmit={handleAddStaff} className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
                <h2 className="text-sm font-bold text-white">අලුත් සේවකයෙක් ඇතුළත් කරන්න</h2>

                <div className="flex items-center gap-3 pt-1">
                  <label className="relative cursor-pointer shrink-0" title="සේවකයාගේ Photo එක තෝරන්න">
                    {newStaffPhoto ? (
                      <img
                        src={newStaffPhoto}
                        alt="New Staff"
                        className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500 shadow"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-dashed border-emerald-500/50 flex flex-col items-center justify-center text-emerald-400">
                        <Camera className="w-5 h-5" />
                        <span className="text-[8px] font-bold mt-0.5">PHOTO</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleNewStaffPhoto}
                      className="hidden"
                    />
                  </label>

                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-200">Round Staff Photo</p>
                    <p className="text-[11px] text-slate-400">නම ළඟින් රවුමට පෙන්වීමට Photo එකක් තෝරන්න.</p>
                    {newStaffPhoto && (
                      <button
                        type="button"
                        onClick={() => setNewStaffPhoto('')}
                        className="text-[11px] text-rose-400 mt-0.5 underline"
                      >
                        Photo ඉවත් කරන්න
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="නම (උදා: කසුන්)"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  className="w-full bg-slate-800 text-white text-sm px-3 py-2 rounded-lg border border-slate-700"
                  required
                />

                <div>
                  <label className="text-xs text-slate-400 block mb-1">තනතුර (Role) තෝරන්න:</label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="w-full bg-slate-800 text-white text-sm px-3 py-2 rounded-lg border border-slate-700"
                  >
                    {ROLES.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">ප්‍රධාන Branch එක තෝරන්න:</label>
                  <select
                    value={newStaffBranch}
                    onChange={(e) => setNewStaffBranch(e.target.value)}
                    className="w-full bg-slate-800 text-white text-sm px-3 py-2 rounded-lg border border-slate-700"
                  >
                    {BRANCHES.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 rounded-lg text-sm flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Staff
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              {sortStaffByPriority(staffList).map(staff => {
                const isEditing = isAdmin && editingStaffId === staff.id;

                if (isEditing) {
                  return (
                    <div key={staff.id} className="bg-slate-900/95 backdrop-blur-md p-4 rounded-xl border border-emerald-500/50 space-y-3 shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-400 uppercase">Edit Staff Details</span>
                        <button
                          type="button"
                          onClick={() => setEditingStaffId(null)}
                          className="text-slate-400 hover:text-white text-xs flex items-center gap-1"
                        >
                          <X className="w-4 h-4" /> Cancel
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="relative cursor-pointer shrink-0" title="Photo වෙනස් කරන්න">
                          {editPhoto ? (
                            <img
                              src={editPhoto}
                              alt={editName}
                              className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-dashed border-emerald-500/50 flex flex-col items-center justify-center text-emerald-400">
                              <Camera className="w-5 h-5" />
                              <span className="text-[8px] font-bold mt-0.5">PHOTO</span>
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleEditStaffPhoto}
                            className="hidden"
                          />
                        </label>
                        <div className="flex-1 space-y-1">
                          <p className="text-xs text-slate-300">Photo වෙනස් කිරීමට රවුම ඔබන්න</p>
                          {editPhoto && (
                            <button
                              type="button"
                              onClick={() => setEditPhoto('')}
                              className="text-[11px] text-rose-400 underline"
                            >
                              Photo ඉවත් කරන්න
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">නම:</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-800 text-white text-sm px-3 py-2 rounded-lg border border-slate-700"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">තනතුර:</label>
                          <select
                            value={editRole}
                            onChange={(e) => setEditRole(e.target.value)}
                            className="w-full bg-slate-800 text-white text-xs px-2.5 py-2 rounded-lg border border-slate-700"
                          >
                            {ROLES.map(r => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">Branch:</label>
                          <select
                            value={editBranch}
                            onChange={(e) => setEditBranch(e.target.value)}
                            className="w-full bg-slate-800 text-white text-xs px-2.5 py-2 rounded-lg border border-slate-700"
                          >
                            {BRANCHES.map(b => (
                              <option key={b} value={b}>{b}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => saveEditStaff(staff.id)}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" /> Save Changes
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={staff.id} className="bg-slate-900/85 backdrop-blur-md p-3.5 rounded-xl border border-slate-800/80 flex justify-between items-center gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <StaffAvatar staff={staff} size="md" />
                      <div className="min-w-0">
                        <h4 className="font-semibold text-sm text-white truncate">{staff.name}</h4>
                        <p className="text-xs text-slate-400 truncate">
                          <span className="text-emerald-300 font-medium">{staff.role}</span> • <span className="text-emerald-400">{staff.defaultBranch}</span>
                        </p>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditStaff(staff)}
                          className="text-emerald-400 hover:bg-emerald-500/10 p-2 rounded-lg"
                          title="Edit Details"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStaff(staff.id)}
                          className="text-rose-400 hover:bg-rose-500/10 p-2 rounded-lg"
                          title="Delete Staff"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'settings' && isAdmin && (
          <div className="space-y-4">
            <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                Admin & Viewer Passwords
              </h2>
              <p className="text-xs text-slate-400">
                Admin (Edit) සහ Viewer (View Only) සඳහා වෙනම passwords සකසන්න (Default Admin: <span className="font-mono text-emerald-300">1234</span>, Default Viewer: <span className="font-mono text-sky-300">0000</span>).
              </p>
              <input
                type="password"
                value={newAdminPassInput}
                onChange={(e) => setNewAdminPassInput(e.target.value)}
                placeholder="New Admin Password (min 4 chars)"
                className="w-full bg-slate-800 text-white text-xs px-3 py-2 rounded-lg border border-slate-700"
              />
              <input
                type="password"
                value={newViewerPassInput}
                onChange={(e) => setNewViewerPassInput(e.target.value)}
                placeholder="New Viewer Password (min 4 chars)"
                className="w-full bg-slate-800 text-white text-xs px-3 py-2 rounded-lg border border-slate-700"
              />
              <button
                type="button"
                onClick={handleSavePasswords}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-lg text-xs"
              >
                Save Passwords
              </button>
            </div>

            <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-emerald-500/35 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-emerald-400" />
                  Multi-Phone Live Cloud Sync
                </h2>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${syncBadge.cls}`}>
                  {syncBadge.label}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                හැම phone එකකම එකම <b>Sync Room Code</b> එක තියෙනකල් Staff, Daily Roster සහ Passwords හැම phone එකකම එකවර update වෙනවා.
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={syncRoomInput}
                  onChange={(e) => setSyncRoomInput(e.target.value)}
                  placeholder="shop-roster-main"
                  className="flex-1 bg-slate-800 text-white text-xs font-mono px-3 py-2 rounded-lg border border-slate-700"
                />
                <button
                  type="button"
                  onClick={handleApplySyncRoom}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-lg text-xs"
                >
                  Connect
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  pushStateToCloud();
                  showToast('Cloud වෙත Force Sync කළා!');
                }}
                className="w-full bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Force Sync Now
              </button>
            </div>

            <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-emerald-400" />
                Backup & Restore Data
              </h2>
              <p className="text-xs text-slate-400">
                සියලුම Staff, Roster, Logo සහ Background දත්ත Backup file එකක් ලෙස save කර වෙනත් device එකකට restore කරන්න.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  Export Backup
                </button>

                <label className="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-bold py-2.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  Import Backup
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-400" />
                Shop Logo & Name (උඩ Logo Bar එක)
              </h2>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Shop එකේ නම:</label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => {
                    setShopName(e.target.value);
                    pushStateToCloud({ shopName: e.target.value });
                  }}
                  placeholder="Shop Name"
                  className="w-full bg-slate-800 text-white text-sm px-3 py-2 rounded-lg border border-slate-700"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                {shopLogo ? (
                  <img
                    src={shopLogo}
                    alt="Preview"
                    className="w-14 h-14 rounded-xl object-cover border border-emerald-500/50 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-slate-800 border border-dashed border-slate-600 flex items-center justify-center text-slate-500 shrink-0">
                    <Store className="w-6 h-6" />
                  </div>
                )}

                <div className="flex-1 flex gap-2">
                  <label className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-3 rounded-lg text-xs text-center cursor-pointer flex items-center justify-center gap-1.5">
                    <ImageIcon className="w-4 h-4" />
                    {shopLogo ? 'Logo වෙනස් කරන්න' : 'Logo Photo දාන්න'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>

                  {shopLogo && (
                    <button
                      onClick={removeShopLogo}
                      className="bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Default Black Vector Poster (10 Styles)
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {VECTOR_POSTERS.map(poster => (
                  <button
                    key={poster.id}
                    type="button"
                    onClick={() => {
                      setSelectedPosterId(poster.id);
                      pushStateToCloud({ selectedPosterId: poster.id });
                    }}
                    className={`py-2 px-2.5 rounded-lg text-xs font-bold border text-left transition-all ${
                      selectedPosterId === poster.id
                        ? 'bg-slate-800 text-white border-emerald-400'
                        : 'bg-slate-950/70 text-slate-300 border-slate-800'
                    }`}
                  >
                    {poster.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                App Background Photo (Wallpaper)
              </h2>
              <p className="text-xs text-slate-400">
                ඔයාගේ Gallery එකෙන් කැමති Photo එකක් App එකේ Background එකට දාන්න පුළුවන්.
              </p>

              <div className="flex gap-2">
                <label className="flex-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 font-semibold py-2.5 px-3 rounded-lg text-xs text-center cursor-pointer flex items-center justify-center gap-1.5">
                  <ImageIcon className="w-4 h-4" />
                  {bgImage ? 'Background වෙනස් කරන්න' : 'Background Photo තෝරන්න'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBgUpload}
                    className="hidden"
                  />
                </label>

                {bgImage && (
                  <button
                    onClick={removeBgImage}
                    className="bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1"
                  >
                    <X className="w-4 h-4" /> Remove
                  </button>
                )}
              </div>

              {bgImage && (
                <div className="pt-2 space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Background අඳුරු ගතිය (Darkness):</span>
                    <span className="font-bold text-emerald-400">{bgOverlay}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="95"
                    value={bgOverlay}
                    onChange={(e) => setBgOverlay(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              )}
            </div>

            <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-md p-5 rounded-xl border border-emerald-500/30 text-center space-y-2 shadow-lg">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 mb-1">
                <Code2 className="w-5 h-5" />
              </div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Developed By</p>
              <h3 className="text-base font-bold text-white tracking-wide">RUMESH DILSHAN EKANAYAKE</h3>
              <div className="pt-1">
                <a
                  href="tel:0701418815"
                  className="inline-flex items-center gap-2 bg-slate-950/80 hover:bg-slate-950 text-emerald-400 font-semibold text-sm px-4 py-2 rounded-full border border-slate-700"
                >
                  <Phone className="w-4 h-4" />
                  0701418815
                </a>
              </div>
            </div>
          </div>
        )}

        <footer className="mt-8 pt-4 border-t border-slate-800/80 text-center text-[11px] text-slate-400 space-y-0.5">
          <p>Developed by <span className="text-slate-200 font-semibold">RUMESH DILSHAN EKANAYAKE</span></p>
          <p>Contact: <a href="tel:0701418815" className="text-emerald-400 font-medium">0701418815</a></p>
        </footer>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-md border-t border-slate-800/80 flex justify-around py-2 z-20">
        <button
          onClick={() => setActiveTab('roster')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg ${activeTab === 'roster' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[10px] font-medium">Daily Roster</span>
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg ${activeTab === 'report' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-medium">Monthly Report</span>
        </button>
        <button
          onClick={() => setActiveTab('staff')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg ${activeTab === 'staff' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-medium">Staff</span>
        </button>
        {isAdmin && (
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg ${activeTab === 'settings' ? 'text-emerald-400' : 'text-slate-400'}`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-medium">Settings</span>
          </button>
        )}
      </nav>
    </div>
  );
}

