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
  CloudCog,
  RefreshCw,
  Lock,
  KeyRound,
  Palette,
  Languages,
  Smartphone,
  LogOut
} from 'lucide-react';
import { doc, onSnapshot, setDoc, deleteField } from 'firebase/firestore';
import { db } from './firebase';

const BRANCHES = ['Dhalugama', 'Kelaniya', 'Jude Place'];
const ROLES = ['Supervisor', 'Cashier', 'Staff', 'Training'];
const NORMAL_WORK_HOURS = 8;
const DEV_ACCESS_PASSCODE = '2002528';

const CARD_3D =
  'bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-950/95 backdrop-blur-xl rounded-2xl border border-t-slate-700/70 border-x-slate-800/80 border-b-slate-950 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.08)]';

const CARD_3D_SUB =
  'bg-gradient-to-b from-slate-950/85 to-slate-900/85 rounded-xl border border-t-slate-800/90 border-x-slate-900 border-b-black shadow-[0_6px_14px_-4px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.05)]';

const INPUT_3D =
  'bg-slate-900/95 text-white rounded-xl border border-t-slate-950 border-x-slate-800 border-b-slate-700/80 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65),0_1px_0_rgba(255,255,255,0.05)] focus:outline-none focus:border-emerald-400';

const BTN_3D_EMERALD =
  'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 hover:from-emerald-300 hover:to-emerald-600 text-slate-950 font-extrabold border-t border-emerald-200/70 border-b-2 border-emerald-900 shadow-[0_7px_16px_-3px_rgba(16,185,129,0.5),inset_0_1px_0_rgba(255,255,255,0.45)] active:translate-y-0.5 transition-all';

const QUICK_TIME_PRESETS = [
  { label: '5:30 AM', value24: '05:30' },
  { label: '8:00 AM', value24: '08:00' },
  { label: '1:00 PM', value24: '13:00' },
  { label: '4:00 PM', value24: '16:00' },
  { label: '6:00 PM', value24: '18:00' },
  { label: '9:00 PM', value24: '21:00' }
];

const VECTOR_POSTERS = [
  { id: 'emerald_pro', label: '01. Emerald Pro', bgStart: '#040907', bgMid: '#071b14', bgEnd: '#030706', accent: '#10b981' },
  { id: 'noir_gold', label: '02. Noir Gold', bgStart: '#070604', bgMid: '#1d1607', bgEnd: '#050402', accent: '#f59e0b' },
  { id: 'carbon_grid', label: '03. Carbon Grid', bgStart: '#05070c', bgMid: '#0c1526', bgEnd: '#04060a', accent: '#38bdf8' },
  { id: 'royal_violet', label: '04. Royal Violet', bgStart: '#07050c', bgMid: '#180d2b', bgEnd: '#040308', accent: '#a855f7' },
  { id: 'crimson_edge', label: '05. Crimson Edge', bgStart: '#0a0406', bgMid: '#240911', bgEnd: '#050203', accent: '#f43f5e' },
  { id: 'midnight_wave', label: '06. Midnight Wave', bgStart: '#04080e', bgMid: '#091e2e', bgEnd: '#03060a', accent: '#2dd4bf' },
  { id: 'copper_dark', label: '07. Copper Dark', bgStart: '#090504', bgMid: '#24120b', bgEnd: '#050302', accent: '#fb923c' },
  { id: 'steel_hex', label: '08. Steel Hex', bgStart: '#06080b', bgMid: '#121822', bgEnd: '#040507', accent: '#94a3b8' },
  { id: 'shadow_rose', label: '09. Shadow Rose', bgStart: '#090408', bgMid: '#220b1a', bgEnd: '#050204', accent: '#ec4899' },
  { id: 'forest_matrix', label: '10. Forest Matrix', bgStart: '#040905', bgMid: '#0a1f10', bgEnd: '#020603', accent: '#4ade80' }
];

const TRANSLATIONS = {
  en: {
    loginPrompt: 'Enter Admin or Viewer password to continue',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter password',
    loginBtn: 'Login',
    wrongPassword: 'Incorrect password. Please try again.',
    sessionRevokedMsg: 'This device session was removed by Admin. Please login again.',
    adminRule: 'Admin (Default: 1234): Edit, Staff, Reports & Settings',
    viewerRule: 'Viewer (Default: 0000): Roster & Report View Only (Hours Hidden)',
    adminBadge: 'ADMIN',
    viewerBadge: 'VIEW ONLY',
    lockBtn: 'Lock',
    liveSync: 'LIVE SYNC',
    syncing: 'SYNCING...',
    connecting: 'CONNECTING',
    syncError: 'SYNC ERROR',
    navRoster: 'Daily Roster',
    navReport: 'Monthly Report',
    navStaff: 'Staff',
    navSettings: 'Settings',
    settingsSubAccess: 'Access & Lang',
    settingsSubSync: 'Sync & Backup',
    settingsSubShop: 'Shop & Theme',
    dateLabel: 'Date:',
    copyPrevDay: 'Copy Previous Day',
    save10Posters: '10 Posters (Save)',
    wa10Posters: '10 Posters (WA)',
    copyWaText: 'Copy WA Text',
    sendWaText: 'Send WA Text',
    noBranchStaff: 'No staff assigned to this branch.',
    addStaffHint: ' Add staff in the Staff tab.',
    offDay: 'OFF DAY',
    totalPrefix: 'Total:',
    otPrefix: 'OT:',
    activeBadge: 'ACTIVE',
    fullShiftBtn: 'Full (5:30 AM - 9:00 PM)',
    splitShiftBtn: '3h Break Shift',
    markOffBtn: 'Mark Off',
    session1Title: 'Session 1 (Morning)',
    shiftOnLabel: 'Shift On (In)',
    shiftOffLabel: 'Shift Off (Out)',
    addSecondShiftBtn: 'Add Second Shift',
    removeSecondShiftBtn: 'Remove',
    session2Title: 'Session 2 (After Break)',
    breakPrefix: 'Break:',
    reStartLabel: 'Re-Start (In)',
    finalOffLabel: 'Final Off (Out)',
    tapToSet: 'Tap to set',
    doneBtn: 'Done',
    notAssigned: 'Shift Not Assigned',
    selectMonthLabel: 'Select Month:',
    individualReportLabel: 'Select Staff (Individual Monthly Report):',
    allStaffOption: 'All Staff',
    adminReportNote: 'Admin View • OT threshold: 8h/day.',
    viewerReportNote: 'Viewer Read-Only View • Total & OT Hours Hidden.',
    workedDays: 'Worked Days',
    offDays: 'OFF Days',
    monthlyTotalHours: 'Monthly Total Hours',
    overtimeHours: 'Overtime (OT)',
    copyReportBtn: 'Copy Report',
    savePngBtn: 'Save PNG',
    dayByDayLog: 'Day-by-Day Log',
    noMonthRecords: 'No shift records found for this staff member in this month.',
    workedBadge: 'WORKED',
    viewDetailsBtn: 'View Details',
    addStaffTitle: 'Add New Staff Member',
    roundPhotoTitle: 'Round Staff Photo',
    roundPhotoDesc: 'Optional profile avatar for staff.',
    removePhoto: 'Remove Photo',
    staffNamePlaceholder: 'Staff Name (e.g. Kasun)',
    roleLabel: 'Role:',
    defaultBranchLabel: 'Default Branch:',
    addStaffBtn: 'Add Staff',
    editStaffTitle: 'Edit Staff Details',
    cancelBtn: 'Cancel',
    tapPhotoHint: 'Tap avatar to change photo',
    nameLabel: 'Name:',
    branchLabel: 'Branch:',
    saveChangesBtn: 'Save Changes',
    languageTitle: 'App Language',
    languageDesc: 'Switch between Sinhala, Tamil, and English.',
    passwordsTitle: 'Admin & Viewer Passwords',
    passwordsDesc: 'Set separate passwords for Admin (Edit) and Viewer (View Only) (Default Admin: 1234, Default Viewer: 0000).',
    devAccessOnlyTitle: 'Developer Access Only',
    devAccessOnlyDesc: 'Enter developer access password to change Admin & Viewer passwords.',
    devAccessPlaceholder: 'Enter developer access password',
    devAccessUnlockBtn: 'Unlock',
    devAccessWrongPass: 'Incorrect developer access password.',
    devAccessLockBtn: 'Lock',
    newAdminPlaceholder: 'New Admin Password (min 4 chars)',
    newViewerPlaceholder: 'New Viewer Password (min 4 chars)',
    savePasswordsBtn: 'Save Passwords',
    cloudSyncTitle: 'Multi-Phone Live Cloud Sync',
    cloudSyncDesc: 'Devices using the same Sync Room Code stay synced in real time across staff, rosters, and passwords.',
    connectBtn: 'Connect',
    forceSyncBtn: 'Force Sync Now',
    loggedInDevicesTitle: 'Logged-in Devices',
    loggedInDevicesDesc: 'See active phones/browsers logged into this Sync Room and remove unwanted devices.',
    noLoggedInDevices: 'No active device sessions recorded yet.',
    thisDeviceBadge: 'THIS DEVICE',
    loginTimeLabel: 'Login:',
    lastSeenLabel: 'Last active:',
    removeDeviceBtn: 'Remove',
    backupTitle: 'Backup & Restore Data',
    backupDesc: 'Export a JSON backup file or restore data on another device.',
    exportBackupBtn: 'Export Backup',
    importBackupBtn: 'Import Backup',
    shopIdentityTitle: 'Shop Logo & Name',
    shopNameLabel: 'Shop Name:',
    changeLogoBtn: 'Change Logo',
    uploadLogoBtn: 'Upload Logo',
    posterStylesTitle: 'Default Black Vector Poster (10 Styles)',
    bgPhotoTitle: 'App Background Photo (Wallpaper)',
    bgPhotoDesc: 'Choose a background image from your device.',
    changeBgBtn: 'Change Background',
    chooseBgBtn: 'Choose Background',
    removeBtn: 'Remove',
    bgDarknessLabel: 'Background Darkness:',
    developedByLabel: 'Developed By',
    contactLabel: 'Contact:',
    toastLangChanged: 'App language updated.',
    toastAdminLogin: 'Admin login successful (Full Edit)',
    toastViewerLogin: 'Viewer login successful (View Only)',
    toastPassSaved: 'Admin & Viewer passwords updated and synced.',
    toastRoomConnected: 'Connected to Sync Room:',
    toastDeviceRemoved: 'Device session removed.',
    toastStaffUpdated: 'Staff details updated and synced.',
    toastLogoUpdated: 'Shop logo updated.',
    toastLogoRemoved: 'Shop logo removed.',
    toastBgUpdated: 'Background image updated.',
    toastWaCopied: 'WhatsApp text copied.',
    toastPosterSaved: 'Poster saved. Attach it in WhatsApp.',
    toastPosterDownloaded: 'Roster poster downloaded.',
    toastShareOpened: 'Share menu opened.',
    toastReportCopied: 'Monthly report copied.',
    toastReportPngDownloaded: 'Report PNG downloaded.',
    toastBackupExported: 'Backup file downloaded.',
    toastBackupImported: 'Backup restored and synced.',
    toastStaffAdded: 'Staff member added and synced.',
    toastForceSynced: 'Force synced to cloud.'
  },
  si: {
    loginPrompt: 'ඉදිරියට යාමට Admin හෝ Viewer password එක ඇතුළත් කරන්න',
    passwordLabel: 'මුරපදය (Password)',
    passwordPlaceholder: 'Password එක ඇතුළත් කරන්න',
    loginBtn: 'ඇතුළු වන්න',
    wrongPassword: 'Password එක වැරදියි. නැවත උත්සාහ කරන්න.',
    sessionRevokedMsg: 'මෙම device එකේ session එක Admin විසින් ඉවත් කර ඇත. නැවත login වන්න.',
    adminRule: 'Admin (Default: 1234): Edit, Staff, Reports & Settings',
    viewerRule: 'Viewer (Default: 0000): Roster & Report View Only (Hours Hidden)',
    adminBadge: 'ADMIN',
    viewerBadge: 'VIEW ONLY',
    lockBtn: 'Lock',
    liveSync: 'LIVE SYNC',
    syncing: 'SYNCING...',
    connecting: 'CONNECTING',
    syncError: 'SYNC ERROR',
    navRoster: 'Daily Roster',
    navReport: 'Monthly Report',
    navStaff: 'Staff',
    navSettings: 'Settings',
    settingsSubAccess: 'Access & Lang',
    settingsSubSync: 'Sync & Backup',
    settingsSubShop: 'Shop & Theme',
    dateLabel: 'දිනය:',
    copyPrevDay: 'ඊයේ Roster එක Copy කරන්න',
    save10Posters: '10 Posters (Save)',
    wa10Posters: '10 Posters (WA)',
    copyWaText: 'Copy WA Text',
    sendWaText: 'Send WA Text',
    noBranchStaff: 'මෙම Branch එකට සේවකයන් නොමැත.',
    addStaffHint: ' "Staff" ටැබ් එකෙන් සේවකයන් ඇතුළත් කරන්න.',
    offDay: 'OFF DAY',
    totalPrefix: 'මුළු:',
    otPrefix: 'OT:',
    activeBadge: 'ACTIVE',
    fullShiftBtn: 'Full (5:30 AM - 9:00 PM)',
    splitShiftBtn: '3h Break Shift',
    markOffBtn: 'Mark Off',
    session1Title: 'Session 1 (උදේ වරුව)',
    shiftOnLabel: 'Shift On (In)',
    shiftOffLabel: 'Shift Off (Out)',
    addSecondShiftBtn: 'Add Second Shift',
    removeSecondShiftBtn: 'Remove',
    session2Title: 'Session 2 (Break පසු)',
    breakPrefix: 'Break:',
    reStartLabel: 'Re-Start (In)',
    finalOffLabel: 'Final Off (Out)',
    tapToSet: 'Tap කරන්න',
    doneBtn: 'හරි',
    notAssigned: 'Shift Not Assigned',
    selectMonthLabel: 'මාසය තෝරන්න:',
    individualReportLabel: 'සේවකයා තෝරන්න (වෙනම Monthly Report):',
    allStaffOption: 'All Staff',
    adminReportNote: 'Admin View • OT threshold: 8h/day.',
    viewerReportNote: 'Viewer Read-Only View • Total & OT Hours Hidden.',
    workedDays: 'වැඩ කළ දවස්',
    offDays: 'OFF දවස්',
    monthlyTotalHours: 'මාසික මුළු පැය',
    overtimeHours: 'අතිරේක පැය (OT)',
    copyReportBtn: 'Copy Report',
    savePngBtn: 'Save PNG',
    dayByDayLog: 'දිනෙන් දින විස්තරය',
    noMonthRecords: 'මෙම මාසය සඳහා Shift දත්ත හමු නොවුණි.',
    workedBadge: 'WORKED',
    viewDetailsBtn: 'වෙනම බලන්න',
    addStaffTitle: 'අලුත් සේවකයෙක් ඇතුළත් කරන්න',
    roundPhotoTitle: 'Round Staff Photo',
    roundPhotoDesc: 'නම ළඟින් පෙන්වීමට Photo එකක් තෝරන්න.',
    removePhoto: 'Photo ඉවත් කරන්න',
    staffNamePlaceholder: 'සේවකයාගේ නම (උදා: Kasun)',
    roleLabel: 'තනතුර (Role):',
    defaultBranchLabel: 'ප්‍රධාන Branch එක:',
    addStaffBtn: 'Add Staff',
    editStaffTitle: 'Edit Staff Details',
    cancelBtn: 'Cancel',
    tapPhotoHint: 'Photo වෙනස් කිරීමට රවුම ඔබන්න',
    nameLabel: 'නම:',
    branchLabel: 'Branch:',
    saveChangesBtn: 'Save Changes',
    languageTitle: 'භාෂාව (App Language)',
    languageDesc: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂා අතර මාරු වන්න.',
    passwordsTitle: 'Admin & Viewer Passwords',
    passwordsDesc: 'Admin සහ Viewer සඳහා වෙනම passwords සකසන්න (Default Admin: 1234, Default Viewer: 0000).',
    devAccessOnlyTitle: 'Developer Access Only',
    devAccessOnlyDesc: 'Admin & Viewer passwords වෙනස් කිරීමට developer access password එක ඇතුළත් කරන්න.',
    devAccessPlaceholder: 'Developer access password ඇතුළත් කරන්න',
    devAccessUnlockBtn: 'Unlock',
    devAccessWrongPass: 'Developer access password එක වැරදියි.',
    devAccessLockBtn: 'Lock',
    newAdminPlaceholder: 'New Admin Password (min 4 chars)',
    newViewerPlaceholder: 'New Viewer Password (min 4 chars)',
    savePasswordsBtn: 'Save Passwords',
    cloudSyncTitle: 'Multi-Phone Live Cloud Sync',
    cloudSyncDesc: 'එකම Sync Room Code එක ඇති devices අතර Staff, Roster සහ Passwords live sync වේ.',
    connectBtn: 'Connect',
    forceSyncBtn: 'Force Sync Now',
    loggedInDevicesTitle: 'Logged-in Devices (ලොග් වී ඇති දුරකථන)',
    loggedInDevicesDesc: 'මෙම Sync Room එකට login වී ඇති phones/browsers බලා අනවශ්‍ය ඒවා remove කරන්න.',
    noLoggedInDevices: 'තවම active device sessions වාර්තා වී නැත.',
    thisDeviceBadge: 'මෙම PHONE එක',
    loginTimeLabel: 'Login:',
    lastSeenLabel: 'Active:',
    removeDeviceBtn: 'Remove',
    backupTitle: 'Backup & Restore Data',
    backupDesc: 'JSON backup file එකක් ලෙස save කර වෙනත් device එකකට restore කරන්න.',
    exportBackupBtn: 'Export Backup',
    importBackupBtn: 'Import Backup',
    shopIdentityTitle: 'Shop Logo & Name',
    shopNameLabel: 'Shop එකේ නම:',
    changeLogoBtn: 'Logo වෙනස් කරන්න',
    uploadLogoBtn: 'Logo Photo දාන්න',
    posterStylesTitle: 'Default Black Vector Poster (10 Styles)',
    bgPhotoTitle: 'App Background Photo (Wallpaper)',
    bgPhotoDesc: 'ඔබගේ device එකෙන් background photo එකක් තෝරන්න.',
    changeBgBtn: 'Background වෙනස් කරන්න',
    chooseBgBtn: 'Background Photo තෝරන්න',
    removeBtn: 'Remove',
    bgDarknessLabel: 'Background අඳුරු ගතිය:',
    developedByLabel: 'Developed By',
    contactLabel: 'Contact:',
    toastLangChanged: 'භාෂාව වෙනස් කරන ලදී.',
    toastAdminLogin: 'Admin Login සාර්ථකයි!',
    toastViewerLogin: 'Viewer Login සාර්ථකයි!',
    toastPassSaved: 'Passwords Update & Sync වුණා!',
    toastRoomConnected: 'Sync Room වෙත සම්බන්ධ වුණා:',
    toastDeviceRemoved: 'Device session එක remove කළා.',
    toastStaffUpdated: 'Staff Details Update & Sync වුණා!',
    toastLogoUpdated: 'Logo එක Update වුණා!',
    toastLogoRemoved: 'Logo එක ඉවත් කළා.',
    toastBgUpdated: 'Background Photo එක Update වුණා!',
    toastWaCopied: 'WhatsApp Text Copy වුණා!',
    toastPosterSaved: 'Photo එක Save වුණා! WhatsApp එකෙන් Attach කරන්න.',
    toastPosterDownloaded: 'Roster Photo එක Download වුණා!',
    toastShareOpened: 'WhatsApp / Share menu එක open වුණා!',
    toastReportCopied: 'Monthly Report Copy වුණා!',
    toastReportPngDownloaded: 'Report PNG Download වුණා!',
    toastBackupExported: 'Backup File එක Download වුණා!',
    toastBackupImported: 'Backup Data Restore & Sync වුණා!',
    toastStaffAdded: 'සේවකයා Add & Sync කළා!',
    toastForceSynced: 'Cloud වෙත Force Sync කළා!'
  },
  ta: {
    loginPrompt: 'தொடர Admin அல்லது Viewer கடவுச்சொல்லை உள்ளிடவும்',
    passwordLabel: 'கடவுச்சொல் (Password)',
    passwordPlaceholder: 'கடவுச்சொல்லை உள்ளிடவும்',
    loginBtn: 'உள்நுழைக',
    wrongPassword: 'தவறான கடவுச்சொல். மீண்டும் முயற்சிக்கவும்.',
    sessionRevokedMsg: 'இந்த சாதனத்தின் அமர்வு Admin ஆல் நீக்கப்பட்டது. மீண்டும் உள்நுழைக.',
    adminRule: 'Admin (Default: 1234): Edit, Staff, Reports & Settings',
    viewerRule: 'Viewer (Default: 0000): Roster & Report View Only (Hours Hidden)',
    adminBadge: 'ADMIN',
    viewerBadge: 'VIEW ONLY',
    lockBtn: 'Lock',
    liveSync: 'LIVE SYNC',
    syncing: 'SYNCING...',
    connecting: 'CONNECTING',
    syncError: 'SYNC ERROR',
    navRoster: 'Daily Roster',
    navReport: 'Monthly Report',
    navStaff: 'Staff',
    navSettings: 'Settings',
    settingsSubAccess: 'Access & Lang',
    settingsSubSync: 'Sync & Backup',
    settingsSubShop: 'Shop & Theme',
    dateLabel: 'திகதி:',
    copyPrevDay: 'முந்தைய நாள் Roster நகலெடு',
    save10Posters: '10 Posters (Save)',
    wa10Posters: '10 Posters (WA)',
    copyWaText: 'Copy WA Text',
    sendWaText: 'Send WA Text',
    noBranchStaff: 'இந்த கிளைக்கு ஊழியர்கள் இல்லை.',
    addStaffHint: ' Staff தாவலில் ஊழியர்களைச் சேர்க்கவும்.',
    offDay: 'OFF DAY',
    totalPrefix: 'மொத்தம்:',
    otPrefix: 'OT:',
    activeBadge: 'ACTIVE',
    fullShiftBtn: 'Full (5:30 AM - 9:00 PM)',
    splitShiftBtn: '3h Break Shift',
    markOffBtn: 'Mark Off',
    session1Title: 'Session 1 (காலை)',
    shiftOnLabel: 'Shift On (In)',
    shiftOffLabel: 'Shift Off (Out)',
    addSecondShiftBtn: 'Add Second Shift',
    removeSecondShiftBtn: 'Remove',
    session2Title: 'Session 2 (இடைவேளைக்கு பின்)',
    breakPrefix: 'Break:',
    reStartLabel: 'Re-Start (In)',
    finalOffLabel: 'Final Off (Out)',
    tapToSet: 'தட்டவும்',
    doneBtn: 'முடிந்தது',
    notAssigned: 'Shift Not Assigned',
    selectMonthLabel: 'மாதத்தைத் தேர்ந்தெடுக்கவும்:',
    individualReportLabel: 'ஊழியரைத் தேர்ந்தெடுக்கவும் (தனிப்பட்ட அறிக்கை):',
    allStaffOption: 'All Staff',
    adminReportNote: 'Admin View • OT threshold: 8h/day.',
    viewerReportNote: 'Viewer Read-Only View • Total & OT Hours Hidden.',
    workedDays: 'வேலை செய்த நாட்கள்',
    offDays: 'OFF நாட்கள்',
    monthlyTotalHours: 'மாதாந்திர மொத்த மணிநேரம்',
    overtimeHours: 'மேலதிக நேரம் (OT)',
    copyReportBtn: 'Copy Report',
    savePngBtn: 'Save PNG',
    dayByDayLog: 'நாள் வாரியான பதிவு',
    noMonthRecords: 'இந்த மாதத்திற்கான Shift பதிவுகள் இல்லை.',
    workedBadge: 'WORKED',
    viewDetailsBtn: 'விவரம் காண்க',
    addStaffTitle: 'புதிய ஊழியரைச் சேர்க்கவும்',
    roundPhotoTitle: 'Round Staff Photo',
    roundPhotoDesc: 'ஊழியரின் புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.',
    removePhoto: 'புகைப்படத்தை நீக்கு',
    staffNamePlaceholder: 'ஊழியர் பெயர் (எ.கா: Kasun)',
    roleLabel: 'பதவி (Role):',
    defaultBranchLabel: 'முதன்மை கிளை:',
    addStaffBtn: 'Add Staff',
    editStaffTitle: 'Edit Staff Details',
    cancelBtn: 'Cancel',
    tapPhotoHint: 'புகைப்படத்தை மாற்ற வட்டத்தைத் தொடவும்',
    nameLabel: 'பெயர்:',
    branchLabel: 'கிளை:',
    saveChangesBtn: 'Save Changes',
    languageTitle: 'மொழி (App Language)',
    languageDesc: 'சிங்களம், தமிழ் மற்றும் ஆங்கிலம் இடையே மாற்றவும்.',
    passwordsTitle: 'Admin & Viewer Passwords',
    passwordsDesc: 'Admin மற்றும் Viewer கடவுச்சொற்களை அமைக்கவும் (Default Admin: 1234, Default Viewer: 0000).',
    devAccessOnlyTitle: 'Developer Access Only',
    devAccessOnlyDesc: 'Admin & Viewer கடவுச்சொற்களை மாற்ற developer access கடவுச்சொல்லை உள்ளிடவும்.',
    devAccessPlaceholder: 'Developer access கடவுச்சொல்லை உள்ளிடவும்',
    devAccessUnlockBtn: 'Unlock',
    devAccessWrongPass: 'தவறான developer access கடவுச்சொல்.',
    devAccessLockBtn: 'Lock',
    newAdminPlaceholder: 'New Admin Password (min 4 chars)',
    newViewerPlaceholder: 'New Viewer Password (min 4 chars)',
    savePasswordsBtn: 'Save Passwords',
    cloudSyncTitle: 'Multi-Phone Live Cloud Sync',
    cloudSyncDesc: 'ஒரே Sync Room Code கொண்ட சாதனங்கள் நேரலையில் ஒத்திசைக்கப்படும்.',
    connectBtn: 'Connect',
    forceSyncBtn: 'Force Sync Now',
    loggedInDevicesTitle: 'Logged-in Devices',
    loggedInDevicesDesc: 'உள்நுழைந்துள்ள சாதனங்களைப் பார்த்து தேவையற்றவற்றை நீக்கவும்.',
    noLoggedInDevices: 'செயலில் உள்ள சாதன அமர்வுகள் எதுவும் இல்லை.',
    thisDeviceBadge: 'இந்த சாதனம்',
    loginTimeLabel: 'Login:',
    lastSeenLabel: 'Active:',
    removeDeviceBtn: 'Remove',
    backupTitle: 'Backup & Restore Data',
    backupDesc: 'JSON backup கோப்பை ஏற்றுமதி செய்யவும் அல்லது மீட்டமைக்கவும்.',
    exportBackupBtn: 'Export Backup',
    importBackupBtn: 'Import Backup',
    shopIdentityTitle: 'Shop Logo & Name',
    shopNameLabel: 'கடையின் பெயர்:',
    changeLogoBtn: 'Logo மாற்றவும்',
    uploadLogoBtn: 'Logo பதிவேற்றவும்',
    posterStylesTitle: 'Default Black Vector Poster (10 Styles)',
    bgPhotoTitle: 'App Background Photo (Wallpaper)',
    bgPhotoDesc: 'உங்கள் சாதனத்திலிருந்து பின்னணிப் படத்தைத் தேர்ந்தெடுக்கவும்.',
    changeBgBtn: 'Background மாற்றவும்',
    chooseBgBtn: 'Background தேர்ந்தெடுக்கவும்',
    removeBtn: 'Remove',
    bgDarknessLabel: 'பின்னணி இருள் அளவு:',
    developedByLabel: 'Developed By',
    contactLabel: 'Contact:',
    toastLangChanged: 'மொழி மாற்றப்பட்டது.',
    toastAdminLogin: 'Admin உள்நுழைவு வெற்றிகரமானது!',
    toastViewerLogin: 'Viewer உள்நுழைவு வெற்றிகரமானது!',
    toastPassSaved: 'கடவுச்சொற்கள் புதுப்பிக்கப்பட்டு ஒத்திசைக்கப்பட்டன.',
    toastRoomConnected: 'Sync Room உடன் இணைக்கப்பட்டது:',
    toastDeviceRemoved: 'சாதன அமர்வு நீக்கப்பட்டது.',
    toastStaffUpdated: 'ஊழியர் விவரம் புதுப்பிக்கப்பட்டது.',
    toastLogoUpdated: 'Logo புதுப்பிக்கப்பட்டது.',
    toastLogoRemoved: 'Logo நீக்கப்பட்டது.',
    toastBgUpdated: 'பின்னணிப் படம் புதுப்பிக்கப்பட்டது.',
    toastWaCopied: 'WhatsApp உரை நகலெடுக்கப்பட்டது.',
    toastPosterSaved: 'படம் சேமிக்கப்பட்டது. WhatsApp இல் இணைக்கவும்.',
    toastPosterDownloaded: 'Roster படம் பதிவிறக்கப்பட்டது.',
    toastShareOpened: 'பகிர்வு மெனுவைத் திறந்தது.',
    toastReportCopied: 'மாத அறிக்கை நகலெடுக்கப்பட்டது.',
    toastReportPngDownloaded: 'அறிக்கை PNG பதிவிறக்கப்பட்டது.',
    toastBackupExported: 'Backup கோப்பு பதிவிறக்கப்பட்டது.',
    toastBackupImported: 'Backup மீட்டமைக்கப்பட்டது.',
    toastStaffAdded: 'ஊழியர் சேர்க்கப்பட்டார்.',
    toastForceSynced: 'Cloud உடன் ஒத்திசைப்பட்டது.'
  }
};

const getOrCreateDeviceId = () => {
  try {
    let id = localStorage.getItem('shop_device_id');
    if (!id) {
      id = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('shop_device_id', id);
    }
    return id;
  } catch (err) {
    return 'dev_fallback';
  }
};

const getDeviceSummaryLabel = () => {
  if (typeof navigator === 'undefined') return 'Browser Device';
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isMac = /Mac/i.test(platform) && !isIOS;
  const isWin = /Win/i.test(platform);

  let osLabel = 'Web Device';
  if (isAndroid) {
    const match = ua.match(/Android\s+([\d.]+)/i);
    osLabel = match ? `Android ${match[1]}` : 'Android Phone';
  } else if (isIOS) {
    osLabel = /iPad/i.test(ua) ? 'iPadOS' : 'iPhone (iOS)';
  } else if (isWin) {
    osLabel = 'Windows PC';
  } else if (isMac) {
    osLabel = 'macOS';
  }

  let browserLabel = 'Browser';
  if (/Edg\//i.test(ua)) browserLabel = 'Edge';
  else if (/OPR\//i.test(ua) || /Opera/i.test(ua)) browserLabel = 'Opera';
  else if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) browserLabel = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browserLabel = 'Safari';
  else if (/Firefox\//i.test(ua)) browserLabel = 'Firefox';

  return `${osLabel} • ${browserLabel}`;
};

const formatTimestampShort = (ts) => {
  if (!ts) return '-';
  try {
    const d = new Date(Number(ts));
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleString([], {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (err) {
    return '-';
  }
};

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

const shiftTimeByMinutes24 = (time24, deltaMins) => {
  const base = time24 && time24.includes(':') ? time24 : '08:00';
  const [h, m] = base.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return '08:00';
  const total = (((h * 60 + m + deltaMins) % (24 * 60)) + 24 * 60) % (24 * 60);
  const nh = Math.floor(total / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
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

function Time12Picker({ label, value24, onChange24, onClose }) {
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
    <div className={`${CARD_3D_SUB} p-2.5 space-y-2 border-emerald-500/30`}>
      <div className="flex items-center justify-between">
        <label className="text-[11px] text-emerald-300 font-extrabold tracking-wide">{label}</label>
        <div className="flex items-center gap-2">
          {value24 && (
            <button
              type="button"
              onClick={() => onChange24('')}
              className="text-[10px] text-rose-400 hover:underline font-bold"
            >
              Clear
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-md font-extrabold"
            >
              Done
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {QUICK_TIME_PRESETS.map((preset) => {
          const active = value24 === preset.value24;
          return (
            <button
              key={preset.value24}
              type="button"
              onClick={() => onChange24(preset.value24)}
              className={`text-[10px] px-2 py-1 rounded-lg font-extrabold whitespace-nowrap transition-all ${
                active
                  ? 'bg-emerald-400 text-slate-950 shadow-[0_3px_10px_rgba(16,185,129,0.45)]'
                  : 'bg-slate-800/90 text-slate-300 border border-slate-700/70 hover:text-emerald-300'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onChange24(shiftTimeByMinutes24(value24, -15))}
          className="text-[10px] px-2 py-1 rounded-lg font-extrabold whitespace-nowrap bg-slate-800 text-amber-300 border border-amber-500/30"
        >
          -15m
        </button>
        <button
          type="button"
          onClick={() => onChange24(shiftTimeByMinutes24(value24, 15))}
          className="text-[10px] px-2 py-1 rounded-lg font-extrabold whitespace-nowrap bg-slate-800 text-sky-300 border border-sky-500/30"
        >
          +15m
        </button>
        <button
          type="button"
          onClick={() => onChange24(shiftTimeByMinutes24(value24, 30))}
          className="text-[10px] px-2 py-1 rounded-lg font-extrabold whitespace-nowrap bg-slate-800 text-emerald-300 border border-emerald-500/30"
        >
          +30m
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        <select
          value={h12}
          onChange={(e) => handleHourChange(e.target.value)}
          className={`${INPUT_3D} text-xs font-bold px-2 py-1.5 flex-1`}
        >
          <option value="">Hr</option>
          {Array.from({ length: 12 }, (_, idx) => {
            const val = String(idx + 1).padStart(2, '0');
            return <option key={val} value={val}>{val}</option>;
          })}
        </select>

        <span className="text-emerald-400 font-extrabold text-xs">:</span>

        <select
          value={h12 ? min : ''}
          onChange={(e) => handleMinChange(e.target.value)}
          className={`${INPUT_3D} text-xs font-bold px-2 py-1.5 flex-1`}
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
          className="bg-gradient-to-b from-emerald-500/25 to-emerald-700/25 text-emerald-300 text-xs font-extrabold px-2 py-1.5 rounded-xl border border-emerald-400/40 shadow-[0_3px_8px_rgba(16,185,129,0.2)] focus:outline-none"
        >
          <option value="AM" className="bg-slate-900 text-white">AM</option>
          <option value="PM" className="bg-slate-900 text-white">PM</option>
        </select>
      </div>
    </div>
  );
}

export default function App() {
  const [deviceId] = useState(() => getOrCreateDeviceId());
  const [deviceLabel] = useState(() => getDeviceSummaryLabel());

  const [appLang, setAppLang] = useState(() => {
    const saved = localStorage.getItem('shop_app_lang');
    return ['en', 'si', 'ta'].includes(saved) ? saved : 'en';
  });

  const t = (key) => TRANSLATIONS[appLang]?.[key] || TRANSLATIONS.en[key] || key;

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

  const [isPassSectionUnlocked, setIsPassSectionUnlocked] = useState(false);
  const [passAccessInput, setPassAccessInput] = useState('');
  const [passAccessError, setPassAccessError] = useState('');

  const isUnlocked = userRole === 'admin' || userRole === 'viewer';
  const isAdmin = userRole === 'admin';
  const isViewer = userRole === 'viewer';

  const [activeTab, setActiveTab] = useState('roster');
  const [settingsSubTab, setSettingsSubTab] = useState('access');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [reportStaffId, setReportStaffId] = useState('all');
  const [branchFilter, setBranchFilter] = useState('All');
  const [statusMsg, setStatusMsg] = useState('');

  const [editingTimeSlot, setEditingTimeSlot] = useState(null);
  const [secondShiftOpenMap, setSecondShiftOpenMap] = useState({});

  const [activeSessions, setActiveSessions] = useState({});
  const hasRegisteredSessionRef = useRef(false);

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
      { id: '1', name: 'Kamal', role: 'Supervisor', defaultBranch: 'Dhalugama', photo: '' },
      { id: '2', name: 'Nimal', role: 'Cashier', defaultBranch: 'Kelaniya', photo: '' },
      { id: '3', name: 'Sunil', role: 'Staff', defaultBranch: 'Jude Place', photo: '' }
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
    setSecondShiftOpenMap({});
    setEditingTimeSlot(null);
  }, [selectedDate]);

  const handleLanguageChange = (langCode) => {
    if (!['en', 'si', 'ta'].includes(langCode)) return;
    setAppLang(langCode);
    localStorage.setItem('shop_app_lang', langCode);
    setTimeout(() => {
      showToast(TRANSLATIONS[langCode].toastLangChanged);
    }, 0);
  };

  useEffect(() => {
    if (isViewer && activeTab === 'settings') {
      setActiveTab('roster');
    }
  }, [isViewer, activeTab]);

  useEffect(() => {
    if (!isAdmin || activeTab !== 'settings' || settingsSubTab !== 'access') {
      setIsPassSectionUnlocked(false);
      setPassAccessInput('');
      setPassAccessError('');
    }
  }, [isAdmin, activeTab, settingsSubTab]);

  const registerDeviceSessionInCloud = async (roleToRegister, roomOverride) => {
    const cleanRoom = (roomOverride || syncRoomId || 'shop-roster-main').trim();
    if (!cleanRoom || !roleToRegister) return;

    const now = Date.now();
    const existing = activeSessions[deviceId];
    const sessionRecord = {
      deviceId,
      label: deviceLabel,
      role: roleToRegister,
      loggedInAt: existing?.loggedInAt || now,
      lastSeen: now
    };

    hasRegisteredSessionRef.current = true;
    try {
      await setDoc(
        doc(db, 'rosters', cleanRoom),
        {
          activeSessions: {
            [deviceId]: sessionRecord
          }
        },
        { merge: true }
      );
    } catch (err) {
      console.error('Session register error:', err);
    }
  };

  const removeDeviceSessionFromCloud = async (targetDeviceId) => {
    if (!isAdmin || !targetDeviceId) return;
    const cleanRoom = (syncRoomId || 'shop-roster-main').trim();
    if (!cleanRoom) return;

    setActiveSessions((prev) => {
      const copy = { ...prev };
      delete copy[targetDeviceId];
      return copy;
    });

    try {
      await setDoc(
        doc(db, 'rosters', cleanRoom),
        {
          activeSessions: {
            [targetDeviceId]: deleteField()
          }
        },
        { merge: true }
      );
      if (targetDeviceId === deviceId) {
        hasRegisteredSessionRef.current = false;
        setUserRole('');
        sessionStorage.removeItem('shop_user_role');
      } else {
        showToast(t('toastDeviceRemoved'));
      }
    } catch (err) {
      console.error('Remove device session error:', err);
    }
  };

  useEffect(() => {
    if (!isUnlocked) return;
    const cleanRoom = (syncRoomId || 'shop-roster-main').trim();
    if (!cleanRoom) return;

    registerDeviceSessionInCloud(userRole, cleanRoom);

    const interval = setInterval(() => {
      registerDeviceSessionInCloud(userRole, cleanRoom);
    }, 60000);

    return () => clearInterval(interval);
  }, [isUnlocked, userRole, syncRoomId]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === adminPassword) {
      setUserRole('admin');
      sessionStorage.setItem('shop_user_role', 'admin');
      setPasswordInput('');
      setLoginError('');
      registerDeviceSessionInCloud('admin');
      showToast(t('toastAdminLogin'));
    } else if (passwordInput === viewerPassword) {
      setUserRole('viewer');
      sessionStorage.setItem('shop_user_role', 'viewer');
      setActiveTab('roster');
      setPasswordInput('');
      setLoginError('');
      registerDeviceSessionInCloud('viewer');
      showToast(t('toastViewerLogin'));
    } else {
      setLoginError(t('wrongPassword'));
    }
  };

  const handleLockApp = () => {
    setIsPassSectionUnlocked(false);
    setPassAccessInput('');
    setPassAccessError('');
    setEditingTimeSlot(null);
    setSecondShiftOpenMap({});
    hasRegisteredSessionRef.current = false;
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

  const handleUnlockPasswordSection = () => {
    if (passAccessInput.trim() === DEV_ACCESS_PASSCODE) {
      setIsPassSectionUnlocked(true);
      setPassAccessInput('');
      setPassAccessError('');
    } else {
      setPassAccessError(t('devAccessWrongPass'));
    }
  };

  const handleSavePasswords = () => {
    if (!isPassSectionUnlocked) {
      setPassAccessError(t('devAccessWrongPass'));
      return;
    }

    const nextAdmin = newAdminPassInput.trim() || adminPassword;
    const nextViewer = newViewerPassInput.trim() || viewerPassword;

    if (nextAdmin.length < 4 || nextViewer.length < 4) {
      alert('Both Admin and Viewer passwords must be at least 4 characters.');
      return;
    }
    if (nextAdmin === nextViewer) {
      alert('Admin password and Viewer password must be different.');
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
    showToast(t('toastPassSaved'));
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

          const sessionsMap = data.activeSessions && typeof data.activeSessions === 'object'
            ? data.activeSessions
            : {};
          setActiveSessions(sessionsMap);

          const savedRole = sessionStorage.getItem('shop_user_role');
          if (
            (savedRole === 'admin' || savedRole === 'viewer') &&
            hasRegisteredSessionRef.current &&
            !sessionsMap[deviceId]
          ) {
            hasRegisteredSessionRef.current = false;
            setUserRole('');
            sessionStorage.removeItem('shop_user_role');
            setLoginError(t('sessionRevokedMsg'));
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
  }, [syncRoomId, deviceId]);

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
      alert('Storage limit reached for photos. Please use smaller photos.');
    }
  }, [staffList]);

  useEffect(() => {
    localStorage.setItem('shop_roster_v2', JSON.stringify(rosterData));
  }, [rosterData]);

  const handleApplySyncRoom = () => {
    if (!isAdmin) return;
    const cleaned = syncRoomInput.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
    if (!cleaned) {
      alert('Please enter a valid Sync Room Code.');
      return;
    }
    hasRegisteredSessionRef.current = false;
    setSyncRoomInput(cleaned);
    setSyncRoomId(cleaned);
    localStorage.setItem('shop_sync_room', cleaned);
    showToast(`${t('toastRoomConnected')} ${cleaned}`);
  };

  const getRolePriority = (role = '') => {
    const r = role.toLowerCase();
    if (r.includes('supervisor')) return 1;
    if (r.includes('cashier')) return 2;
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
      alert('Please enter a staff name.');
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
    showToast(t('toastStaffUpdated'));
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
          className={`${sizeClasses} rounded-full object-cover border-2 border-emerald-400/75 shadow-[0_6px_14px_rgba(16,185,129,0.3)] shrink-0`}
        />
      );
    }

    return (
      <div
        className={`${sizeClasses} rounded-full bg-gradient-to-br from-emerald-400/30 via-emerald-600/20 to-slate-900 text-emerald-300 border border-t-emerald-300/60 border-emerald-500/40 flex items-center justify-center font-extrabold shadow-[0_6px_14px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)] shrink-0`}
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
        showToast(t('toastLogoUpdated'));
      } catch (err) {
        alert('Logo image is too large.');
      }
    });
  };

  const removeShopLogo = () => {
    if (!isAdmin) return;
    localStorage.removeItem('shop_logo');
    setShopLogo('');
    showToast(t('toastLogoRemoved'));
  };

  const handleBgUpload = (e) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    compressImageFile(file, 1080, 0.75, (compressedDataUrl) => {
      try {
        localStorage.setItem('shop_bg_image', compressedDataUrl);
        setBgImage(compressedDataUrl);
        showToast(t('toastBgUpdated'));
      } catch (err) {
        alert('Image is too large. Please choose another image.');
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

  const handleOpenSecondShift = (staff) => {
    if (!isAdmin) return;
    setSecondShiftOpenMap((prev) => ({ ...prev, [staff.id]: true }));
    if (getShift(staff).isOff) {
      updateShift(staff, 'isOff', false);
    }
  };

  const handleRemoveSecondShift = (staff) => {
    if (!isAdmin) return;
    setSecondShiftOpenMap((prev) => ({ ...prev, [staff.id]: false }));
    if (editingTimeSlot === `${staff.id}:s2In` || editingTimeSlot === `${staff.id}:s2Out`) {
      setEditingTimeSlot(null);
    }
    const dateData = rosterData[selectedDate] || {};
    const currentShift = getShift(staff, selectedDate);
    const updated = {
      ...currentShift,
      s2In: '',
      s2Out: ''
    };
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
      alert(`No roster records found for ${prevDate}.`);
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
    setSecondShiftOpenMap({});
    pushStateToCloud({ rosterData: nextRoster });
    showToast(`${prevDate} -> ${selectedDate}`);
  };

  const applyPreset = (staff, type) => {
    if (!isAdmin) return;
    const currentShift = getShift(staff);
    let updatedShift = currentShift;

    if (type === 'full') {
      updatedShift = { ...currentShift, s1In: '05:30', s1Out: '21:00', s2In: '', s2Out: '', isOff: false };
      setSecondShiftOpenMap((prev) => ({ ...prev, [staff.id]: false }));
    } else if (type === 'split3') {
      updatedShift = { ...currentShift, s1In: '05:30', s1Out: '13:00', s2In: '16:00', s2Out: '21:00', isOff: false };
      setSecondShiftOpenMap((prev) => ({ ...prev, [staff.id]: true }));
    } else if (type === 'off') {
      updatedShift = { ...currentShift, s1In: '', s1Out: '', s2In: '', s2Out: '', isOff: true };
      setSecondShiftOpenMap((prev) => ({ ...prev, [staff.id]: false }));
    }

    if (editingTimeSlot && editingTimeSlot.startsWith(`${staff.id}:`)) {
      setEditingTimeSlot(null);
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

  const toggleTimeSlotEditor = (staffId, field) => {
    const slotKey = `${staffId}:${field}`;
    setEditingTimeSlot((prev) => (prev === slotKey ? null : slotKey));
  };

  const renderTapToEditTimeRow = (staff, field, label, value24, accentColor = 'emerald') => {
    const slotKey = `${staff.id}:${field}`;
    const isOpen = editingTimeSlot === slotKey;
    const formatted = value24 ? formatTime12h(value24) : t('tapToSet');

    const pillCls =
      accentColor === 'amber'
        ? value24
          ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
          : 'bg-slate-800/80 text-slate-400 border-slate-700/70'
        : value24
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
          : 'bg-slate-800/80 text-slate-400 border-slate-700/70';

    return (
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => toggleTimeSlotEditor(staff.id, field)}
          className={`w-full px-3 py-2 rounded-xl border flex items-center justify-between text-left transition-all active:scale-[0.99] ${
            isOpen
              ? 'bg-slate-800/95 border-emerald-400/70 shadow-[0_6px_14px_rgba(16,185,129,0.2)]'
              : 'bg-slate-900/85 hover:bg-slate-800/75 border-slate-700/60 shadow-[0_4px_10px_rgba(0,0,0,0.45)]'
          }`}
        >
          <span className="text-xs font-semibold text-slate-300">{label}</span>
          <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-lg border ${pillCls}`}>
            {formatted}
          </span>
        </button>

        {isOpen && (
          <Time12Picker
            label={label}
            value24={value24}
            onChange24={(val) => updateShift(staff, field, val)}
            onClose={() => setEditingTimeSlot(null)}
          />
        )}
      </div>
    );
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
      showToast(t('toastWaCopied'));
    } catch (err) {
      alert('Unable to copy text.');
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
        showToast(t('toastPosterDownloaded'));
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
            showToast(t('toastShareOpened'));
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
        showToast(t('toastPosterSaved'));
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
      showToast(`${detail.name} - ${t('toastReportCopied')}`);
    } catch (err) {
      alert('Unable to copy report.');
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
    showToast(`${detail.name} - ${t('toastReportPngDownloaded')}`);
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
    showToast(t('toastBackupExported'));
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
          alert('Invalid backup file.');
          return;
        }

        if (!confirm('Replace current staff and roster data with the backup file?')) {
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

        showToast(t('toastBackupImported'));
      } catch (err) {
        alert('Error reading backup file.');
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
    showToast(t('toastStaffAdded'));
  };

  const handleDeleteStaff = (id) => {
    if (!isAdmin) return;
    if (confirm('Delete this staff member?')) {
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

  const sortedSessions = Object.values(activeSessions || {})
    .filter(Boolean)
    .sort((a, b) => (b.lastSeen || b.loggedInAt || 0) - (a.lastSeen || a.loggedInAt || 0));

  const syncBadge = {
    live: { label: t('liveSync'), cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35 shadow-[0_3px_10px_rgba(16,185,129,0.25)]' },
    syncing: { label: t('syncing'), cls: 'bg-amber-500/15 text-amber-300 border-amber-500/35 shadow-[0_3px_10px_rgba(245,158,11,0.25)]' },
    connecting: { label: t('connecting'), cls: 'bg-sky-500/15 text-sky-300 border-sky-500/35 shadow-[0_3px_10px_rgba(56,189,248,0.25)]' },
    error: { label: t('syncError'), cls: 'bg-rose-500/15 text-rose-300 border-rose-500/35 shadow-[0_3px_10px_rgba(244,63,94,0.25)]' }
  }[syncState] || { label: t('liveSync'), cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35' };

  const settingsTabs = [
    {
      id: 'access',
      label: t('settingsSubAccess'),
      icon: KeyRound,
      activeStyle:
        'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 text-slate-950 border-t border-emerald-200 border-b-2 border-emerald-950 -translate-y-0.5 shadow-[0_8px_18px_-3px_rgba(16,185,129,0.55),inset_0_1px_0_rgba(255,255,255,0.45)]',
      idleStyle:
        'bg-slate-900/80 text-slate-300 border-t border-slate-700/60 border-b-2 border-slate-950 hover:text-emerald-300',
      iconActive: 'text-slate-950',
      iconIdle: 'text-emerald-400'
    },
    {
      id: 'sync',
      label: t('settingsSubSync'),
      icon: CloudCog,
      activeStyle:
        'bg-gradient-to-b from-sky-400 via-sky-500 to-indigo-700 text-slate-950 border-t border-sky-200 border-b-2 border-indigo-950 -translate-y-0.5 shadow-[0_8px_18px_-3px_rgba(56,189,248,0.55),inset_0_1px_0_rgba(255,255,255,0.45)]',
      idleStyle:
        'bg-slate-900/80 text-slate-300 border-t border-slate-700/60 border-b-2 border-slate-950 hover:text-sky-300',
      iconActive: 'text-slate-950',
      iconIdle: 'text-sky-400'
    },
    {
      id: 'shop',
      label: t('settingsSubShop'),
      icon: Palette,
      activeStyle:
        'bg-gradient-to-b from-amber-300 via-amber-500 to-orange-600 text-slate-950 border-t border-amber-100 border-b-2 border-orange-950 -translate-y-0.5 shadow-[0_8px_18px_-3px_rgba(245,158,11,0.55),inset_0_1px_0_rgba(255,255,255,0.5)]',
      idleStyle:
        'bg-slate-900/80 text-slate-300 border-t border-slate-700/60 border-b-2 border-slate-950 hover:text-amber-300',
      iconActive: 'text-slate-950',
      iconIdle: 'text-amber-400'
    }
  ];

  const bottomNavTabs = [
    {
      id: 'roster',
      label: t('navRoster'),
      icon: Clock,
      activeBtn:
        'bg-gradient-to-b from-emerald-500/25 to-emerald-900/30 text-emerald-300 border-t border-emerald-400/50 border-b-2 border-emerald-950 -translate-y-1 shadow-[0_8px_16px_-3px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.15)]',
      idleBtn: 'text-slate-400 hover:text-emerald-300 border border-transparent',
      iconActive: 'text-emerald-300 drop-shadow-[0_0_8px_rgba(16,185,129,0.7)]',
      iconIdle: 'text-slate-400'
    },
    {
      id: 'report',
      label: t('navReport'),
      icon: BarChart3,
      activeBtn:
        'bg-gradient-to-b from-sky-500/25 to-indigo-900/30 text-sky-300 border-t border-sky-400/50 border-b-2 border-indigo-950 -translate-y-1 shadow-[0_8px_16px_-3px_rgba(56,189,248,0.45),inset_0_1px_0_rgba(255,255,255,0.15)]',
      idleBtn: 'text-slate-400 hover:text-sky-300 border border-transparent',
      iconActive: 'text-sky-300 drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]',
      iconIdle: 'text-slate-400'
    },
    {
      id: 'staff',
      label: t('navStaff'),
      icon: Users,
      activeBtn:
        'bg-gradient-to-b from-violet-500/25 to-purple-900/30 text-violet-300 border-t border-violet-400/50 border-b-2 border-purple-950 -translate-y-1 shadow-[0_8px_16px_-3px_rgba(168,85,247,0.45),inset_0_1px_0_rgba(255,255,255,0.15)]',
      idleBtn: 'text-slate-400 hover:text-violet-300 border border-transparent',
      iconActive: 'text-violet-300 drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]',
      iconIdle: 'text-slate-400'
    },
    ...(isAdmin
      ? [
          {
            id: 'settings',
            label: t('navSettings'),
            icon: Settings,
            activeBtn:
              'bg-gradient-to-b from-amber-500/25 to-orange-900/30 text-amber-300 border-t border-amber-400/50 border-b-2 border-orange-950 -translate-y-1 shadow-[0_8px_16px_-3px_rgba(245,158,11,0.45),inset_0_1px_0_rgba(255,255,255,0.15)]',
            idleBtn: 'text-slate-400 hover:text-amber-300 border border-transparent',
            iconActive: 'text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.7)]',
            iconIdle: 'text-slate-400'
          }
        ]
      : [])
  ];

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-950/40 via-slate-950 to-black text-slate-100 flex items-center justify-center p-4 font-sans">
        <div className={`w-full max-w-sm ${CARD_3D} p-6 space-y-5`}>
          <div className="text-center space-y-2">
            {shopLogo ? (
              <img
                src={shopLogo}
                alt="Shop Logo"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-400/70 mx-auto shadow-[0_10px_22px_rgba(16,185,129,0.35)]"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-emerald-400/25 to-emerald-800/25 border-t border-emerald-300/50 border-b-2 border-emerald-950 flex items-center justify-center mx-auto text-emerald-400 shadow-[0_8px_18px_rgba(16,185,129,0.3)]">
                <Lock className="w-7 h-7" />
              </div>
            )}
            <h1 className="text-lg font-extrabold text-white tracking-wide">{shopName}</h1>
            <p className="text-xs text-slate-400">
              {t('loginPrompt')}
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-3">
            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1">{t('passwordLabel')}</label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (loginError) setLoginError('');
                }}
                placeholder={t('passwordPlaceholder')}
                className={`${INPUT_3D} w-full text-sm px-3.5 py-2.5`}
                required
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 font-medium">{loginError}</p>
            )}

            <button
              type="submit"
              className={`${BTN_3D_EMERALD} w-full py-2.5 px-4 rounded-xl text-sm`}
            >
              {t('loginBtn')}
            </button>
          </form>

          <div className={`${CARD_3D_SUB} p-3 text-[11px] text-slate-400 space-y-1`}>
            <p>• {t('adminRule')}</p>
            <p>• {t('viewerRule')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 pb-28 font-sans relative">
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

      <header className="bg-gradient-to-b from-slate-900/95 to-slate-950/95 backdrop-blur-xl border-b border-b-black border-t border-t-slate-700/60 sticky top-0 z-20 px-4 py-2.5 flex items-center justify-between shadow-[0_10px_24px_rgba(0,0,0,0.75)] gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <label className={`relative group shrink-0 ${isAdmin ? 'cursor-pointer' : 'cursor-default'}`} title={isAdmin ? t('changeLogoBtn') : shopName}>
            {shopLogo ? (
              <img
                src={shopLogo}
                alt="Shop Logo"
                className="w-11 h-11 rounded-xl object-cover border-2 border-emerald-400/70 shadow-[0_6px_14px_rgba(16,185,129,0.3)]"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 border-t border-emerald-400/50 border-b-2 border-black flex flex-col items-center justify-center text-emerald-400 shadow-[0_6px_12px_rgba(0,0,0,0.7)]">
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
            <h1 className="text-base font-extrabold text-emerald-400 leading-tight truncate drop-shadow-[0_2px_6px_rgba(16,185,129,0.25)]">{shopName}</h1>
            <p className="text-[11px] text-slate-400 truncate">Dhalugama • Kelaniya • Jude Place</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className={`text-[9px] px-2 py-0.5 rounded-full border font-extrabold ${
              isAdmin
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40 shadow-[0_3px_8px_rgba(16,185,129,0.2)]'
                : 'bg-sky-500/15 text-sky-300 border-sky-400/40 shadow-[0_3px_8px_rgba(56,189,248,0.2)]'
            }`}>
              {isAdmin ? t('adminBadge') : t('viewerBadge')}
            </span>
            <span className={`text-[9px] px-2 py-0.5 rounded-full border font-extrabold flex items-center gap-1 ${syncBadge.cls}`}>
              <Cloud className="w-2.5 h-2.5" />
              {syncBadge.label}
            </span>
            <button
              type="button"
              onClick={handleLockApp}
              className="text-[9px] px-2 py-0.5 rounded-full border-t border-slate-600/70 border-b-2 border-black bg-gradient-to-b from-slate-800 to-slate-950 text-slate-200 hover:text-white font-extrabold flex items-center gap-1 shadow-[0_4px_10px_rgba(0,0,0,0.6)] active:translate-y-0.5"
              title={t('lockBtn')}
            >
              <Lock className="w-2.5 h-2.5 text-amber-400" />
              {t('lockBtn')}
            </button>
          </div>
          <span className="text-[9px] text-slate-400 font-medium">5:30 AM - 9:00 PM</span>
        </div>
      </header>

      {statusMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-30 bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 text-slate-950 text-xs font-extrabold px-4 py-2 rounded-full border border-emerald-100/70 shadow-[0_10px_24px_rgba(16,185,129,0.55)]">
          {statusMsg}
        </div>
      )}

      {showPosterPicker && isAdmin && (
        <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5">
          <div className={`${CARD_3D} border-slate-700 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden`}>
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">
                  10 Dark Posters (Preview & Select)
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
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition-all ${
                  posterActionMode === 'whatsapp'
                    ? 'bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-slate-950 border-emerald-200/70 shadow-[0_6px_14px_rgba(37,211,102,0.4)]'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                <Share2 className="w-3.5 h-3.5" />
                WhatsApp Send
              </button>
              <button
                type="button"
                onClick={() => setPosterActionMode('download')}
                className={`flex-1 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition-all ${
                  posterActionMode === 'download'
                    ? `${BTN_3D_EMERALD}`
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
                <span>Rendering 10 poster previews...</span>
              </div>
            ) : zoomedPosterObj ? (
              <div className="p-4 overflow-y-auto flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setZoomedPosterId(null)}
                    className="text-xs font-bold text-emerald-400 hover:underline"
                  >
                    ← Back to all 10 posters
                  </button>
                  <span className="text-xs font-bold text-white">{zoomedPosterObj.label}</span>
                </div>
                <div className="rounded-xl overflow-hidden border-2 border-emerald-400 bg-black shadow-xl">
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
                      className={`rounded-xl border-2 overflow-hidden cursor-pointer transition-all bg-slate-950 flex flex-col shadow-lg ${
                        isSelected
                          ? 'border-emerald-400 ring-2 ring-emerald-400/35 -translate-y-0.5'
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

            <div className="p-3.5 border-t border-slate-800 bg-slate-950/90 space-y-2">
              <div className="text-[11px] text-slate-300 flex items-center justify-between px-1">
                <span>Selected Poster:</span>
                <span className="font-bold text-emerald-400">
                  {VECTOR_POSTERS.find(p => p.id === selectedPosterId)?.label}
                </span>
              </div>
              <button
                type="button"
                disabled={isExportingPoster || isRenderingThumbs}
                onClick={() => executeSelectedPosterAction(selectedPosterId, posterActionMode)}
                className="w-full bg-gradient-to-b from-[#4ade80] via-[#25D366] to-[#15803d] hover:brightness-105 disabled:opacity-60 text-slate-950 font-extrabold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 border-t border-emerald-100/80 border-b-2 border-emerald-950 shadow-[0_8px_20px_-3px_rgba(37,211,102,0.5)] active:translate-y-0.5"
              >
                {posterActionMode === 'download' ? (
                  <>
                    <Download className="w-4 h-4" />
                    {isExportingPoster ? 'Downloading...' : 'Download Selected Poster'}
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    {isExportingPoster ? 'Sending...' : 'Share Selected Poster to WhatsApp'}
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
            <div className={`${CARD_3D} p-3.5 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-semibold text-slate-200 flex items-center gap-2 shrink-0">
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  {t('dateLabel')}
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className={`${INPUT_3D} text-sm px-3 py-1.5`}
                />
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={copyPreviousDayRoster}
                  className="w-full bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-emerald-300 border-t border-emerald-400/35 border-b-2 border-slate-950 font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(0,0,0,0.6)] active:translate-y-0.5 transition-all"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {t('copyPrevDay')} ({getPreviousDateStr(selectedDate)})
                </button>
              )}

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {['All', ...BRANCHES].map(b => (
                  <button
                    key={b}
                    onClick={() => setBranchFilter(b)}
                    className={`text-xs px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                      branchFilter === b
                        ? `${BTN_3D_EMERALD} -translate-y-0.5`
                        : 'bg-gradient-to-b from-slate-800 to-slate-900 text-slate-400 border-t border-slate-700/60 border-b-2 border-slate-950 hover:text-slate-200'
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
                      className="bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-emerald-400 border-t border-emerald-400/40 border-b-2 border-slate-950 font-extrabold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(0,0,0,0.65)] active:translate-y-0.5 transition-all"
                    >
                      <Download className="w-4 h-4" />
                      {t('save10Posters')}
                    </button>
                    <button
                      type="button"
                      onClick={() => openPosterPicker('whatsapp')}
                      className="bg-gradient-to-b from-[#4ade80] via-[#25D366] to-[#15803d] hover:brightness-105 text-slate-950 border-t border-emerald-100/80 border-b-2 border-emerald-950 font-extrabold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_7px_16px_-3px_rgba(37,211,102,0.45)] active:translate-y-0.5 transition-all"
                    >
                      <Share2 className="w-4 h-4" />
                      {t('wa10Posters')}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={copyRosterWhatsAppText}
                      className="bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-slate-200 border-t border-slate-600/50 border-b-2 border-slate-950 font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_5px_12px_rgba(0,0,0,0.6)] active:translate-y-0.5 transition-all"
                    >
                      <Copy className="w-3.5 h-3.5 text-emerald-400" />
                      {t('copyWaText')}
                    </button>
                    <button
                      type="button"
                      onClick={shareRosterWhatsAppText}
                      className="bg-gradient-to-b from-emerald-900/90 to-emerald-950 hover:brightness-110 text-emerald-300 border-t border-emerald-400/40 border-b-2 border-black font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_5px_12px_rgba(16,185,129,0.25)] active:translate-y-0.5 transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      {t('sendWaText')}
                    </button>
                  </div>
                </>
              )}
            </div>

            {filteredStaff.length === 0 ? (
              <div className={`${CARD_3D} text-center py-10 text-slate-400 text-sm p-4`}>
                {t('noBranchStaff')}{isAdmin ? t('addStaffHint') : ''}
              </div>
            ) : (
              filteredStaff.map(staff => {
                const shift = getShift(staff);
                const stats = getDailyStats(shift);
                const isSplitBranch = !shift.isOff && shift.s1Branch !== shift.s2Branch && (shift.s2In || shift.s2Out);
                const hasSecondShiftData = Boolean(shift.s2In || shift.s2Out);
                const showSecondShift = !shift.isOff && (hasSecondShiftData || Boolean(secondShiftOpenMap[staff.id]));

                return (
                  <div
                    key={staff.id}
                    className={`${CARD_3D} p-4 transition-all ${
                      shift.isOff ? 'border-rose-500/35 opacity-85' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2.5 gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <StaffAvatar staff={staff} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-base text-white truncate">{staff.name}</h3>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs text-emerald-300 font-semibold">{staff.role}</span>
                            {isSplitBranch && (
                              <span className="text-[10px] bg-amber-500/15 text-amber-300 px-1.5 py-0.5 rounded border border-amber-500/30 font-bold">
                                {shift.s1Branch} → {shift.s2Branch}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        {shift.isOff ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-[0_3px_10px_rgba(244,63,94,0.2)]">{t('offDay')}</span>
                        ) : isAdmin ? (
                          <div className="space-y-0.5">
                            <div className="text-sm font-extrabold text-emerald-400">{t('totalPrefix')} {formatHours(stats.total)}</div>
                            {stats.otHours > 0 && (
                              <div className="text-[10px] font-bold text-amber-300">{t('otPrefix')} {formatHours(stats.otHours)}</div>
                            )}
                          </div>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            {t('activeBadge')}
                          </span>
                        )}
                      </div>
                    </div>

                    {isAdmin ? (
                      <>
                        <div className="flex gap-1.5 mb-3 overflow-x-auto pb-1">
                          <button
                            onClick={() => applyPreset(staff, 'full')}
                            className="text-[11px] font-bold bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-slate-200 px-2.5 py-1.5 rounded-xl border-t border-slate-600/50 border-b-2 border-slate-950 shadow-[0_4px_10px_rgba(0,0,0,0.55)] active:translate-y-0.5 whitespace-nowrap"
                          >
                            {t('fullShiftBtn')}
                          </button>
                          <button
                            onClick={() => applyPreset(staff, 'split3')}
                            className="text-[11px] font-bold bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-slate-200 px-2.5 py-1.5 rounded-xl border-t border-slate-600/50 border-b-2 border-slate-950 shadow-[0_4px_10px_rgba(0,0,0,0.55)] active:translate-y-0.5 whitespace-nowrap"
                          >
                            {t('splitShiftBtn')}
                          </button>
                          <button
                            onClick={() => applyPreset(staff, 'off')}
                            className="text-[11px] font-bold bg-gradient-to-b from-rose-900/80 to-rose-950 hover:brightness-110 text-rose-200 px-2.5 py-1.5 rounded-xl border-t border-rose-400/30 border-b-2 border-black shadow-[0_4px_10px_rgba(244,63,94,0.25)] active:translate-y-0.5 whitespace-nowrap"
                          >
                            {t('markOffBtn')}
                          </button>
                        </div>

                        {!shift.isOff && (
                          <div className="space-y-2.5">
                            <div className={`${CARD_3D_SUB} p-2.5 space-y-2`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] text-slate-200 font-bold">{t('session1Title')}</span>
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-emerald-400" />
                                  <select
                                    value={shift.s1Branch}
                                    onChange={(e) => updateShift(staff, 's1Branch', e.target.value)}
                                    className={`${INPUT_3D} text-emerald-300 text-[11px] font-bold px-2 py-1`}
                                  >
                                    {BRANCHES.map(b => (
                                      <option key={b} value={b}>{b}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                {renderTapToEditTimeRow(staff, 's1In', t('shiftOnLabel'), shift.s1In, 'emerald')}
                                {renderTapToEditTimeRow(staff, 's1Out', t('shiftOffLabel'), shift.s1Out, 'emerald')}
                              </div>
                            </div>

                            {!showSecondShift ? (
                              <button
                                type="button"
                                onClick={() => handleOpenSecondShift(staff)}
                                className="w-full py-2 px-3 rounded-xl bg-gradient-to-b from-slate-800/90 to-slate-950 hover:from-slate-800 hover:to-slate-900 text-amber-300 border-t border-amber-400/35 border-b-2 border-black text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-[0_5px_12px_rgba(0,0,0,0.55)] active:translate-y-0.5 transition-all"
                              >
                                <Plus className="w-3.5 h-3.5 text-amber-400" />
                                {t('addSecondShiftBtn')}
                              </button>
                            ) : (
                              <div className={`${CARD_3D_SUB} p-2.5 space-y-2 border-amber-500/25`}>
                                <div className="flex justify-between items-center gap-2 flex-wrap">
                                  <span className="text-[11px] text-slate-200 font-bold flex items-center gap-1">
                                    <Coffee className="w-3 h-3 text-amber-400" />
                                    {t('session2Title')}
                                  </span>

                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    {stats.breakHours > 0 && (
                                      <span className="text-[10px] text-amber-300 font-bold bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-500/30">
                                        {t('breakPrefix')} {formatHours(stats.breakHours)}
                                      </span>
                                    )}
                                    <div className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3 text-emerald-400" />
                                      <select
                                        value={shift.s2Branch}
                                        onChange={(e) => updateShift(staff, 's2Branch', e.target.value)}
                                        className={`${INPUT_3D} text-emerald-300 text-[11px] font-bold px-2 py-1`}
                                      >
                                        {BRANCHES.map(b => (
                                          <option key={b} value={b}>{b}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveSecondShift(staff)}
                                      className="text-[10px] font-bold text-rose-300 hover:text-rose-200 bg-rose-950/70 border border-rose-500/30 px-2 py-0.5 rounded-md flex items-center gap-0.5"
                                    >
                                      <X className="w-3 h-3" />
                                      {t('removeSecondShiftBtn')}
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-1.5">
                                  {renderTapToEditTimeRow(staff, 's2In', t('reStartLabel'), shift.s2In, 'amber')}
                                  {renderTapToEditTimeRow(staff, 's2Out', t('finalOffLabel'), shift.s2Out, 'amber')}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className={`${CARD_3D_SUB} p-2.5 text-xs space-y-1`}>
                        {shift.isOff ? (
                          <p className="text-rose-400 font-semibold">{t('offDay')} ({shift.s1Branch})</p>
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
                              <p className="text-slate-400">{t('notAssigned')} ({shift.s1Branch})</p>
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
            <div className={`${CARD_3D} p-3.5 space-y-3`}>
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-200">{t('selectMonthLabel')}</label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className={`${INPUT_3D} text-sm px-3 py-1.5`}
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold flex items-center gap-1.5 mb-1">
                  <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                  {t('individualReportLabel')}
                </label>
                <select
                  value={reportStaffId}
                  onChange={(e) => setReportStaffId(e.target.value)}
                  className={`${INPUT_3D} w-full text-sm px-3 py-2`}
                >
                  <option value="all">{t('allStaffOption')}</option>
                  {sortStaffByPriority(staffList).map(s => (
                    <option key={s.id} value={s.id}>{s.name} — {s.role}</option>
                  ))}
                </select>
              </div>

              <p className="text-[11px] text-sky-300/90">
                {isAdmin ? t('adminReportNote') : t('viewerReportNote')}
              </p>
            </div>

            {individualDetail ? (
              <div className="space-y-3">
                <div className={`${CARD_3D} border-t-sky-400/60 p-4 space-y-3`}>
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-800 gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <StaffAvatar staff={individualDetail} size="lg" />
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-base text-white truncate">{individualDetail.name}</h3>
                        <p className="text-xs text-slate-400 truncate">
                          {individualDetail.role} • <span className="text-emerald-400">{individualDetail.defaultBranch}</span>
                        </p>
                      </div>
                    </div>
                    <span className="bg-sky-500/15 text-sky-300 border border-sky-400/35 text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 shadow-[0_4px_10px_rgba(56,189,248,0.2)]">
                      {selectedMonth}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className={`${CARD_3D_SUB} p-2.5`}>
                      <p className="text-[11px] text-slate-400">{t('workedDays')}</p>
                      <p className="text-sm font-extrabold text-white mt-0.5">{individualDetail.daysWorked} Days</p>
                    </div>
                    <div className={`${CARD_3D_SUB} p-2.5`}>
                      <p className="text-[11px] text-slate-400">{t('offDays')}</p>
                      <p className="text-sm font-extrabold text-rose-400 mt-0.5">{individualDetail.offDays} Days</p>
                    </div>
                    {isAdmin && (
                      <>
                        <div className={`${CARD_3D_SUB} p-2.5`}>
                          <p className="text-[11px] text-slate-400">{t('monthlyTotalHours')}</p>
                          <p className="text-sm font-extrabold text-emerald-400 mt-0.5">{formatHours(individualDetail.totalHours)}</p>
                        </div>
                        <div className={`${CARD_3D_SUB} p-2.5`}>
                          <p className="text-[11px] text-slate-400">{t('overtimeHours')}</p>
                          <p className="text-sm font-extrabold text-amber-300 mt-0.5">{formatHours(individualDetail.totalOtHours)}</p>
                        </div>
                      </>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => copyIndividualReportText(individualDetail)}
                        className="bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-sky-300 border-t border-sky-400/40 border-b-2 border-slate-950 font-extrabold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(0,0,0,0.65)] active:translate-y-0.5"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {t('copyReportBtn')}
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadIndividualReportPng(individualDetail)}
                        className={`${BTN_3D_EMERALD} py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t('savePngBtn')}
                      </button>
                    </div>
                  )}
                </div>

                <div className={`${CARD_3D} p-4 space-y-2.5`}>
                  <h4 className="text-xs font-extrabold text-slate-300 uppercase tracking-wide">
                    {t('dayByDayLog')} ({individualDetail.dayLogs.length})
                  </h4>

                  {individualDetail.dayLogs.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      {t('noMonthRecords')}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {individualDetail.dayLogs.map(log => (
                        <div
                          key={log.date}
                          className={`${CARD_3D_SUB} p-3 flex justify-between items-start gap-2`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-extrabold text-white">{log.date}</span>
                              <span className="text-[10px] bg-slate-800 text-sky-300 px-2 py-0.5 rounded border border-sky-500/25 font-bold">
                                {log.branchText}
                              </span>
                            </div>
                            {log.isOff ? (
                              <span className="text-xs font-semibold text-rose-400">{t('offDay')}</span>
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
                              <span className="text-xs font-extrabold text-rose-400">OFF</span>
                            ) : isAdmin ? (
                              <>
                                <div className="text-xs font-extrabold text-emerald-400">{formatHours(log.total)}</div>
                                {log.otHours > 0 && (
                                  <div className="text-[10px] font-bold text-amber-300">
                                    +{formatHours(log.otHours)} OT
                                  </div>
                                )}
                              </>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-300">{t('workedBadge')}</span>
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
                  <div key={item.id} className={`${CARD_3D} p-4`}>
                    <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800 gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <StaffAvatar staff={item} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-white truncate">{item.name}</h3>
                          <p className="text-xs text-slate-400 truncate">
                            {item.role} • <span className="text-emerald-400">{item.defaultBranch}</span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReportStaffId(item.id)}
                        className="bg-gradient-to-b from-sky-500/25 to-indigo-900/35 hover:brightness-110 text-sky-300 border-t border-sky-400/45 border-b-2 border-indigo-950 text-[11px] font-extrabold px-2.5 py-1.5 rounded-xl shrink-0 shadow-[0_4px_12px_rgba(56,189,248,0.25)] active:translate-y-0.5"
                      >
                        {t('viewDetailsBtn')}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className={`${CARD_3D_SUB} p-2.5`}>
                        <p className="text-[11px] text-slate-400">{t('workedDays')}</p>
                        <p className="text-sm font-extrabold text-white mt-0.5">{item.daysWorked} Days</p>
                      </div>
                      <div className={`${CARD_3D_SUB} p-2.5`}>
                        <p className="text-[11px] text-slate-400">{t('offDays')}</p>
                        <p className="text-sm font-extrabold text-rose-400 mt-0.5">{item.offDays} Days</p>
                      </div>
                      {isAdmin && (
                        <>
                          <div className={`${CARD_3D_SUB} p-2.5`}>
                            <p className="text-[11px] text-slate-400">{t('monthlyTotalHours')}</p>
                            <p className="text-sm font-extrabold text-emerald-400 mt-0.5">{formatHours(item.totalHours)}</p>
                          </div>
                          <div className={`${CARD_3D_SUB} p-2.5`}>
                            <p className="text-[11px] text-slate-400">{t('overtimeHours')}</p>
                            <p className="text-sm font-extrabold text-amber-300 mt-0.5">{formatHours(item.totalOtHours)}</p>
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
              <form onSubmit={handleAddStaff} className={`${CARD_3D} border-t-violet-400/50 p-4 space-y-3`}>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-violet-400" />
                  {t('addStaffTitle')}
                </h2>

                <div className="flex items-center gap-3 pt-1">
                  <label className="relative cursor-pointer shrink-0" title={t('roundPhotoTitle')}>
                    {newStaffPhoto ? (
                      <img
                        src={newStaffPhoto}
                        alt="New Staff"
                        className="w-14 h-14 rounded-full object-cover border-2 border-violet-400 shadow-[0_6px_14px_rgba(168,85,247,0.35)]"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-gradient-to-b from-slate-800 to-slate-950 border-t border-violet-400/50 border-b-2 border-black flex flex-col items-center justify-center text-violet-400 shadow-[0_6px_12px_rgba(0,0,0,0.65)]">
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
                    <p className="text-xs font-semibold text-slate-200">{t('roundPhotoTitle')}</p>
                    <p className="text-[11px] text-slate-400">{t('roundPhotoDesc')}</p>
                    {newStaffPhoto && (
                      <button
                        type="button"
                        onClick={() => setNewStaffPhoto('')}
                        className="text-[11px] text-rose-400 mt-0.5 underline font-semibold"
                      >
                        {t('removePhoto')}
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  placeholder={t('staffNamePlaceholder')}
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  className={`${INPUT_3D} w-full text-sm px-3 py-2`}
                  required
                />

                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">{t('roleLabel')}</label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className={`${INPUT_3D} w-full text-sm px-3 py-2`}
                  >
                    {ROLES.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 font-semibold block mb-1">{t('defaultBranchLabel')}</label>
                  <select
                    value={newStaffBranch}
                    onChange={(e) => setNewStaffBranch(e.target.value)}
                    className={`${INPUT_3D} w-full text-sm px-3 py-2`}
                  >
                    {BRANCHES.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className={`${BTN_3D_EMERALD} w-full py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5`}
                >
                  <Plus className="w-4 h-4" /> {t('addStaffBtn')}
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              {sortStaffByPriority(staffList).map(staff => {
                const isEditing = isAdmin && editingStaffId === staff.id;

                if (isEditing) {
                  return (
                    <div key={staff.id} className={`${CARD_3D} border-t-violet-400/70 p-4 space-y-3`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-violet-300 uppercase">{t('editStaffTitle')}</span>
                        <button
                          type="button"
                          onClick={() => setEditingStaffId(null)}
                          className="text-slate-400 hover:text-white text-xs flex items-center gap-1 font-semibold"
                        >
                          <X className="w-4 h-4" /> {t('cancelBtn')}
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="relative cursor-pointer shrink-0" title={t('tapPhotoHint')}>
                          {editPhoto ? (
                            <img
                              src={editPhoto}
                              alt={editName}
                              className="w-14 h-14 rounded-full object-cover border-2 border-violet-400"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-dashed border-violet-400/50 flex flex-col items-center justify-center text-violet-400">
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
                          <p className="text-xs text-slate-300">{t('tapPhotoHint')}</p>
                          {editPhoto && (
                            <button
                              type="button"
                              onClick={() => setEditPhoto('')}
                              className="text-[11px] text-rose-400 underline font-semibold"
                            >
                              {t('removePhoto')}
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">{t('nameLabel')}</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className={`${INPUT_3D} w-full text-sm px-3 py-2`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">{t('roleLabel')}</label>
                          <select
                            value={editRole}
                            onChange={(e) => setEditRole(e.target.value)}
                            className={`${INPUT_3D} w-full text-xs px-2.5 py-2`}
                          >
                            {ROLES.map(r => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">{t('branchLabel')}</label>
                          <select
                            value={editBranch}
                            onChange={(e) => setEditBranch(e.target.value)}
                            className={`${INPUT_3D} w-full text-xs px-2.5 py-2`}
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
                        className={`${BTN_3D_EMERALD} w-full py-2 rounded-xl text-xs flex items-center justify-center gap-1.5`}
                      >
                        <Check className="w-4 h-4" /> {t('saveChangesBtn')}
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={staff.id} className={`${CARD_3D} p-3.5 flex justify-between items-center gap-2`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <StaffAvatar staff={staff} size="md" />
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-sm text-white truncate">{staff.name}</h4>
                        <p className="text-xs text-slate-400 truncate">
                          <span className="text-violet-300 font-semibold">{staff.role}</span> • <span className="text-emerald-400">{staff.defaultBranch}</span>
                        </p>
                      </div>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditStaff(staff)}
                          className="bg-gradient-to-b from-slate-800 to-slate-900 text-emerald-400 hover:brightness-110 border-t border-emerald-400/35 border-b-2 border-slate-950 p-2 rounded-xl shadow-[0_4px_10px_rgba(0,0,0,0.6)] active:translate-y-0.5"
                          title={t('editStaffTitle')}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStaff(staff.id)}
                          className="bg-gradient-to-b from-rose-900/70 to-rose-950 text-rose-300 hover:brightness-110 border-t border-rose-400/35 border-b-2 border-black p-2 rounded-xl shadow-[0_4px_10px_rgba(0,0,0,0.6)] active:translate-y-0.5"
                          title={t('removeBtn')}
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
            <div className="bg-gradient-to-b from-slate-900/95 to-slate-950/95 backdrop-blur-xl p-2 rounded-2xl border border-t-slate-700/70 border-b-2 border-black grid grid-cols-3 gap-2 shadow-[0_10px_24px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.06)]">
              {settingsTabs.map(sub => {
                const IconComp = sub.icon;
                const active = settingsSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSettingsSubTab(sub.id)}
                    className={`py-2.5 px-2 rounded-xl text-[11px] font-extrabold flex flex-col items-center justify-center gap-1 transition-all ${
                      active ? sub.activeStyle : sub.idleStyle
                    }`}
                  >
                    <IconComp className={`w-4 h-4 ${active ? sub.iconActive : sub.iconIdle}`} />
                    <span className="truncate max-w-full">{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {settingsSubTab === 'access' && (
              <div className="space-y-3">
                <div className={`${CARD_3D} border-t-emerald-400/50 p-4 space-y-3`}>
                  <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Languages className="w-4 h-4 text-emerald-400" />
                    {t('languageTitle')}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {t('languageDesc')}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { code: 'si', label: 'සිංහල' },
                      { code: 'ta', label: 'தமிழ்' },
                      { code: 'en', label: 'English' }
                    ].map(item => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => handleLanguageChange(item.code)}
                        className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${
                          appLang === item.code
                            ? `${BTN_3D_EMERALD} -translate-y-0.5`
                            : 'bg-gradient-to-b from-slate-800 to-slate-900 text-slate-300 border-t border-slate-700/60 border-b-2 border-slate-950 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`${CARD_3D} border-t-amber-400/50 p-4 space-y-3`}>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Lock className="w-4 h-4 text-amber-400" />
                      {t('passwordsTitle')}
                    </h2>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/35 shadow-[0_3px_8px_rgba(245,158,11,0.2)]">
                      {t('devAccessOnlyTitle')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    {t('passwordsDesc')}
                  </p>

                  {!isPassSectionUnlocked ? (
                    <div className={`${CARD_3D_SUB} p-3 space-y-2.5`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-amber-300">{t('devAccessOnlyTitle')}</span>
                        <Lock className="w-3.5 h-3.5 text-amber-400" />
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {t('devAccessOnlyDesc')}
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value={passAccessInput}
                          onChange={(e) => {
                            setPassAccessInput(e.target.value);
                            if (passAccessError) setPassAccessError('');
                          }}
                          placeholder={t('devAccessPlaceholder')}
                          className={`${INPUT_3D} flex-1 text-xs px-3 py-2`}
                        />
                        <button
                          type="button"
                          onClick={handleUnlockPasswordSection}
                          className={`${BTN_3D_EMERALD} px-3.5 py-2 rounded-xl text-xs shrink-0`}
                        >
                          {t('devAccessUnlockBtn')}
                        </button>
                      </div>
                      {passAccessError && (
                        <p className="text-[11px] text-rose-400 font-semibold">{passAccessError}</p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between bg-emerald-500/15 border border-emerald-400/35 rounded-xl px-3 py-2 shadow-[0_4px_10px_rgba(16,185,129,0.2)]">
                        <span className="text-[11px] font-extrabold text-emerald-300">{t('devAccessOnlyTitle')} • Unlocked</span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPassSectionUnlocked(false);
                            setPassAccessInput('');
                            setPassAccessError('');
                          }}
                          className="text-[11px] font-bold text-slate-200 hover:text-white underline"
                        >
                          {t('devAccessLockBtn')}
                        </button>
                      </div>

                      <input
                        type="password"
                        value={newAdminPassInput}
                        onChange={(e) => setNewAdminPassInput(e.target.value)}
                        placeholder={t('newAdminPlaceholder')}
                        className={`${INPUT_3D} w-full text-xs px-3 py-2.5`}
                      />
                      <input
                        type="password"
                        value={newViewerPassInput}
                        onChange={(e) => setNewViewerPassInput(e.target.value)}
                        placeholder={t('newViewerPlaceholder')}
                        className={`${INPUT_3D} w-full text-xs px-3 py-2.5`}
                      />
                      <button
                        type="button"
                        onClick={handleSavePasswords}
                        className={`${BTN_3D_EMERALD} w-full py-2.5 px-3 rounded-xl text-xs`}
                      >
                        {t('savePasswordsBtn')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {settingsSubTab === 'sync' && (
              <div className="space-y-3">
                <div className={`${CARD_3D} border-t-sky-400/55 p-4 space-y-3`}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Cloud className="w-4 h-4 text-sky-400" />
                      {t('cloudSyncTitle')}
                    </h2>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-extrabold ${syncBadge.cls}`}>
                      {syncBadge.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {t('cloudSyncDesc')}
                  </p>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={syncRoomInput}
                      onChange={(e) => setSyncRoomInput(e.target.value)}
                      placeholder="shop-roster-main"
                      className={`${INPUT_3D} flex-1 text-xs font-mono px-3 py-2`}
                    />
                    <button
                      type="button"
                      onClick={handleApplySyncRoom}
                      className="bg-gradient-to-b from-sky-400 via-sky-500 to-indigo-700 text-slate-950 font-extrabold border-t border-sky-200 border-b-2 border-indigo-950 px-3.5 py-2 rounded-xl text-xs shadow-[0_6px_14px_rgba(56,189,248,0.4)] active:translate-y-0.5"
                    >
                      {t('connectBtn')}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      pushStateToCloud();
                      registerDeviceSessionInCloud(userRole);
                      showToast(t('toastForceSynced'));
                    }}
                    className="w-full bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-sky-300 border-t border-sky-400/40 border-b-2 border-slate-950 font-extrabold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(0,0,0,0.65)] active:translate-y-0.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t('forceSyncBtn')}
                  </button>
                </div>

                <div className={`${CARD_3D} border-t-emerald-400/50 p-4 space-y-3`}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-emerald-400" />
                      {t('loggedInDevicesTitle')} ({sortedSessions.length})
                    </h2>
                  </div>
                  <p className="text-xs text-slate-400">
                    {t('loggedInDevicesDesc')}
                  </p>

                  {sortedSessions.length === 0 ? (
                    <div className={`${CARD_3D_SUB} p-3 text-xs text-slate-400 text-center`}>
                      {t('noLoggedInDevices')}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {sortedSessions.map((sess) => {
                        const isCurrent = sess.deviceId === deviceId;
                        const roleIsAdmin = sess.role === 'admin';
                        return (
                          <div
                            key={sess.deviceId}
                            className={`${CARD_3D_SUB} p-3 flex items-start justify-between gap-2`}
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-extrabold text-white truncate">
                                  {sess.label || 'Browser Device'}
                                </span>
                                <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${
                                  roleIsAdmin
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                                    : 'bg-sky-500/15 text-sky-300 border-sky-400/35'
                                }`}>
                                  {roleIsAdmin ? t('adminBadge') : t('viewerBadge')}
                                </span>
                                {isCurrent && (
                                  <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40">
                                    {t('thisDeviceBadge')}
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-400 font-mono truncate">
                                ID: {sess.deviceId}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {t('loginTimeLabel')} <span className="text-slate-200">{formatTimestampShort(sess.loggedInAt)}</span> • {t('lastSeenLabel')} <span className="text-emerald-300">{formatTimestampShort(sess.lastSeen)}</span>
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeDeviceSessionFromCloud(sess.deviceId)}
                              className="bg-gradient-to-b from-rose-900/80 to-rose-950 hover:brightness-110 text-rose-200 border-t border-rose-400/35 border-b-2 border-black px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1 shrink-0 shadow-[0_4px_10px_rgba(0,0,0,0.6)] active:translate-y-0.5"
                            >
                              <LogOut className="w-3 h-3" />
                              {t('removeDeviceBtn')}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className={`${CARD_3D} border-t-indigo-400/50 p-4 space-y-3`}>
                  <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Download className="w-4 h-4 text-sky-400" />
                    {t('backupTitle')}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {t('backupDesc')}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="bg-gradient-to-b from-sky-400 via-sky-500 to-indigo-700 text-slate-950 font-extrabold border-t border-sky-200 border-b-2 border-indigo-950 py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(56,189,248,0.35)] active:translate-y-0.5"
                    >
                      <Download className="w-4 h-4" />
                      {t('exportBackupBtn')}
                    </button>

                    <label className="bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-sky-300 border-t border-sky-400/40 border-b-2 border-slate-950 font-extrabold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_6px_14px_rgba(0,0,0,0.65)] active:translate-y-0.5">
                      <Upload className="w-4 h-4" />
                      {t('importBackupBtn')}
                      <input
                        type="file"
                        accept="application/json,.json"
                        onChange={handleImportBackup}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {settingsSubTab === 'shop' && (
              <div className="space-y-3">
                <div className={`${CARD_3D} border-t-amber-400/55 p-4 space-y-3`}>
                  <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Store className="w-4 h-4 text-amber-400" />
                    {t('shopIdentityTitle')}
                  </h2>

                  <div>
                    <label className="text-xs text-slate-300 font-semibold block mb-1">{t('shopNameLabel')}</label>
                    <input
                      type="text"
                      value={shopName}
                      onChange={(e) => {
                        setShopName(e.target.value);
                        pushStateToCloud({ shopName: e.target.value });
                      }}
                      placeholder="Shop Name"
                      className={`${INPUT_3D} w-full text-sm px-3 py-2`}
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    {shopLogo ? (
                      <img
                        src={shopLogo}
                        alt="Preview"
                        className="w-14 h-14 rounded-xl object-cover border-2 border-amber-400/60 shadow-[0_6px_14px_rgba(245,158,11,0.25)] shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-slate-900 border border-dashed border-amber-400/40 flex items-center justify-center text-amber-400 shrink-0">
                        <Store className="w-6 h-6" />
                      </div>
                    )}

                    <div className="flex-1 flex gap-2">
                      <label className="flex-1 bg-gradient-to-b from-amber-300 via-amber-500 to-orange-600 text-slate-950 font-extrabold border-t border-amber-100/80 border-b-2 border-orange-950 py-2.5 px-3 rounded-xl text-xs text-center cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(245,158,11,0.35)] active:translate-y-0.5">
                        <ImageIcon className="w-4 h-4" />
                        {shopLogo ? t('changeLogoBtn') : t('uploadLogoBtn')}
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
                          className="bg-gradient-to-b from-rose-900/80 to-rose-950 text-rose-300 border-t border-rose-400/40 border-b-2 border-black px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-[0_4px_10px_rgba(0,0,0,0.6)] active:translate-y-0.5"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className={`${CARD_3D} border-t-amber-400/45 p-4 space-y-3`}>
                  <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    {t('posterStylesTitle')}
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
                        className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border text-left flex items-center justify-between gap-1.5 transition-all ${
                          selectedPosterId === poster.id
                            ? 'bg-gradient-to-b from-slate-800 to-slate-900 text-white border-amber-400 shadow-[0_6px_14px_rgba(245,158,11,0.28)] -translate-y-0.5'
                            : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span className="truncate">{poster.label}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: poster.accent, boxShadow: `0 0 8px ${poster.accent}` }}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`${CARD_3D} border-t-amber-400/45 p-4 space-y-3`}>
                  <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-amber-400" />
                    {t('bgPhotoTitle')}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {t('bgPhotoDesc')}
                  </p>

                  <div className="flex gap-2">
                    <label className="flex-1 bg-gradient-to-b from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 text-amber-300 border-t border-amber-400/40 border-b-2 border-slate-950 font-extrabold py-2.5 px-3 rounded-xl text-xs text-center cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(0,0,0,0.65)] active:translate-y-0.5">
                      <ImageIcon className="w-4 h-4" />
                      {bgImage ? t('changeBgBtn') : t('chooseBgBtn')}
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
                        className="bg-gradient-to-b from-rose-900/80 to-rose-950 text-rose-300 border-t border-rose-400/40 border-b-2 border-black px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shadow-[0_4px_10px_rgba(0,0,0,0.6)] active:translate-y-0.5"
                      >
                        <X className="w-4 h-4" /> {t('removeBtn')}
                      </button>
                    )}
                  </div>

                  {bgImage && (
                    <div className="pt-2 space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>{t('bgDarknessLabel')}</span>
                        <span className="font-bold text-amber-400">{bgOverlay}%</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="95"
                        value={bgOverlay}
                        onChange={(e) => setBgOverlay(Number(e.target.value))}
                        className="w-full accent-amber-400"
                      />
                    </div>
                  )}
                </div>

                <div className={`${CARD_3D} border-t-emerald-400/50 p-5 text-center space-y-2`}>
                  <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-b from-emerald-400/25 to-emerald-800/25 border-t border-emerald-300/50 border-b-2 border-emerald-950 text-emerald-400 mb-1 shadow-[0_6px_14px_rgba(16,185,129,0.3)]">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">{t('developedByLabel')}</p>
                  <h3 className="text-base font-extrabold text-white tracking-wide">RUMESH DILSHAN EKANAYAKE</h3>
                  <div className="pt-1">
                    <a
                      href="tel:0701418815"
                      className="inline-flex items-center gap-2 bg-gradient-to-b from-slate-800 to-slate-950 hover:brightness-110 text-emerald-400 font-bold text-sm px-4 py-2 rounded-full border-t border-emerald-400/35 border-b-2 border-black shadow-[0_6px_14px_rgba(0,0,0,0.7)] active:translate-y-0.5"
                    >
                      <Phone className="w-4 h-4" />
                      0701418815
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <footer className="mt-8 pt-4 border-t border-slate-800/80 text-center text-[11px] text-slate-400 space-y-0.5">
          <p>{t('developedByLabel')} <span className="text-slate-200 font-semibold">RUMESH DILSHAN EKANAYAKE</span></p>
          <p>{t('contactLabel')} <a href="tel:0701418815" className="text-emerald-400 font-medium">0701418815</a></p>
        </footer>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-gradient-to-b from-slate-900/95 to-black/95 backdrop-blur-xl border-t border-t-slate-700/70 flex justify-around px-2 py-2 z-20 shadow-[0_-10px_28px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]">
        {bottomNavTabs.map(tab => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition-all ${
                isActive ? tab.activeBtn : tab.idleBtn
              }`}
            >
              <IconComp className={`w-5 h-5 transition-all ${isActive ? tab.iconActive : tab.iconIdle}`} />
              <span className="text-[10px] font-extrabold tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
