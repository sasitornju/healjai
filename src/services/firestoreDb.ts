import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import type { GiveGrowProject, GiveGrowRegistration } from '../data/kindnessData';

export type SharedCategory = 'ภาพกิจกรรม' | 'โครงการแบ่งปัน' | 'ความประทับใจ' | 'ข้อมูลเพิ่มเติม';

export interface SharedItem {
  id: string;
  title: string;
  description: string;
  category: SharedCategory;
  imageUrl: string;
  driveFileId: string;
  driveWebViewLink: string;
  department: string;
  extraNote: string;
  source: 'app' | 'google_sheet';
  visibility: 'shared' | 'private';
  ownerUid: string;
  ownerName: string;
  createdAtIso: string;
}

export interface UserWorkspaceConfig {
  ownerUid: string;
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  selectedTab: string;
}

export interface IdeaRecord {
  id: string;
  projectId: string;
  monthName: string;
  idea: string;
  submittedAt: string;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `id_${Date.now()}`;
}

function sanitizeHttpsUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || !/^https:\/\//i.test(trimmed)) return '';
  return trimmed.slice(0, 1000);
}

function timestampToIso(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

// --- Shared Gallery & Data Items ---

export async function fetchSharedItems(limitCount = 50): Promise<SharedItem[]> {
  const path = 'sharedItems';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'shared'),
      limit(limitCount)
    );
    const snap = await getDocs(q);
    const items: SharedItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        description: String(data.description || ''),
        category: (data.category as SharedCategory) || 'ข้อมูลเพิ่มเติม',
        imageUrl: String(data.imageUrl || ''),
        driveFileId: String(data.driveFileId || ''),
        driveWebViewLink: String(data.driveWebViewLink || ''),
        department: String(data.department || ''),
        extraNote: String(data.extraNote || ''),
        source: data.source === 'google_sheet' ? 'google_sheet' : 'app',
        visibility: data.visibility === 'private' ? 'private' : 'shared',
        ownerUid: String(data.ownerUid || ''),
        ownerName: String(data.ownerName || 'ผู้ร่วมแบ่งปัน'),
        createdAtIso: timestampToIso(data.createdAt),
      };
    });
    return items.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSharedItem(
  input: {
    title: string;
    description: string;
    category: SharedCategory;
    imageUrl?: string;
    driveFileId?: string;
    driveWebViewLink?: string;
    department?: string;
    extraNote?: string;
    source?: 'app' | 'google_sheet';
  },
  user: User
): Promise<SharedItem> {
  const docId = sanitizeId(`item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `sharedItems/${docId}`;
  const safeTitle = input.title.trim().slice(0, 120) || 'รายการแบ่งปัน';
  const safeDesc = input.description.trim().slice(0, 1000);
  const safeImageUrl = sanitizeHttpsUrl(input.imageUrl);
  const safeDriveId = (input.driveFileId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 160);
  const safeDriveLink = sanitizeHttpsUrl(input.driveWebViewLink);
  const safeDept = (input.department || '').trim().slice(0, 120);
  const safeNote = (input.extraNote || '').trim().slice(0, 500);
  const safeOwnerName = (user.displayName || user.email || 'ผู้ร่วมแบ่งปัน').trim().slice(0, 100);
  const safeSource = input.source === 'google_sheet' ? 'google_sheet' : 'app';

  try {
    await setDoc(doc(db, 'sharedItems', docId), {
      title: safeTitle,
      description: safeDesc,
      category: input.category,
      imageUrl: safeImageUrl,
      driveFileId: safeDriveId,
      driveWebViewLink: safeDriveLink,
      department: safeDept,
      extraNote: safeNote,
      source: safeSource,
      visibility: 'shared',
      ownerUid: user.uid,
      ownerName: safeOwnerName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: docId,
      title: safeTitle,
      description: safeDesc,
      category: input.category,
      imageUrl: safeImageUrl,
      driveFileId: safeDriveId,
      driveWebViewLink: safeDriveLink,
      department: safeDept,
      extraNote: safeNote,
      source: safeSource,
      visibility: 'shared',
      ownerUid: user.uid,
      ownerName: safeOwnerName,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSharedItemFromDb(itemId: string): Promise<void> {
  const path = `sharedItems/${itemId}`;
  try {
    await deleteDoc(doc(db, 'sharedItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Per-User Google Sheets Metadata ---

export async function fetchUserWorkspaceConfig(uid: string): Promise<UserWorkspaceConfig | null> {
  const path = `userConfigs/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'userConfigs', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ownerUid: String(data.ownerUid || uid),
      spreadsheetId: String(data.spreadsheetId || ''),
      spreadsheetTitle: String(data.spreadsheetTitle || ''),
      spreadsheetUrl: String(data.spreadsheetUrl || ''),
      selectedTab: String(data.selectedTab || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserWorkspaceConfig(
  uid: string,
  config: Omit<UserWorkspaceConfig, 'ownerUid'>
): Promise<UserWorkspaceConfig> {
  const path = `userConfigs/${uid}`;
  const docRef = doc(db, 'userConfigs', uid);
  const safeSpreadsheetId = config.spreadsheetId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 160);
  const safeTitle = config.spreadsheetTitle.trim().slice(0, 200);
  const safeUrl = sanitizeHttpsUrl(config.spreadsheetUrl);
  const safeTab = config.selectedTab.trim().slice(0, 120);

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        spreadsheetId: safeSpreadsheetId,
        spreadsheetTitle: safeTitle,
        spreadsheetUrl: safeUrl,
        selectedTab: safeTab,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ownerUid: uid,
        spreadsheetId: safeSpreadsheetId,
        spreadsheetTitle: safeTitle,
        spreadsheetUrl: safeUrl,
        selectedTab: safeTab,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return {
      ownerUid: uid,
      spreadsheetId: safeSpreadsheetId,
      spreadsheetTitle: safeTitle,
      spreadsheetUrl: safeUrl,
      selectedTab: safeTab,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- 12-Month Give & Grow Projects ---

export async function fetchPublicProjects(defaults: GiveGrowProject[]): Promise<GiveGrowProject[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      limit(24)
    );
    const snap = await getDocs(q);
    if (snap.empty) return defaults;

    const overrides = new Map<string, Record<string, unknown>>();
    for (const d of snap.docs) {
      overrides.set(d.id, d.data());
    }

    return defaults.map((base) => {
      const ov = overrides.get(base.id);
      if (!ov) return base;
      const customImageUrl = sanitizeHttpsUrl(String(ov.customImageUrl || ''));
      return {
        ...base,
        status: ov.status === 'active' || ov.status === 'upcoming' ? ov.status : base.status,
        title: String(ov.title || base.title),
        shortDesc: String(ov.shortDesc || base.shortDesc),
        fullDesc: String(ov.fullDesc ?? base.fullDesc ?? ''),
        impactGoal: String(ov.impactGoal ?? base.impactGoal ?? ''),
        icon: (ov.icon as GiveGrowProject['icon']) || base.icon,
        headerGradient: String(ov.headerGradient || base.headerGradient),
        customImageUrl: customImageUrl || base.customImageUrl,
        submissionsClosed:
          typeof ov.submissionsClosed === 'boolean' ? ov.submissionsClosed : base.submissionsClosed,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProjectOverride(project: GiveGrowProject): Promise<void> {
  const safeId = sanitizeId(project.id);
  const path = `projects/${safeId}`;
  const docRef = doc(db, 'projects', safeId);
  const safeCustomImage = sanitizeHttpsUrl(project.customImageUrl);

  const updatableFields = {
    status: project.status,
    title: project.title.trim().slice(0, 140) || 'รอประกาศโครงการ',
    shortDesc: project.shortDesc.trim().slice(0, 300) || '-',
    fullDesc: (project.fullDesc || '').trim().slice(0, 1500),
    impactGoal: (project.impactGoal || '').trim().slice(0, 300),
    icon: project.icon,
    headerGradient: project.headerGradient.trim().slice(0, 120),
    customImageUrl: safeCustomImage,
    submissionsClosed: Boolean(project.submissionsClosed),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, updatableFields);
    } else {
      await setDoc(docRef, {
        id: safeId,
        monthIndex: project.monthIndex,
        monthName: project.monthName.trim().slice(0, 40),
        ...updatableFields,
        visibility: 'public',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Registrations & Ideas ---

export async function createRegistrationInDb(
  reg: Omit<GiveGrowRegistration, 'id' | 'submittedAt'>,
  uid: string
): Promise<GiveGrowRegistration> {
  const docId = sanitizeId(`reg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `registrations/${docId}`;
  try {
    await setDoc(doc(db, 'registrations', docId), {
      projectId: sanitizeId(reg.projectId),
      monthName: reg.monthName.trim().slice(0, 40),
      projectTitle: reg.projectTitle.trim().slice(0, 140),
      department: reg.department.trim().slice(0, 120),
      interested: true,
      submittedByUid: uid,
      createdAt: serverTimestamp(),
    });
    return {
      ...reg,
      id: docId,
      submittedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAdminRegistrationsFromDb(limitCount = 200): Promise<GiveGrowRegistration[]> {
  const path = 'registrations';
  try {
    const snap = await getDocs(query(collection(db, path), limit(limitCount)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          projectId: String(data.projectId || ''),
          monthName: String(data.monthName || ''),
          projectTitle: String(data.projectTitle || ''),
          department: String(data.department || ''),
          interested: Boolean(data.interested),
          submittedAt: timestampToIso(data.createdAt),
        };
      })
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteRegistrationFromDb(id: string): Promise<void> {
  const path = `registrations/${id}`;
  try {
    await deleteDoc(doc(db, 'registrations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createIdeaInDb(
  projectId: string,
  monthName: string,
  idea: string,
  uid: string
): Promise<IdeaRecord> {
  const docId = sanitizeId(`idea_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const path = `ideas/${docId}`;
  try {
    await setDoc(doc(db, 'ideas', docId), {
      projectId: sanitizeId(projectId),
      monthName: monthName.trim().slice(0, 40),
      idea: idea.trim().slice(0, 500),
      submittedByUid: uid,
      createdAt: serverTimestamp(),
    });
    return {
      id: docId,
      projectId,
      monthName,
      idea: idea.trim().slice(0, 500),
      submittedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAdminIdeasFromDb(limitCount = 200): Promise<IdeaRecord[]> {
  const path = 'ideas';
  try {
    const snap = await getDocs(query(collection(db, path), limit(limitCount)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          projectId: String(data.projectId || ''),
          monthName: String(data.monthName || ''),
          idea: String(data.idea || ''),
          submittedAt: timestampToIso(data.createdAt),
        };
      })
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteIdeaFromDb(id: string): Promise<void> {
  const path = `ideas/${id}`;
  try {
    await deleteDoc(doc(db, 'ideas', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
