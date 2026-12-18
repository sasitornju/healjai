export interface DriveUploadResult {
  fileId: string;
  imageUrl: string;
  webViewLink: string;
  name: string;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetNames: string[];
}

export interface SheetSharedItemRow {
  title: string;
  category: 'ภาพกิจกรรม' | 'โครงการแบ่งปัน' | 'ความประทับใจ' | 'ข้อมูลเพิ่มเติม';
  description: string;
  imageUrl: string;
  department: string;
  extraNote: string;
  driveWebViewLink: string;
  ownerName: string;
}

export class WorkspaceAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkspaceAuthError';
  }
}

async function workspaceFetch(url: string, accessToken: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 401) {
    throw new WorkspaceAuthError('สิทธิ์การเชื่อมต่อ Google หมดอายุ กรุณาเข้าสู่ระบบด้วย Google ใหม่อีกครั้ง');
  }

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errBody = (await res.json()) as { error?: { message?: string } };
      if (errBody?.error?.message) {
        detail = errBody.error.message;
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(`ไม่สามารถเชื่อมต่อ Google Workspace ได้: ${detail}`);
  }

  return res;
}

export function extractSpreadsheetId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9_-]{15,160}$/.test(trimmed)) return trimmed;
  return null;
}

export async function uploadImageToDrive(
  accessToken: string,
  file: File,
  description = 'Uploaded via ส่งใจ · Give & Grow'
): Promise<DriveUploadResult> {
  const metadata = {
    name: `songjai_${Date.now()}_${file.name}`,
    description,
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', file);

  const uploadRes = await workspaceFetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    accessToken,
    {
      method: 'POST',
      body: form,
    }
  );
  const uploaded = (await uploadRes.json()) as {
    id: string;
    name: string;
    webViewLink?: string;
  };

  // Grant read access via link so team members viewing the shared gallery or Sheet can preview the photo
  await workspaceFetch(
    `https://www.googleapis.com/drive/v3/files/${uploaded.id}/permissions`,
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: 'reader',
        type: 'anyone',
      }),
    }
  );

  return {
    fileId: uploaded.id,
    name: uploaded.name,
    imageUrl: `https://drive.google.com/thumbnail?id=${uploaded.id}&sz=w1200`,
    webViewLink: uploaded.webViewLink || `https://drive.google.com/file/d/${uploaded.id}/view`,
  };
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  if (!fileId) return;
  await workspaceFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, accessToken, {
    method: 'DELETE',
  });
}

export async function createGiveGrowSpreadsheet(
  accessToken: string,
  title = 'ส่งใจ Give & Grow — คลังภาพและฐานข้อมูล'
): Promise<SpreadsheetMetadata> {
  const createRes = await workspaceFetch('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        { properties: { title: 'SharedGallery' } },
        { properties: { title: 'Projects12Months' } },
        { properties: { title: 'Registrations' } },
      ],
    }),
  });

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties: { title: string };
    sheets: Array<{ properties: { title: string } }>;
  };

  const sheetNames = created.sheets.map((s) => s.properties.title);

  // Write clean header row to SharedGallery tab
  await syncValuesToSheet(accessToken, created.spreadsheetId, 'SharedGallery', [
    ['หัวข้อ (Title)', 'หมวดหมู่ (Category)', 'รายละเอียด (Description)', 'ลิงก์รูปภาพ (Image URL)', 'สำนัก (Department)', 'ข้อมูลเพิ่มเติม (Extra Note)', 'ลิงก์ Google Drive', 'ผู้แบ่งปัน', 'เวลาที่บันทึก'],
  ]);

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetTitle: created.properties.title,
    spreadsheetUrl: created.spreadsheetUrl,
    sheetNames,
  };
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const res = await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    accessToken
  );

  const data = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties: { title: string };
    sheets?: Array<{ properties: { title: string } }>;
  };

  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetTitle: data.properties?.title || 'Google Sheet',
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheetNames: (data.sheets || []).map((s) => s.properties.title),
  };
}

export async function syncValuesToSheet(
  accessToken: string,
  spreadsheetId: string,
  tabName: string,
  rows: Array<Array<string | number | boolean>>
): Promise<void> {
  const encodedTab = encodeURIComponent(tabName);
  // Clear existing range first so deleted rows don't linger
  await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodedTab}!A1:Z1000:clear`,
    accessToken,
    { method: 'POST' }
  );

  await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodedTab}!A1?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        range: `${tabName}!A1`,
        majorDimension: 'ROWS',
        values: rows,
      }),
    }
  );
}

const VALID_CATEGORIES = ['ภาพกิจกรรม', 'โครงการแบ่งปัน', 'ความประทับใจ', 'ข้อมูลเพิ่มเติม'] as const;

function normalizeCategory(raw: string): SheetSharedItemRow['category'] {
  const found = VALID_CATEGORIES.find((c) => c === raw.trim());
  return found ?? 'ข้อมูลเพิ่มเติม';
}

function normalizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https:\/\//i.test(trimmed)) {
    // Convert standard Google Drive /file/d/{id}/view links into thumbnail URLs when applicable
    const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (driveMatch?.[1]) {
      return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
    }
    return trimmed;
  }
  return '';
}

export async function readSharedItemsFromSheet(
  accessToken: string,
  spreadsheetId: string,
  tabName: string
): Promise<SheetSharedItemRow[]> {
  const encodedTab = encodeURIComponent(tabName);
  const res = await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodedTab}!A1:I200`,
    accessToken
  );

  const data = (await res.json()) as { values?: string[][] };
  const allRows = data.values || [];
  if (allRows.length === 0) return [];

  // Skip header row if first row looks like column headers
  const firstCell = (allRows[0]?.[0] || '').toLowerCase();
  const hasHeader =
    firstCell.includes('title') ||
    firstCell.includes('หัวข้อ') ||
    firstCell.includes('ชื่อ') ||
    firstCell.includes('รายการ');

  const dataRows = hasHeader ? allRows.slice(1) : allRows;

  return dataRows
    .map((row): SheetSharedItemRow | null => {
      const title = (row[0] || '').trim();
      if (!title) return null;
      return {
        title: title.slice(0, 120),
        category: normalizeCategory(row[1] || ''),
        description: (row[2] || '').trim().slice(0, 1000),
        imageUrl: normalizeImageUrl(row[3] || ''),
        department: (row[4] || '').trim().slice(0, 120),
        extraNote: (row[5] || '').trim().slice(0, 500),
        driveWebViewLink: normalizeImageUrl(row[6] || ''),
        ownerName: (row[7] || '').trim().slice(0, 100),
      };
    })
    .filter((item): item is SheetSharedItemRow => item !== null);
}
