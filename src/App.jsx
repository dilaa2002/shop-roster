import React, { useState, useEffect } from 'react';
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
  Upload
} from 'lucide-react';

const BRANCHES = ['Dhalugama', 'Kelaniya', 'Jude Place'];
const ROLES = ['Supervisor', 'Cashier', 'Staff', 'Training'];
const NORMAL_WORK_HOURS = 8; // Standard daily hours before OT calculation

// Convert 24h "HH:MM" -> { h12: "05", min: "30", period: "AM" }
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

// Convert { h12, min, period } -> 24h "HH:MM"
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

// Get previous calendar date string "YYYY-MM-DD"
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

// 12-Hour AM/PM Picker Component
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
        {/* Hour 01-12 */}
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

        {/* Minute 00-59 */}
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

        {/* AM / PM */}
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
  const [activeTab, setActiveTab] = useState('roster'); // roster, report, staff, settings
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [branchFilter, setBranchFilter] = useState('All');
  const [statusMsg, setStatusMsg] = useState('');

  // Shop Name & Custom Logo
  const [shopName, setShopName] = useState(() => {
    return localStorage.getItem('shop_name') || 'Shop Roster Manager';
  });
  const [shopLogo, setShopLogo] = useState(() => {
    return localStorage.getItem('shop_logo') || '';
  });

  // Custom Background Photo & Overlay Dimness
  const [bgImage, setBgImage] = useState(() => {
    return localStorage.getItem('shop_bg_image') || '';
  });
  const [bgOverlay, setBgOverlay] = useState(() => {
    return Number(localStorage.getItem('shop_bg_overlay')) || 75;
  });

  // Staff List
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

  // Add Staff Form State
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Staff');
  const [newStaffBranch, setNewStaffBranch] = useState(BRANCHES[0]);
  const [newStaffPhoto, setNewStaffPhoto] = useState('');

  // Edit Staff State
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('Staff');
  const [editBranch, setEditBranch] = useState(BRANCHES[0]);
  const [editPhoto, setEditPhoto] = useState('');

  // Roster Data
  const [rosterData, setRosterData] = useState(() => {
    const saved = localStorage.getItem('shop_roster_v2');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('shop_name', shopName);
  }, [shopName]);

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

  const showToast = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  // Priority helper: Supervisor (1st), Cashier (2nd), Others (3rd)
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

  // Compress any image file to DataURL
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

  // Handle New Staff Photo selection
  const handleNewStaffPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 240, 0.75, (dataUrl) => {
      setNewStaffPhoto(dataUrl);
    });
  };

  // Handle Edit Staff Photo selection
  const handleEditStaffPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 240, 0.75, (dataUrl) => {
      setEditPhoto(dataUrl);
    });
  };

  // Start Editing a Staff member
  const startEditStaff = (staff) => {
    setEditingStaffId(staff.id);
    setEditName(staff.name);
    setEditRole(ROLES.includes(staff.role) ? staff.role : (staff.role || 'Staff'));
    setEditBranch(BRANCHES.includes(staff.defaultBranch) ? staff.defaultBranch : BRANCHES[0]);
    setEditPhoto(staff.photo || '');
  };

  // Save Edited Staff member
  const saveEditStaff = (staffId) => {
    if (!editName.trim()) {
      alert('සේවකයාගේ නම ඇතුළත් කරන්න.');
      return;
    }
    setStaffList(prev =>
      prev.map(s =>
        s.id === staffId
          ? {
              ...s,
              name: editName.trim(),
              role: editRole,
              defaultBranch: editBranch,
              photo: editPhoto
            }
          : s
      )
    );
    setEditingStaffId(null);
    showToast('Staff Details Update වුණා!');
  };

  // Round Avatar Component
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

  // Handle Logo Image Upload
  const handleLogoUpload = (e) => {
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
    localStorage.removeItem('shop_logo');
    setShopLogo('');
    showToast('Logo එක ඉවත් කළා.');
  };

  // Handle Background Image Upload
  const handleBgUpload = (e) => {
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
    localStorage.removeItem('shop_bg_image');
    setBgImage('');
  };

  // Helper: Calculate hours between two HH:MM strings (internal use only)
  const calcDiffHours = (start, end) => {
    if (!start || !end) return 0;
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    let startMins = sh * 60 + sm;
    let endMins = eh * 60 + em;
    if (endMins < startMins) endMins += 24 * 60;
    return Math.max(0, (endMins - startMins) / 60);
  };

  // Format decimal hours to "Xh Ym" (internal app user view only)
  const formatHours = (decHours) => {
    const totalMins = Math.round(decHours * 60);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${h}h ${m}m`;
  };

  // Format 24h time to 12h AM/PM
  const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 || 12;
    return `${hour12}:${m.toString().padStart(2, '0')} ${ampm}`;
  };

  // Get staff shift for a given date (with backward compatibility for single branch)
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

  // Update shift field
  const updateShift = (staff, field, value) => {
    setRosterData(prev => {
      const dateData = prev[selectedDate] || {};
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

      return {
        ...prev,
        [selectedDate]: {
          ...dateData,
          [staff.id]: updated
        }
      };
    });
  };

  // Copy previous day roster to currently selectedDate
  const copyPreviousDayRoster = () => {
    const prevDate = getPreviousDateStr(selectedDate);
    const prevDayRecords = rosterData[prevDate];

    if (!prevDayRecords || Object.keys(prevDayRecords).length === 0) {
      alert(`කලින් දවසේ (${prevDate}) Roster දත්ත හමු නොවුණි.`);
      return;
    }

    setRosterData(prev => {
      const existingCurrent = prev[selectedDate] || {};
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

      return {
        ...prev,
        [selectedDate]: mergedCurrent
      };
    });

    showToast(`${prevDate} Roster එක ${selectedDate} වෙත Copy කළා!`);
  };

  // Quick presets
  const applyPreset = (staff, type) => {
    const currentShift = getShift(staff);
    if (type === 'full') {
      setRosterData(prev => ({
        ...prev,
        [selectedDate]: {
          ...(prev[selectedDate] || {}),
          [staff.id]: { ...currentShift, s1In: '05:30', s1Out: '21:00', s2In: '', s2Out: '', isOff: false }
        }
      }));
    } else if (type === 'split3') {
      setRosterData(prev => ({
        ...prev,
        [selectedDate]: {
          ...(prev[selectedDate] || {}),
          [staff.id]: { ...currentShift, s1In: '05:30', s1Out: '13:00', s2In: '16:00', s2Out: '21:00', isOff: false }
        }
      }));
    } else if (type === 'off') {
      setRosterData(prev => ({
        ...prev,
        [selectedDate]: {
          ...(prev[selectedDate] || {}),
          [staff.id]: { ...currentShift, s1In: '', s1Out: '', s2In: '', s2Out: '', isOff: true }
        }
      }));
    }
  };

  // Calculate daily stats (internal app user view only)
  const getDailyStats = (shift) => {
    if (!shift || shift.isOff) return { total: 0, breakHours: 0, s1Hours: 0, s2Hours: 0, otHours: 0 };
    const s1Hours = calcDiffHours(shift.s1In, shift.s1Out);
    const s2Hours = calcDiffHours(shift.s2In, shift.s2Out);
    const total = s1Hours + s2Hours;
    const breakHours = (shift.s1Out && shift.s2In) ? calcDiffHours(shift.s1Out, shift.s2In) : 0;
    const otHours = Math.max(0, total - NORMAL_WORK_HOURS);
    return { total, breakHours, s1Hours, s2Hours, otHours };
  };

  // Build Daily Roster entries per branch WITHOUT work hours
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
              timeText: 'OFF DAY',
              badgeText: 'OFF',
              isOff: true
            });
          }
          return;
        }

        const hasS1 = Boolean(shift.s1In && shift.s1Out);
        const hasS2 = Boolean(shift.s2In && shift.s2Out);

        // Case 1: Both sessions exist and are in DIFFERENT branches
        if (hasS1 && hasS2 && s1Branch !== s2Branch) {
          if (s1Branch === branch) {
            rows.push({
              name: staff.name,
              role: `${roleLabel} (Session 1)`,
              photo: staff.photo || '',
              timeText: `${formatTime12h(shift.s1In)} - ${formatTime12h(shift.s1Out)}`,
              badgeText: 'SHIFT',
              isOff: false
            });
          }
          if (s2Branch === branch) {
            rows.push({
              name: staff.name,
              role: `${roleLabel} (Session 2)`,
              photo: staff.photo || '',
              timeText: `${formatTime12h(shift.s2In)} - ${formatTime12h(shift.s2Out)}`,
              badgeText: 'SHIFT',
              isOff: false
            });
          }
          return;
        }

        // Case 2: Same branch or single session
        const parts = [];
        if (hasS1 && s1Branch === branch) {
          parts.push(`${formatTime12h(shift.s1In)} - ${formatTime12h(shift.s1Out)}`);
        }
        if (hasS2 && s2Branch === branch) {
          parts.push(`${formatTime12h(shift.s2In)} - ${formatTime12h(shift.s2Out)}`);
        }

        if (parts.length > 0) {
          rows.push({
            name: staff.name,
            role: roleLabel,
            photo: staff.photo || '',
            timeText: parts.join(' | '),
            badgeText: 'SHIFT',
            isOff: false
          });
        } else if (!hasS1 && !hasS2 && s1Branch === branch) {
          rows.push({
            name: staff.name,
            role: roleLabel,
            photo: staff.photo || '',
            timeText: 'Not Assigned',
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

  // Build WhatsApp Text WITHOUT work hours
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
          msg += `• *${row.name}* (${row.role})\n   🕒 ${row.timeText}\n`;
        }
      });
      msg += `\n`;
    });

    return msg.trim();
  };

  const copyRosterWhatsAppText = async () => {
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
    const text = buildRosterWhatsAppText();
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Helper to load image into Canvas
  const loadCanvasImage = (src) => {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  };

  // Draw circular avatar in Canvas
  const drawCircularAvatar = (ctx, img, fallbackLetter, cx, cy, radius) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (img) {
      ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
    } else {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.fillStyle = '#6ee7b7';
      ctx.font = `bold ${Math.round(radius * 1.05)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fallbackLetter, cx, cy + 1);
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
  };

  // Generate Canvas Poster Image for Daily Roster WITHOUT work hours
  const createDailyRosterCanvas = async () => {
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

    let totalRows = groups.reduce((acc, g) => acc + g.rows.length + 1, 0);
    if (totalRows === 0) totalRows = 2;

    const width = 900;
    const height = Math.max(700, 290 + totalRows * 96);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.5, '#0f172a');
    grad.addColorStop(1, '#022c22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#10b981';
    ctx.fillRect(0, 0, width, 10);

    let textStartX = 50;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(50, 38, 92, 92, 16);
      ctx.clip();
      ctx.drawImage(logoImg, 50, 38, 92, 92);
      ctx.restore();
      textStartX = 162;
    }

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(shopName.toUpperCase(), textStartX, 74);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('DAILY SHIFT ROSTER', textStartX, 108);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '21px sans-serif';
    ctx.fillText(`Date: ${selectedDate}   •   Branch: ${branchFilter}`, 50, 164);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 185);
    ctx.lineTo(width - 50, 185);
    ctx.stroke();

    let y = 230;

    if (groups.length === 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '26px sans-serif';
      ctx.fillText('No staff shifts recorded for this selection.', 50, y + 30);
    } else {
      groups.forEach(group => {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.fillRect(50, y - 28, width - 100, 42);
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 22px sans-serif';
        ctx.fillText(`BRANCH: ${group.branch.toUpperCase()}`, 66, y);
        y += 30;

        group.rows.forEach(row => {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(50, y - 14, width - 100, 76);
          ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(50, y - 14, width - 100, 76);

          const letter = (row.name || '?').trim().charAt(0).toUpperCase();
          drawCircularAvatar(ctx, row.photo ? avatarMap[row.photo] : null, letter, 92, y + 24, 25);

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 23px sans-serif';
          ctx.fillText(`${row.name}  •  ${row.role}`, 130, y + 14);

          ctx.fillStyle = row.isOff ? '#fb7185' : '#cbd5e1';
          ctx.font = '19px sans-serif';
          ctx.fillText(row.timeText, 130, y + 45);

          ctx.fillStyle = row.isOff ? '#fb7185' : '#34d399';
          ctx.font = 'bold 20px sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(row.badgeText, width - 70, y + 30);
          ctx.textAlign = 'left';

          y += 90;
        });

        y += 14;
      });
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(50, height - 85);
    ctx.lineTo(width - 50, height - 85);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '20px sans-serif';
    ctx.fillText('Developed by RUMESH DILSHAN EKANAYAKE  •  0701418815', 50, height - 42);

    return canvas;
  };

  // Download Daily Roster Photo
  const saveDailyRosterPhoto = async () => {
    const canvas = await createDailyRosterCanvas();
    const link = document.createElement('a');
    link.download = `Roster-${selectedDate}-${branchFilter}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Roster Photo එක Download වුණා! (Hours නැතුව)');
  };

  // Share Daily Roster Photo to WhatsApp
  const shareDailyRosterPhotoWhatsApp = async () => {
    const canvas = await createDailyRosterCanvas();
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const fileName = `Roster-${selectedDate}-${branchFilter}.png`;
      const file = new File([blob], fileName, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `${shopName} - Daily Roster (${selectedDate})`,
            text: `📅 ${shopName} - Daily Shift Roster (${selectedDate})`
          });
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
      showToast('Photo එක Save වුණා! WhatsApp එකෙන් Attach කරන්න.');
    }, 'image/png');
  };

  // Monthly Report Calculation (App User View Only: Worked Days, OFF Days, Total Hours, OT Hours)
  const getMonthlyReport = () => {
    const sorted = sortStaffByPriority(staffList);
    return sorted.map(staff => {
      let daysWorked = 0;
      let offDays = 0;
      let totalHours = 0;
      let totalOtHours = 0;

      Object.keys(rosterData).forEach(date => {
        if (date.startsWith(selectedMonth)) {
          const shift = rosterData[date][staff.id];
          if (shift) {
            if (shift.isOff) {
              offDays += 1;
            } else {
              const stats = getDailyStats(shift);
              if (stats.total > 0) {
                daysWorked += 1;
                totalHours += stats.total;
                totalOtHours += stats.otHours;
              }
            }
          }
        }
      });

      return { ...staff, daysWorked, offDays, totalHours, totalOtHours };
    });
  };

  // Export full backup JSON file
  const handleExportBackup = () => {
    const backupPayload = {
      app: 'ShopRosterManager',
      version: 1,
      exportedAt: new Date().toISOString(),
      shopName,
      shopLogo,
      bgImage,
      bgOverlay,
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

  // Import backup JSON file and restore data
  const handleImportBackup = (e) => {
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

        if (typeof parsed.shopName === 'string' && parsed.shopName.trim()) {
          setShopName(parsed.shopName.trim());
          localStorage.setItem('shop_name', parsed.shopName.trim());
        }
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

        setStaffList(parsed.staffList);
        setRosterData(parsed.rosterData);
        localStorage.setItem('shop_staff_v3', JSON.stringify(parsed.staffList));
        localStorage.setItem('shop_roster_v2', JSON.stringify(parsed.rosterData));

        showToast('Backup Data සාර්ථකව Restore වුණා!');
      } catch (err) {
        alert('Backup file එක කියවීමේදී දෝෂයක් ඇති විය.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  // Add Staff
  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newStaffName.trim()) return;
    setStaffList([
      ...staffList,
      {
        id: Date.now().toString(),
        name: newStaffName.trim(),
        role: newStaffRole,
        defaultBranch: newStaffBranch,
        photo: newStaffPhoto
      }
    ]);
    setNewStaffName('');
    setNewStaffRole('Staff');
    setNewStaffPhoto('');
    showToast('සේවකයා Add කළා!');
  };

  // Delete Staff
  const handleDeleteStaff = (id) => {
    if (confirm('මෙම සේවකයා ඉවත් කරන්නද?')) {
      setStaffList(staffList.filter(s => s.id !== id));
      if (editingStaffId === id) setEditingStaffId(null);
    }
  };

  // Filtered & sorted staff for current date view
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-28 font-sans relative">
      {/* Custom Fixed Background Layer */}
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

      {/* Top Logo Bar */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800/90 sticky top-0 z-20 px-4 py-2.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <label className="relative cursor-pointer group shrink-0" title="Logo එක වෙනස් කරන්න">
            {shopLogo ? (
              <img
                src={shopLogo}
                alt="Shop Logo"
                className="w-11 h-11 rounded-xl object-cover border-2 border-emerald-500/60 shadow-md"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-slate-800 border-2 border-dashed border-emerald-500/50 flex flex-col items-center justify-center text-emerald-400 hover:bg-slate-700 transition-all">
                <Store className="w-5 h-5" />
                <span className="text-[8px] font-bold mt-0.5">+ LOGO</span>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </label>

          <div>
            <h1 className="text-base font-bold text-emerald-400 leading-tight">{shopName}</h1>
            <p className="text-[11px] text-slate-400">Dhalugama • Kelaniya • Jude Place</p>
          </div>
        </div>

        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/20 font-semibold shrink-0">
          5:30 AM - 9:00 PM
        </span>
      </header>

      {/* Toast Notification */}
      {statusMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 bg-emerald-500 text-slate-950 text-xs font-bold px-4 py-2 rounded-full shadow-xl">
          {statusMsg}
        </div>
      )}

      {/* Main Content */}
      <main className="p-4 max-w-lg mx-auto relative z-10">

        {/* TAB 1: DAILY ROSTER */}
        {activeTab === 'roster' && (
          <div className="space-y-4">
            {/* Date Picker, Copy Previous Day & Share Actions Card */}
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

              {/* Copy Previous Day Button */}
              <button
                type="button"
                onClick={copyPreviousDayRoster}
                className="w-full bg-slate-800/90 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-semibold py-2 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Copy className="w-3.5 h-3.5" />
                ඊයේ Roster එක ({getPreviousDateStr(selectedDate)}) Copy කරන්න
              </button>

              {/* Branch Filter Tabs */}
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

              {/* Photo Save & WhatsApp Photo Share (No Hours) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={saveDailyRosterPhoto}
                  className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 font-bold py-2.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Save Photo
                </button>
                <button
                  onClick={shareDailyRosterPhotoWhatsApp}
                  className="bg-[#25D366] hover:bg-[#20bd5a] text-slate-950 font-bold py-2.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all"
                >
                  <Share2 className="w-4 h-4" />
                  WhatsApp Photo
                </button>
              </div>

              {/* WhatsApp Text Copy & Send (No Hours) */}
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
            </div>

            {/* Staff Roster Cards (App User View: Hours Shown Here) */}
            {filteredStaff.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm bg-slate-900/70 backdrop-blur-md rounded-xl p-4">
                මෙම Branch එකට සේවකයන් නොමැත. "Staff" ටැබ් එකෙන් සේවකයන් ඇතුළත් කරන්න.
              </div>
            ) : (
              filteredStaff.map(staff => {
                const shift = getShift(staff);
                const stats = getDailyStats(shift);
                const isSplitBranch = !shift.isOff && shift.s1Branch !== shift.s2Branch && (shift.s2In || shift.s2Out);

                return (
                  <div key={staff.id} className={`bg-slate-900/85 backdrop-blur-md rounded-xl border p-4 transition-all ${shift.isOff ? 'border-rose-900/50 opacity-80' : 'border-slate-800/80'}`}>
                    {/* Card Header */}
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
                        ) : (
                          <div className="space-y-0.5">
                            <div className="text-sm font-bold text-emerald-400">මුළු: {formatHours(stats.total)}</div>
                            {stats.otHours > 0 && (
                              <div className="text-[10px] font-semibold text-amber-300">OT: {formatHours(stats.otHours)}</div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Preset Buttons */}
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

                    {/* 12-Hour AM/PM Time Pickers with Session-Specific Branch Selectors */}
                    {!shift.isOff && (
                      <div className="space-y-2.5">
                        {/* Session 1 */}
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

                        {/* Session 2 (After Break) */}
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
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: MONTHLY REPORT (APP USER ONLY - PRIVATE SUMMARY) */}
        {activeTab === 'report' && (
          <div className="space-y-4">
            <div className="bg-slate-900/85 backdrop-blur-md p-3.5 rounded-xl border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">මාසය තෝරන්න:</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-slate-800 text-white text-sm px-3 py-1.5 rounded-lg border border-slate-700"
                />
              </div>
              <p className="text-[11px] text-emerald-300/90">
                App User View Only • පැය ගණන් සහ මාසික වාර්තාව ඇප් එක තුළ පමණි (OT threshold: {NORMAL_WORK_HOURS}h/day).
              </p>
            </div>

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
                    <span className="bg-emerald-500/10 text-emerald-400 text-xs font-bold px-2.5 py-1 rounded-full shrink-0">
                      දවස් {item.daysWorked}
                    </span>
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
                    <div className="bg-slate-950/70 p-2.5 rounded-lg">
                      <p className="text-[11px] text-slate-400">මාසික මුළු පැය</p>
                      <p className="text-sm font-bold text-emerald-400 mt-0.5">{formatHours(item.totalHours)}</p>
                    </div>
                    <div className="bg-slate-950/70 p-2.5 rounded-lg">
                      <p className="text-[11px] text-slate-400">අතිරේක පැය (OT)</p>
                      <p className="text-sm font-bold text-amber-300 mt-0.5">{formatHours(item.totalOtHours)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: STAFF MANAGEMENT (ADD + ROLE SELECT + EDIT DETAILS) */}
        {activeTab === 'staff' && (
          <div className="space-y-4">
            <form onSubmit={handleAddStaff} className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
              <h2 className="text-sm font-bold text-white">අලුත් සේවකයෙක් ඇතුළත් කරන්න</h2>

              {/* Round Photo Picker for New Staff */}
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

            {/* Staff List with Edit Mode */}
            <div className="space-y-2.5">
              {sortStaffByPriority(staffList).map(staff => {
                const isEditing = editingStaffId === staff.id;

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
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: SETTINGS (BACKUP/RESTORE, LOGO, BACKGROUND PHOTO & DEVELOPER INFO) */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            {/* Backup & Restore Card */}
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

            {/* Shop Logo & Name Customization */}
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
                  onChange={(e) => setShopName(e.target.value)}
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

            {/* Background Wallpaper Customization */}
            <div className="bg-slate-900/85 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 space-y-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                Background Photo (Wallpaper)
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

            {/* Developer Card */}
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

        {/* Persistent Developer Footer */}
        <footer className="mt-8 pt-4 border-t border-slate-800/80 text-center text-[11px] text-slate-400 space-y-0.5">
          <p>Developed by <span className="text-slate-200 font-semibold">RUMESH DILSHAN EKANAYAKE</span></p>
          <p>Contact: <a href="tel:0701418815" className="text-emerald-400 font-medium">0701418815</a></p>
        </footer>
      </main>

      {/* Bottom Navigation Bar */}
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
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg ${activeTab === 'settings' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-medium">Settings</span>
        </button>
      </nav>
    </div>
  );
}
