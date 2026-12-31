export interface FamilyMember {
  id: string;
  userId: string;
  fullName: string;
  relationship: string;
  dateOfBirth: string | null;
  gender: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NoteItem {
  id: string;
  userId: string;
  familyMemberId: string | null;
  brandId: string | null;
  purchaseId: string | null;
  title: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

const apiBaseUrl = (process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8082').replace(/\/+$/, '');

async function request<T>(path: string, token: string | null, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (HTTP ${response.status}).`;
    try {
      const data = (await response.json()) as { message?: string; error?: string };
      if (data.message) message = data.message;
      else if (data.error) message = data.error;
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function listFamilyMembersApi(userId: string, token: string | null): Promise<FamilyMember[]> {
  return request<FamilyMember[]>(`/api/family-members?userId=${encodeURIComponent(userId)}`, token);
}

export function createFamilyMemberApi(
  payload: {
    userId: string;
    fullName: string;
    relationship: string;
    dateOfBirth?: string | null;
    gender?: string | null;
  },
  token: string | null,
): Promise<FamilyMember> {
  return request<FamilyMember>('/api/family-members', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFamilyMemberApi(
  id: string,
  payload: {
    fullName: string;
    relationship: string;
    dateOfBirth?: string | null;
    gender?: string | null;
  },
  token: string | null,
): Promise<FamilyMember> {
  return request<FamilyMember>(`/api/family-members/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteFamilyMemberApi(id: string, token: string | null): Promise<void> {
  return request<void>(`/api/family-members/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export function listNotesApi(userId: string, token: string | null): Promise<NoteItem[]> {
  return request<NoteItem[]>(`/api/notes?userId=${encodeURIComponent(userId)}`, token);
}

export function createNoteApi(
  payload: { userId: string; familyMemberId?: string | null; content: string; title?: string },
  token: string | null,
): Promise<NoteItem> {
  return request<NoteItem>('/api/notes', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateNoteApi(
  id: string,
  payload: { familyMemberId?: string | null; content: string; title?: string | null },
  token: string | null,
): Promise<NoteItem> {
  return request<NoteItem>(`/api/notes/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteNoteApi(id: string, token: string | null): Promise<void> {
  return request<void>(`/api/notes/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export interface BrandItem {
  id: string;
  userId: string | null;
  name: string;
  category: string | null;
  websiteUrl: string | null;
}

export interface SizeItem {
  id: string;
  familyMemberId: string;
  brandId: string | null;
  itemType: string;
  sizeLabel: string;
  fitNotes: string | null;
}

export interface PurchaseItem {
  id: string;
  familyMemberId: string;
  brandId: string | null;
  sizeId: string | null;
  itemName: string;
  sizePurchased: string | null;
  price: number | null;
  currency: string;
  storeName: string | null;
  purchasedAt: string;
}

export function listBrandsApi(userId: string | null, token: string | null): Promise<BrandItem[]> {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
  return request<BrandItem[]>(`/api/brands${query}`, token);
}

export function listSizesApi(token: string | null): Promise<SizeItem[]> {
  return request<SizeItem[]>('/api/sizes', token);
}

export function listPurchasesApi(token: string | null): Promise<PurchaseItem[]> {
  return request<PurchaseItem[]>('/api/purchases', token);
}

export interface MeasurementItem {
  id: string;
  familyMemberId: string;
  category: string;
  measurementValue: number;
  unit: string;
  measuredAt: string;
  createdAt: string;
  updatedAt: string;
}

export function listMeasurementsApi(
  familyMemberId: string | null,
  token: string | null,
): Promise<MeasurementItem[]> {
  const query = familyMemberId ? `?familyMemberId=${encodeURIComponent(familyMemberId)}` : '';
  return request<MeasurementItem[]>(`/api/measurements${query}`, token);
}

export function createMeasurementApi(
  payload: {
    familyMemberId: string;
    category: string;
    measurementValue: number;
    unit: string;
  },
  token: string | null,
): Promise<MeasurementItem> {
  return request<MeasurementItem>('/api/measurements', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateMeasurementApi(
  id: string,
  payload: {
    category: string;
    measurementValue: number;
    unit: string;
  },
  token: string | null,
): Promise<MeasurementItem> {
  return request<MeasurementItem>(`/api/measurements/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteMeasurementApi(id: string, token: string | null): Promise<void> {
  return request<void>(`/api/measurements/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export function createBrandApi(
  payload: { userId: string; name: string; category?: string | null; websiteUrl?: string | null },
  token: string | null,
): Promise<BrandItem> {
  return request<BrandItem>('/api/brands', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateBrandApi(
  id: string,
  payload: { name: string; category?: string | null; websiteUrl?: string | null },
  token: string | null,
): Promise<BrandItem> {
  return request<BrandItem>(`/api/brands/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteBrandApi(id: string, token: string | null): Promise<void> {
  return request<void>(`/api/brands/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}

export function createSizeApi(
  payload: {
    familyMemberId: string;
    brandId?: string | null;
    itemType: string;
    sizeLabel: string;
    fitNotes?: string | null;
  },
  token: string | null,
): Promise<SizeItem> {
  return request<SizeItem>('/api/sizes', token, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSizeApi(
  id: string,
  payload: {
    brandId?: string | null;
    itemType: string;
    sizeLabel: string;
    fitNotes?: string | null;
  },
  token: string | null,
): Promise<SizeItem> {
  return request<SizeItem>(`/api/sizes/${encodeURIComponent(id)}`, token, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteSizeApi(id: string, token: string | null): Promise<void> {
  return request<void>(`/api/sizes/${encodeURIComponent(id)}`, token, {
    method: 'DELETE',
  });
}
