import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  ImagePlus,
  Link2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { GiveGrowProject, GiveGrowRegistration } from '../data/kindnessData';
import type {
  IdeaRecord,
  SharedCategory,
  SharedItem,
  UserWorkspaceConfig,
} from '../services/firestoreDb';
import {
  createGiveGrowSpreadsheet,
  deleteDriveFile,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  readSharedItemsFromSheet,
  syncValuesToSheet,
  uploadImageToDrive,
  WorkspaceAuthError,
} from '../services/googleWorkspace';
import { ConfirmDialog } from './ConfirmDialog';
import { GoogleSignInButton } from './GoogleSignInButton';

interface SharedWorkspaceHubProps {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  user: User | null;
  accessToken: string | null;
  isLoggingIn: boolean;
  authNotice: string | null;
  isAdmin: boolean;
  sharedItems: SharedItem[];
  isLoadingItems: boolean;
  workspaceConfig: UserWorkspaceConfig | null;
  projects: GiveGrowProject[];
  registrations: GiveGrowRegistration[];
  ideas: IdeaRecord[];
  onSignIn: () => void;
  onSignOut: () => void;
  onAuthExpired: (notice: string) => void;
  onCreateSharedItem: (input: {
    title: string;
    description: string;
    category: SharedCategory;
    imageUrl?: string;
    driveFileId?: string;
    driveWebViewLink?: string;
    department?: string;
    extraNote?: string;
    source?: 'app' | 'google_sheet';
  }) => Promise<SharedItem>;
  onDeleteSharedItem: (itemId: string) => Promise<void>;
  onSaveWorkspaceConfig: (config: Omit<UserWorkspaceConfig, 'ownerUid'>) => Promise<void>;
  onRefreshSharedItems: () => Promise<void>;
  embedded?: boolean;
}

const CATEGORIES: SharedCategory[] = [
  'ภาพกิจกรรม',
  'โครงการแบ่งปัน',
  'ความประทับใจ',
  'ข้อมูลเพิ่มเติม',
];

type PendingConfirm =
  | { type: 'push_sheet'; tabName: string; rowCount: number }
  | { type: 'delete_item'; item: SharedItem }
  | null;

export const SharedWorkspaceHub: React.FC<SharedWorkspaceHubProps> = ({
  isCheckingAuth,
  needsAuth,
  user,
  accessToken,
  isLoggingIn,
  authNotice,
  isAdmin,
  sharedItems,
  isLoadingItems,
  workspaceConfig,
  projects,
  registrations,
  ideas,
  onSignIn,
  onSignOut,
  onAuthExpired,
  onCreateSharedItem,
  onDeleteSharedItem,
  onSaveWorkspaceConfig,
  onRefreshSharedItems,
  embedded = false,
}) => {
  // Spreadsheet UI state
  const [sheetInput, setSheetInput] = useState('');
  const [availableTabs, setAvailableTabs] = useState<string[]>([]);
  const [selectedTab, setSelectedTab] = useState<string>(workspaceConfig?.selectedTab || '');
  const [isConnectingSheet, setIsConnectingSheet] = useState(false);
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [sheetStatusMsg, setSheetStatusMsg] = useState<string | null>(null);
  const [sheetErrorMsg, setSheetErrorMsg] = useState<string | null>(null);
  const [showChangeSheetInput, setShowChangeSheetInput] = useState(false);

  // Add shared item form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SharedCategory>('ภาพกิจกรรม');
  const [department, setDepartment] = useState('');
  const [description, setDescription] = useState('');
  const [extraNote, setExtraNote] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [driveFileId, setDriveFileId] = useState('');
  const [driveWebViewLink, setDriveWebViewLink] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isSubmittingItem, setIsSubmittingItem] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Gallery filter & broken-image tracking
  const [filterCategory, setFilterCategory] = useState<SharedCategory | 'ทั้งหมด'>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Confirmation modal state
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [isConfirmBusy, setIsConfirmBusy] = useState(false);

  const activeTabName = selectedTab || workspaceConfig?.selectedTab || availableTabs[0] || 'SharedGallery';

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sharedItems.filter((item) => {
      const catMatch = filterCategory === 'ทั้งหมด' || item.category === filterCategory;
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.extraNote.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [sharedItems, filterCategory, searchQuery]);

  const handleWorkspaceError = (err: unknown, fallbackSetter: (msg: string) => void) => {
    if (err instanceof WorkspaceAuthError) {
      onAuthExpired(err.message);
      return;
    }
    fallbackSetter(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ Google Workspace');
  };

  const handleCreateNewSheet = async () => {
    if (!accessToken) return;
    setIsConnectingSheet(true);
    setSheetErrorMsg(null);
    setSheetStatusMsg(null);
    try {
      const meta = await createGiveGrowSpreadsheet(accessToken);
      setAvailableTabs(meta.sheetNames);
      const firstTab = meta.sheetNames[0] || 'SharedGallery';
      setSelectedTab(firstTab);
      await onSaveWorkspaceConfig({
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.spreadsheetTitle,
        spreadsheetUrl: meta.spreadsheetUrl,
        selectedTab: firstTab,
      });
      setShowChangeSheetInput(false);
      setSheetStatusMsg(`สร้าง Google Sheet "${meta.spreadsheetTitle}" และเชื่อมต่อเรียบร้อยแล้ว`);
    } catch (err) {
      handleWorkspaceError(err, setSheetErrorMsg);
    } finally {
      setIsConnectingSheet(false);
    }
  };

  const handleConnectExistingSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    const sheetId = extractSpreadsheetId(sheetInput);
    if (!sheetId) {
      setSheetErrorMsg('กรุณาวางลิงก์ Google Sheets หรือรหัส Spreadsheet ID ให้ถูกต้อง');
      return;
    }
    setIsConnectingSheet(true);
    setSheetErrorMsg(null);
    setSheetStatusMsg(null);
    try {
      const meta = await fetchSpreadsheetMetadata(accessToken, sheetId);
      setAvailableTabs(meta.sheetNames);
      const firstTab = meta.sheetNames[0] || 'Sheet1';
      setSelectedTab(firstTab);
      await onSaveWorkspaceConfig({
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.spreadsheetTitle,
        spreadsheetUrl: meta.spreadsheetUrl,
        selectedTab: firstTab,
      });
      setSheetInput('');
      setShowChangeSheetInput(false);
      setSheetStatusMsg(`เชื่อมต่อ "${meta.spreadsheetTitle}" (${meta.sheetNames.length} แท็บ) เรียบร้อยแล้ว`);
    } catch (err) {
      handleWorkspaceError(err, setSheetErrorMsg);
    } finally {
      setIsConnectingSheet(false);
    }
  };

  const handleRefreshSheetTabs = async () => {
    if (!accessToken || !workspaceConfig?.spreadsheetId) return;
    setIsConnectingSheet(true);
    setSheetErrorMsg(null);
    try {
      const meta = await fetchSpreadsheetMetadata(accessToken, workspaceConfig.spreadsheetId);
      setAvailableTabs(meta.sheetNames);
      if (meta.sheetNames.length > 0 && !meta.sheetNames.includes(activeTabName)) {
        setSelectedTab(meta.sheetNames[0]);
      }
      setSheetStatusMsg(`อัปเดตรายชื่อแท็บจาก "${meta.spreadsheetTitle}" แล้ว`);
    } catch (err) {
      handleWorkspaceError(err, setSheetErrorMsg);
    } finally {
      setIsConnectingSheet(false);
    }
  };

  const handleTabChange = async (nextTab: string) => {
    setSelectedTab(nextTab);
    if (workspaceConfig?.spreadsheetId) {
      try {
        await onSaveWorkspaceConfig({
          spreadsheetId: workspaceConfig.spreadsheetId,
          spreadsheetTitle: workspaceConfig.spreadsheetTitle,
          spreadsheetUrl: workspaceConfig.spreadsheetUrl,
          selectedTab: nextTab,
        });
      } catch {
        // Ignore transient tab save issue
      }
    }
  };

  const executePushToSheet = async (tabName: string) => {
    if (!accessToken || !workspaceConfig?.spreadsheetId) return;
    setIsSyncingSheet(true);
    setSheetErrorMsg(null);
    setSheetStatusMsg(null);
    try {
      const meta = await fetchSpreadsheetMetadata(accessToken, workspaceConfig.spreadsheetId);
      const targetTab = meta.sheetNames.includes(tabName) ? tabName : meta.sheetNames[0];
      if (!targetTab) {
        throw new Error('ไม่พบแท็บใน Google Sheet ที่เชื่อมต่อ');
      }

      const galleryRows: Array<Array<string | number | boolean>> = [
        [
          'หัวข้อ (Title)',
          'หมวดหมู่ (Category)',
          'รายละเอียด (Description)',
          'ลิงก์รูปภาพ (Image URL)',
          'สำนัก (Department)',
          'ข้อมูลเพิ่มเติม (Extra Note)',
          'ลิงก์ Google Drive',
          'ผู้แบ่งปัน',
          'เวลาที่บันทึก',
        ],
        ...sharedItems.map((item) => [
          item.title,
          item.category,
          item.description,
          item.imageUrl,
          item.department,
          item.extraNote,
          item.driveWebViewLink,
          item.ownerName,
          new Date(item.createdAtIso).toLocaleString('th-TH'),
        ]),
      ];

      await syncValuesToSheet(accessToken, workspaceConfig.spreadsheetId, targetTab, galleryRows);

      // Also sync Projects12Months & Registrations tabs if they exist in the connected Sheet
      if (meta.sheetNames.includes('Projects12Months')) {
        const projectRows: Array<Array<string | number | boolean>> = [
          ['รหัส', 'เดือน', 'สถานะ', 'ชื่อโครงการ', 'คำอธิบายสั้น', 'เป้าหมาย', 'ลิงก์รูปภาพโครงการ'],
          ...projects.map((p) => [
            p.id,
            p.monthName,
            p.status === 'active' ? 'เปิดรับ' : 'รอประกาศ',
            p.title,
            p.shortDesc,
            p.impactGoal || '',
            p.customImageUrl && /^https:\/\//i.test(p.customImageUrl) ? p.customImageUrl : '',
          ]),
        ];
        await syncValuesToSheet(accessToken, workspaceConfig.spreadsheetId, 'Projects12Months', projectRows);
      }

      if (isAdmin && meta.sheetNames.includes('Registrations')) {
        const regRows: Array<Array<string | number | boolean>> = [
          ['รหัส', 'เดือน', 'โครงการ', 'สำนัก', 'ความประสงค์', 'เวลาที่ส่ง'],
          ...registrations.map((r) => [
            r.id,
            r.monthName,
            r.projectTitle,
            r.department,
            r.interested ? 'สนใจเข้าร่วม' : '-',
            new Date(r.submittedAt).toLocaleString('th-TH'),
          ]),
          ...(ideas.length > 0
            ? [
                ['--- ไอเดียโครงการที่เสนอเข้ามา ---', '', '', '', '', ''],
                ...ideas.map((idea) => [
                  idea.id,
                  idea.monthName,
                  'ไอเดียเสนอโครงการ',
                  '-',
                  idea.idea,
                  new Date(idea.submittedAt).toLocaleString('th-TH'),
                ]),
              ]
            : []),
        ];
        await syncValuesToSheet(accessToken, workspaceConfig.spreadsheetId, 'Registrations', regRows);
      }

      setSheetStatusMsg(
        `ซิงก์ข้อมูล ${sharedItems.length} รายการลงแท็บ "${targetTab}" ใน Google Sheets สำเร็จแล้ว`
      );
    } catch (err) {
      handleWorkspaceError(err, setSheetErrorMsg);
    } finally {
      setIsSyncingSheet(false);
    }
  };

  const handlePullFromSheet = async () => {
    if (!accessToken || !workspaceConfig?.spreadsheetId) return;
    setIsSyncingSheet(true);
    setSheetErrorMsg(null);
    setSheetStatusMsg(null);
    try {
      const meta = await fetchSpreadsheetMetadata(accessToken, workspaceConfig.spreadsheetId);
      setAvailableTabs(meta.sheetNames);
      const targetTab = meta.sheetNames.includes(activeTabName) ? activeTabName : meta.sheetNames[0];
      if (!targetTab) {
        throw new Error('ไม่พบแท็บใน Google Sheet ที่เชื่อมต่อ');
      }

      const sheetRows = await readSharedItemsFromSheet(
        accessToken,
        workspaceConfig.spreadsheetId,
        targetTab
      );

      if (sheetRows.length === 0) {
        setSheetStatusMsg(`ไม่พบแถวข้อมูลใหม่ในแท็บ "${targetTab}"`);
        return;
      }

      const existingKeys = new Set(
        sharedItems.map((i) => `${i.title.trim().toLowerCase()}::${i.imageUrl.trim()}`)
      );

      let importedCount = 0;
      for (const row of sheetRows) {
        const key = `${row.title.trim().toLowerCase()}::${row.imageUrl.trim()}`;
        if (existingKeys.has(key)) continue;
        await onCreateSharedItem({
          title: row.title,
          category: row.category,
          description: row.description,
          imageUrl: row.imageUrl,
          driveWebViewLink: row.driveWebViewLink,
          department: row.department,
          extraNote: row.extraNote,
          source: 'google_sheet',
        });
        existingKeys.add(key);
        importedCount += 1;
      }

      await onRefreshSharedItems();
      setSheetStatusMsg(
        importedCount > 0
          ? `นำเข้าข้อมูลใหม่ ${importedCount} รายการจากแท็บ "${targetTab}" ลงฐานข้อมูลแล้ว`
          : `ข้อมูลทั้งหมดจากแท็บ "${targetTab}" มีอยู่ในฐานข้อมูลครบแล้ว`
      );
    } catch (err) {
      handleWorkspaceError(err, setSheetErrorMsg);
    } finally {
      setIsSyncingSheet(false);
    }
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !accessToken) return;

    if (!file.type.startsWith('image/')) {
      setFormError('กรุณาเลือกไฟล์รูปภาพเท่านั้น (PNG, JPG, WEBP)');
      return;
    }

    setIsUploadingImage(true);
    setFormError(null);
    setFormSuccess(null);
    try {
      const uploaded = await uploadImageToDrive(
        accessToken,
        file,
        `แชร์โดย ${user?.displayName || user?.email || 'สมาชิก Give & Grow'}`
      );
      setImageUrl(uploaded.imageUrl);
      setDriveFileId(uploaded.fileId);
      setDriveWebViewLink(uploaded.webViewLink);
      setFormSuccess('อัปโหลดรูปภาพไปยัง Google Drive และสร้างลิงก์แชร์แล้ว');
    } catch (err) {
      handleWorkspaceError(err, setFormError);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmitSharedItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('กรุณากรอกหัวข้อของรูปภาพหรือข้อมูลที่ต้องการแชร์');
      return;
    }

    const trimmedUrl = imageUrl.trim();
    if (trimmedUrl && !/^https:\/\//i.test(trimmedUrl)) {
      setFormError('ลิงก์รูปภาพต้องขึ้นต้นด้วย https:// หรือใช้วิธีอัปโหลดไฟล์ไปยัง Google Drive');
      return;
    }

    setIsSubmittingItem(true);
    try {
      await onCreateSharedItem({
        title: trimmedTitle,
        category,
        description,
        imageUrl: trimmedUrl,
        driveFileId,
        driveWebViewLink,
        department,
        extraNote,
        source: 'app',
      });
      setTitle('');
      setDescription('');
      setDepartment('');
      setExtraNote('');
      setImageUrl('');
      setDriveFileId('');
      setDriveWebViewLink('');
      setFormSuccess('บันทึกรูปภาพและข้อมูลลงฐานข้อมูลกลางเรียบร้อยแล้ว');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อมูลลงฐานข้อมูลได้');
    } finally {
      setIsSubmittingItem(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!pendingConfirm) return;
    setIsConfirmBusy(true);
    try {
      if (pendingConfirm.type === 'push_sheet') {
        await executePushToSheet(pendingConfirm.tabName);
      } else if (pendingConfirm.type === 'delete_item') {
        const { item } = pendingConfirm;
        if (item.driveFileId && accessToken && item.ownerUid === user?.uid) {
          try {
            await deleteDriveFile(accessToken, item.driveFileId);
          } catch {
            // Continue deleting Firestore record even if Drive file was already removed
          }
        }
        await onDeleteSharedItem(item.id);
      }
      setPendingConfirm(null);
    } finally {
      setIsConfirmBusy(false);
    }
  };

  const innerContent = (
    <>
      {/* Section Title */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-5 border-b border-[#F1E8DD]">
        <div>
          <p className="text-xs font-semibold text-[#0B5D42] tracking-wide">
            Database &amp; Google Sheets Integration (Owner Only)
          </p>
          <h2
            id="shared-hub-heading"
            className="mt-1 text-xl sm:text-2xl font-bold text-[#2A231E] tracking-tight"
          >
            คลังภาพ &amp; ข้อมูลแบ่งปันเพิ่มเติม
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#6B5E54] max-w-2xl">
            จัดการฐานข้อมูลรูปภาพและข้อมูลเพิ่มเติม พร้อมเชื่อมต่อและซิงก์ข้อมูลร่วมกับ Google Sheets และ Google Drive (เฉพาะเจ้าของเว็บไซต์)
          </p>
        </div>

          {!isCheckingAuth && !needsAuth && user && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-right">
                <p className="text-xs font-bold text-[#2A231E]">{user.displayName || 'บัญชี Google'}</p>
                <p className="text-[11px] text-[#7A685B]">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FAF4EC] hover:bg-[#F1E5D6] border border-[#E5D8C8] text-xs font-semibold text-[#4A3F37] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          )}
        </div>

        {/* Loading Auth State */}
        {isCheckingAuth ? (
          <div className="py-12 grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            <div className="h-36 rounded-2xl bg-[#FAF4EC]" />
            <div className="h-36 rounded-2xl bg-[#FAF4EC]" />
            <div className="h-36 rounded-2xl bg-[#FAF4EC]" />
          </div>
        ) : needsAuth ? (
          /* Signed-Out Connect Screen (No Fake/Seeded Workspace Data) */
          <div className="mt-8 rounded-3xl bg-gradient-to-br from-[#FFF8F1] via-[#FDFBF7] to-[#EFFCF5] border border-[#EAE0D5] p-6 sm:p-10 text-center max-w-3xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-white border border-[#E5D8C8] shadow-xs flex items-center justify-center mx-auto text-[#0B5D42]">
              <Database className="w-7 h-7" aria-hidden="true" />
            </div>

            <h3 className="mt-4 text-xl sm:text-2xl font-bold text-[#2A231E]">
              เชื่อมต่อบัญชี Google เพื่อใช้งานฐานข้อมูลและ Google Sheets
            </h3>
            <p className="mt-2 text-sm text-[#57493F] leading-relaxed max-w-xl mx-auto">
              เข้าสู่ระบบด้วยบัญชี Google ของคุณเพื่อปลดล็อกการแชร์รูปภาพกิจกรรม บันทึกข้อมูลเพิ่มเติมลงฐานข้อมูล และซิงก์ข้อมูลกับ Google Sheets และ Google Drive อย่างปลอดภัย
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left text-xs">
              <div className="rounded-2xl bg-white/90 border border-[#EAE0D5] p-4">
                <p className="font-bold text-[#2A231E]">1. แชร์รูปภาพลงฐานข้อมูล</p>
                <p className="mt-1 text-[#6B5E54] leading-relaxed">
                  อัปโหลดภาพผ่าน Google Drive และเก็บข้อมูลร่วมกันในฐานข้อมูลกลาง
                </p>
              </div>
              <div className="rounded-2xl bg-white/90 border border-[#EAE0D5] p-4">
                <p className="font-bold text-[#2A231E]">2. ซิงก์กับ Google Sheets</p>
                <p className="mt-1 text-[#6B5E54] leading-relaxed">
                  สร้างชีตใหม่หรือเชื่อมต่อชีตเดิม เพื่อส่งออกและนำเข้าข้อมูลได้ทันที
                </p>
              </div>
              <div className="rounded-2xl bg-white/90 border border-[#EAE0D5] p-4">
                <p className="font-bold text-[#2A231E]">3. ซิงก์โครงการ 12 เดือน</p>
                <p className="mt-1 text-[#6B5E54] leading-relaxed">
                  บันทึกการลงชื่อสำนัก ไอเดีย และรูปภาพโครงการไว้ในระบบคลาวด์
                </p>
              </div>
            </div>

            {authNotice && (
              <p className="mt-5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 inline-block">
                {authNotice}
              </p>
            )}

            <div className="mt-6 flex justify-center">
              <GoogleSignInButton
                onClick={onSignIn}
                disabled={isLoggingIn}
                label={isLoggingIn ? 'กำลังเชื่อมต่อ Google...' : 'Sign in with Google'}
              />
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="mt-6 rounded-3xl bg-[#FFF8F1] border border-[#FAD6AF] p-6 sm:p-8 text-center max-w-xl mx-auto space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-[#2A231E]">
              บัญชี Google นี้ไม่ใช่เจ้าของเว็บไซต์
            </h3>
            <p className="text-xs sm:text-sm text-[#57493F] leading-relaxed">
              ส่วนจัดการ Database &amp; Google Sheets อนุญาตเฉพาะบัญชีเจ้าของเว็บไซต์เท่านั้น กรุณาออกจากระบบแล้วเข้าสู่ระบบด้วยบัญชีเจ้าของเว็บ
            </p>
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#9E340E] hover:bg-[#842909] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>สลับบัญชี Google</span>
            </button>
          </div>
        ) : (
          /* Authenticated Owner Workspace */
          <div className="mt-6 space-y-8">
            {/* Google Sheets Connector Panel */}
            <div className="rounded-2xl bg-[#F4FBF7] border border-[#C6EBD7] p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0B5D42] text-white flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#064E3B]">
                      การเชื่อมต่อ Google Sheets
                    </h3>
                    {workspaceConfig?.spreadsheetId ? (
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#2E5748]">
                        <span>
                          เชื่อมต่อแล้ว: <strong className="text-[#064E3B]">{workspaceConfig.spreadsheetTitle}</strong>
                        </span>
                        <a
                          href={workspaceConfig.spreadsheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0B5D42] underline underline-offset-2 hover:text-[#064E3B]"
                        >
                          <span>เปิดดู Google Sheet</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setShowChangeSheetInput((v) => !v)}
                          className="text-[11px] font-semibold text-[#6B5E54] hover:text-[#2A231E] underline cursor-pointer"
                        >
                          {showChangeSheetInput ? 'ปิด' : 'เปลี่ยนชีต'}
                        </button>
                      </div>
                    ) : (
                      <p className="mt-0.5 text-xs text-[#3F5E52]">
                        สร้างชีตใหม่ให้อัตโนมัติ หรือวางลิงก์ Google Sheets ที่มีอยู่เพื่อเริ่มซิงก์ข้อมูลและรูปภาพ
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {workspaceConfig?.spreadsheetId ? (
                    <>
                      {availableTabs.length > 0 ? (
                        <select
                          aria-label="เลือกแท็บใน Google Sheet"
                          value={activeTabName}
                          onChange={(e) => void handleTabChange(e.target.value)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#BEE2CE] text-xs font-semibold text-[#064E3B]"
                        >
                          {availableTabs.map((tab) => (
                            <option key={tab} value={tab}>
                              แท็บ: {tab}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRefreshSheetTabs}
                          disabled={isConnectingSheet}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#BEE2CE] hover:bg-[#EAF7F0] text-xs font-semibold text-[#064E3B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>โหลดรายชื่อแท็บ ({activeTabName})</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setPendingConfirm({
                            type: 'push_sheet',
                            tabName: activeTabName,
                            rowCount: sharedItems.length,
                          })
                        }
                        disabled={isSyncingSheet}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0B5D42] hover:bg-[#084933] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isSyncingSheet ? 'กำลังซิงก์...' : 'ซิงก์ข้อมูลขึ้น Google Sheet'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePullFromSheet}
                        disabled={isSyncingSheet}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white border border-[#0B5D42] hover:bg-[#EAF7F0] disabled:opacity-60 text-[#0B5D42] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>ดึงข้อมูลจาก Sheet เข้าเว็บ</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCreateNewSheet}
                      disabled={isConnectingSheet}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B5D42] hover:bg-[#084933] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{isConnectingSheet ? 'กำลังสร้างชีต...' : 'สร้าง Google Sheet ใหม่ให้อัตโนมัติ'}</span>
                    </button>
                  )}
                </div>
              </div>

              {(!workspaceConfig?.spreadsheetId || showChangeSheetInput) && (
                <form
                  onSubmit={handleConnectExistingSheet}
                  className="pt-3 border-t border-[#D3F0E0] flex flex-col sm:flex-row gap-2"
                >
                  <div className="relative flex-1">
                    <Link2
                      className="w-4 h-4 text-[#5A8372] absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={sheetInput}
                      onChange={(e) => setSheetInput(e.target.value)}
                      placeholder="หรือวางลิงก์ Google Sheets (https://docs.google.com/spreadsheets/d/...) หรือ Spreadsheet ID"
                      className="w-full min-h-[40px] pl-10 pr-3.5 py-2 rounded-xl bg-white border border-[#C6EBD7] text-xs text-[#2A231E] placeholder:text-[#7D9B8E] focus:outline-none focus:ring-2 focus:ring-[#0B5D42]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isConnectingSheet || !sheetInput.trim()}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2A231E] hover:bg-[#40352E] disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    เชื่อมต่อชีตนี้
                  </button>
                  {workspaceConfig?.spreadsheetId && (
                    <button
                      type="button"
                      onClick={handleCreateNewSheet}
                      disabled={isConnectingSheet}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#C6EBD7] hover:bg-[#EAF7F0] text-xs font-semibold text-[#0B5D42] cursor-pointer whitespace-nowrap"
                    >
                      สร้างชีตใหม่แทน
                    </button>
                  )}
                </form>
              )}

              {sheetStatusMsg && (
                <p className="text-xs font-medium text-[#065F46] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{sheetStatusMsg}</span>
                </p>
              )}
              {sheetErrorMsg && (
                <p className="text-xs font-medium text-red-700">{sheetErrorMsg}</p>
              )}
            </div>

            {/* Two-column Workspace: Add Form + Shared Gallery */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Share Photo & Additional Data Form */}
              <form
                onSubmit={handleSubmitSharedItem}
                className="lg:col-span-4 rounded-3xl bg-[#FAF6F0] border border-[#EAE0D5] p-5 space-y-4"
              >
                <div>
                  <h3 className="text-base font-bold text-[#2A231E]">
                    เพิ่มรูปภาพ &amp; ข้อมูลแบ่งปัน
                  </h3>
                  <p className="mt-0.5 text-xs text-[#6B5E54]">
                    บันทึกลงฐานข้อมูลกลางเพื่อแชร์ให้ผู้อื่นดูและซิงก์เข้า Google Sheets
                  </p>
                </div>

                {/* Upload to Google Drive or Paste URL */}
                <div className="rounded-2xl bg-white border border-[#E5D8C9] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#57493F]">รูปภาพประกอบ</span>
                    <label className="min-h-[34px] px-3 py-1 rounded-xl bg-[#2A231E] hover:bg-[#40352E] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap">
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isUploadingImage ? 'กำลังอัปโหลด...' : 'อัปโหลดเข้า Drive'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isUploadingImage}
                        onChange={handleImageFileSelect}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      if (driveFileId) {
                        setDriveFileId('');
                        setDriveWebViewLink('');
                      }
                    }}
                    placeholder="หรือวางลิงก์รูปภาพ (https://...)"
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#DFD2C3] text-xs text-[#2A231E] placeholder:text-[#A39385]"
                  />

                  {imageUrl && /^https:\/\//i.test(imageUrl) && (
                    <div className="relative rounded-xl overflow-hidden border border-[#EAE0D5] bg-[#FAF6F0] h-32">
                      <img
                        src={imageUrl}
                        alt="ตัวอย่างรูปภาพที่เลือก"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="share-title" className="block text-xs font-semibold text-[#57493F] mb-1">
                    หัวข้อ *
                  </label>
                  <input
                    id="share-title"
                    type="text"
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="เช่น ภาพส่งมอบหนังสือเดือนเมษายน"
                    className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DFD2C3] text-sm text-[#2A231E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  <div>
                    <label htmlFor="share-category" className="block text-xs font-semibold text-[#57493F] mb-1">
                      หมวดหมู่
                    </label>
                    <select
                      id="share-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as SharedCategory)}
                      className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white border border-[#DFD2C3] text-xs font-medium text-[#2A231E]"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="share-dept" className="block text-xs font-semibold text-[#57493F] mb-1">
                      สำนัก / หน่วยงาน
                    </label>
                    <input
                      id="share-dept"
                      type="text"
                      maxLength={120}
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="เช่น สำนักเทคโนโลยีดิจิทัล"
                      className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DFD2C3] text-xs text-[#2A231E]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="share-desc" className="block text-xs font-semibold text-[#57493F] mb-1">
                    คำอธิบาย / เรื่องราว
                  </label>
                  <textarea
                    id="share-desc"
                    rows={3}
                    maxLength={1000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="เล่าบรรยากาศหรือรายละเอียดเพิ่มเติม..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DFD2C3] text-xs text-[#2A231E] resize-none"
                  />
                </div>

                <div>
                  <label htmlFor="share-extra" className="block text-xs font-semibold text-[#57493F] mb-1">
                    ข้อมูลเพิ่มเติม (เช่น สถานที่ / จำนวนสิ่งของ / ลิงก์อ้างอิง)
                  </label>
                  <input
                    id="share-extra"
                    type="text"
                    maxLength={500}
                    value={extraNote}
                    onChange={(e) => setExtraNote(e.target.value)}
                    placeholder="เช่น รวม 120 เล่ม · โรงเรียนบ้านดอย"
                    className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-[#DFD2C3] text-xs text-[#2A231E]"
                  />
                </div>

                {formError && <p className="text-xs font-medium text-red-700">{formError}</p>}
                {formSuccess && (
                  <p className="text-xs font-medium text-emerald-700">{formSuccess}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingItem || isUploadingImage}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#9E340E] hover:bg-[#842909] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {isSubmittingItem ? 'กำลังบันทึกลงฐานข้อมูล...' : 'บันทึกรูปภาพและข้อมูลแชร์'}
                </button>
              </form>

              {/* Right: Shared Database Gallery */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['ทั้งหมด', ...CATEGORIES] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFilterCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          filterCategory === cat
                            ? 'bg-[#2A231E] text-white'
                            : 'bg-[#FAF6F0] text-[#57493F] border border-[#EAE0D5] hover:text-[#2A231E]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 text-[#8C7B6E] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ค้นหารูปภาพหรือข้อมูล..."
                      className="w-full sm:w-52 min-h-[38px] pl-8 pr-3 py-1 rounded-xl bg-[#FAF6F0] border border-[#E5D8C8] text-xs text-[#2A231E]"
                    />
                  </div>
                </div>

                {isLoadingItems ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse">
                    <div className="h-56 rounded-2xl bg-[#FAF6F0]" />
                    <div className="h-56 rounded-2xl bg-[#FAF6F0]" />
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="rounded-3xl bg-[#FAF6F0] border border-dashed border-[#DFD2C3] p-10 text-center space-y-2">
                    <p className="text-sm font-bold text-[#2A231E]">
                      {sharedItems.length === 0
                        ? 'ยังไม่มีรูปภาพหรือข้อมูลที่แชร์ในฐานข้อมูล'
                        : 'ไม่พบรายการที่ตรงกับคำค้นหา'}
                    </p>
                    <p className="text-xs text-[#7A685B]">
                      {sharedItems.length === 0
                        ? 'อัปโหลดรูปภาพหรือเพิ่มข้อมูลจากฟอร์มด้านซ้าย หรือกดดึงข้อมูลจาก Google Sheets ได้เลย'
                        : 'ลองเปลี่ยนหมวดหมู่หรือล้างคำค้นหาดูอีกครั้ง'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredItems.map((item) => {
                      const canDelete = isAdmin || item.ownerUid === user?.uid;
                      const showImage = Boolean(item.imageUrl && !brokenImages[item.id]);

                      return (
                        <article
                          key={item.id}
                          className="rounded-3xl bg-[#FFFDFB] border border-[#EAE0D5] overflow-hidden flex flex-col justify-between shadow-xs"
                        >
                          <div>
                            {showImage && (
                              <div className="w-full h-44 bg-[#FAF4EC] overflow-hidden border-b border-[#EFE6DA]">
                                <img
                                  src={item.imageUrl}
                                  alt={item.title}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                                  }
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            <div className="p-4 sm:p-5 space-y-2">
                              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                <span className="text-[#9E340E]">{item.category}</span>
                                <span className="text-[#7A685B]">
                                  {item.source === 'google_sheet' ? 'นำเข้าจาก Google Sheet' : 'บันทึกผ่านเว็บ'}
                                </span>
                              </div>

                              <h4 className="text-base font-bold text-[#2A231E] leading-snug">
                                {item.title}
                              </h4>

                              {item.description && (
                                <p className="text-xs text-[#57493F] leading-relaxed">
                                  {item.description}
                                </p>
                              )}

                              {(item.department || item.extraNote) && (
                                <div className="pt-2 border-t border-[#F3ECE2] text-[11px] text-[#6B5E54] space-y-0.5">
                                  {item.department && <p>สำนัก: {item.department}</p>}
                                  {item.extraNote && <p>ข้อมูลเพิ่มเติม: {item.extraNote}</p>}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="px-4 sm:px-5 py-3 bg-[#FAF6F0] border-t border-[#EFE6DA] flex items-center justify-between gap-2 text-[11px] text-[#7A685B]">
                            <div className="min-w-0">
                              <span className="font-medium text-[#4A3F37] truncate block">
                                โดย {item.ownerName}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {item.driveWebViewLink && (
                                <a
                                  href={item.driveWebViewLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#0B5D42] font-semibold hover:underline"
                                >
                                  <span>ดูใน Drive</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              )}

                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => setPendingConfirm({ type: 'delete_item', item })}
                                  aria-label={`ลบรายการ ${item.title}`}
                                  className="p-1.5 rounded-lg text-[#8C7B6E] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      {/* Mandatory User Confirmation Dialog for Sheet Overwrites & Deletions */}
      <ConfirmDialog
        isOpen={Boolean(pendingConfirm)}
        tone={pendingConfirm?.type === 'delete_item' ? 'danger' : 'primary'}
        title={
          pendingConfirm?.type === 'push_sheet'
            ? 'ยืนยันการซิงก์ข้อมูลขึ้น Google Sheets'
            : 'ยืนยันการลบข้อมูลที่แชร์'
        }
        description={
          pendingConfirm?.type === 'push_sheet'
            ? `ระบบจะอัปเดตข้อมูลทั้งหมด ${pendingConfirm.rowCount} รายการลงใน Google Sheet "${workspaceConfig?.spreadsheetTitle || ''}" แท็บ "${pendingConfirm.tabName}" (ข้อมูลในแท็บดังกล่าวจะถูกอัปเดตให้ตรงกับฐานข้อมูลปัจจุบัน)`
            : pendingConfirm?.type === 'delete_item'
            ? `คุณต้องการลบรายการ "${pendingConfirm.item.title}" ออกจากฐานข้อมูล${
                pendingConfirm.item.driveFileId && pendingConfirm.item.ownerUid === user?.uid
                  ? ' และไฟล์รูปภาพใน Google Drive'
                  : ''
              } ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้`
            : ''
        }
        confirmLabel={
          pendingConfirm?.type === 'push_sheet' ? 'ยืนยันซิงก์ขึ้น Sheet' : 'ยืนยันการลบ'
        }
        isProcessing={isConfirmBusy}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => !isConfirmBusy && setPendingConfirm(null)}
      />
    </>
  );

  if (embedded) {
    return <div>{innerContent}</div>;
  }

  return (
    <section
      id="shared-hub"
      aria-labelledby="shared-hub-heading"
      className="w-full max-w-[1320px] mx-auto px-4 sm:px-6"
    >
      <div className="rounded-[2rem] bg-white border border-[#EAE0D5] p-5 sm:p-8 lg:p-10 shadow-sm">
        {innerContent}
      </div>
    </section>
  );
};
