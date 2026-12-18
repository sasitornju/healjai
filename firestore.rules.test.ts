/**
 * Standalone verification test harness for the "Dirty Dozen" security invariants
 * documented in security_spec.md and enforced by firestore.rules.
 */

interface AuthContext {
  uid: string;
  email: string;
  emailVerified: boolean;
}

const VALID_ID = /^[a-zA-Z0-9_-]+$/;
const HTTPS_OR_EMPTY = /^(|https:\/\/.*)$/;
const ALLOWED_CATEGORIES = ['ภาพกิจกรรม', 'โครงการแบ่งปัน', 'ความประทับใจ', 'ข้อมูลเพิ่มเติม'];
const REQUIRED_SHARED_ITEM_KEYS = [
  'title',
  'description',
  'category',
  'imageUrl',
  'driveFileId',
  'driveWebViewLink',
  'department',
  'extraNote',
  'source',
  'visibility',
  'ownerUid',
  'ownerName',
  'createdAt',
  'updatedAt',
];

function isAdmin(auth: AuthContext | null): boolean {
  return Boolean(auth && auth.emailVerified && auth.email === 'sasitorn.drdeer@gmail.com');
}

function validateSharedItemCreate(
  docId: string,
  payload: Record<string, unknown>,
  auth: AuthContext | null,
  serverTime: string
): boolean {
  if (!auth || !auth.emailVerified) return false;
  if (!VALID_ID.test(docId) || docId.length > 128) return false;

  const keys = Object.keys(payload);
  if (!REQUIRED_SHARED_ITEM_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => REQUIRED_SHARED_ITEM_KEYS.includes(k))) return false;

  if (typeof payload.title !== 'string' || payload.title.length < 1 || payload.title.length > 120) return false;
  if (typeof payload.description !== 'string' || payload.description.length > 1000) return false;
  if (typeof payload.category !== 'string' || !ALLOWED_CATEGORIES.includes(payload.category)) return false;
  if (typeof payload.imageUrl !== 'string' || payload.imageUrl.length > 1000 || !HTTPS_OR_EMPTY.test(payload.imageUrl)) return false;
  if (payload.ownerUid !== auth.uid) return false;
  if (payload.createdAt !== serverTime || payload.updatedAt !== serverTime) return false;

  return true;
}

const SERVER_TIME = '2026-12-17T08:00:00Z';
const USER_A: AuthContext = { uid: 'userA_123', email: 'member@example.com', emailVerified: true };
const UNVERIFIED_ADMIN: AuthContext = { uid: 'spoof_uid', email: 'sasitorn.drdeer@gmail.com', emailVerified: false };

const BASE_PAYLOAD: Record<string, unknown> = {
  title: 'ภาพกิจกรรมวันเด็ก',
  description: 'ส่งมอบหนังสือให้น้องๆ',
  category: 'ภาพกิจกรรม',
  imageUrl: 'https://lh3.googleusercontent.com/d/abc123',
  driveFileId: 'abc123',
  driveWebViewLink: 'https://drive.google.com/file/d/abc123/view',
  department: 'สำนักเทคโนโลยีดิจิทัล',
  extraNote: 'สถานที่โรงเรียนบ้านดอย',
  source: 'app',
  visibility: 'shared',
  ownerUid: USER_A.uid,
  ownerName: 'สมชาย',
  createdAt: SERVER_TIME,
  updatedAt: SERVER_TIME,
};

const dirtyDozenResults: Array<{ name: string; allowed: boolean }> = [
  { name: '1. Unauthenticated create', allowed: validateSharedItemCreate('item-1', BASE_PAYLOAD, null, SERVER_TIME) },
  { name: '2. Unverified email create', allowed: validateSharedItemCreate('item-2', BASE_PAYLOAD, UNVERIFIED_ADMIN, SERVER_TIME) },
  { name: '3. Identity spoofing ownerUid', allowed: validateSharedItemCreate('item-3', { ...BASE_PAYLOAD, ownerUid: 'victim_uid' }, USER_A, SERVER_TIME) },
  { name: '4. Shadow field injection', allowed: validateSharedItemCreate('item-4', { ...BASE_PAYLOAD, isAdmin: true }, USER_A, SERVER_TIME) },
  { name: '5. Client timestamp forgery', allowed: validateSharedItemCreate('item-5', { ...BASE_PAYLOAD, createdAt: '2020-01-01T00:00:00Z' }, USER_A, SERVER_TIME) },
  { name: '6. Oversized title DoW', allowed: validateSharedItemCreate('item-6', { ...BASE_PAYLOAD, title: 'x'.repeat(121) }, USER_A, SERVER_TIME) },
  { name: '7. Invalid ID poisoning', allowed: validateSharedItemCreate('bad$id', BASE_PAYLOAD, USER_A, SERVER_TIME) },
  { name: '8. JavaScript URI XSS', allowed: validateSharedItemCreate('item-8', { ...BASE_PAYLOAD, imageUrl: 'javascript:alert(1)' }, USER_A, SERVER_TIME) },
  { name: '9. Admin email spoof unverified', allowed: isAdmin(UNVERIFIED_ADMIN) },
];

for (const testCase of dirtyDozenResults) {
  if (testCase.allowed) {
    throw new Error(`Security check failed — payload was unexpectedly allowed: ${testCase.name}`);
  }
}

if (!validateSharedItemCreate('item-valid', BASE_PAYLOAD, USER_A, SERVER_TIME)) {
  throw new Error('Valid payload was unexpectedly rejected');
}

console.log(`All ${dirtyDozenResults.length} security invariant checks passed.`);
