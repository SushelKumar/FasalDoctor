import type {
  AvailabilityStatus,
  ConsultationRequest,
  ConsultationStatus,
  DiseaseScan,
  KnowledgeArticle,
  Language,
  User,
  UserRole,
} from '../types';
import { apiRequest, resolveAssetUrl } from './api';

export interface AdminOverviewData {
  counts: {
    totalUsers: number;
    farmers: number;
    experts: number;
    admins: number;
    totalScans: number;
    healthyScans: number;
    flaggedScans: number;
    totalConsultations: number;
    pendingConsultations: number;
    respondedConsultations: number;
    knowledgeArticles: number;
  };
  diseaseBreakdown: Array<{ disease: string; count: number }>;
  consultationBreakdown: Array<{ status: string; count: number }>;
  integrations: {
    mobilenetV2Configured: boolean;
    databaseEngine: string;
  };
}

export interface AdminCreateExpertPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  location: string;
  preferredLanguage: Language;
  specialization: string;
  qualifications: string;
  experienceYears: number;
  languages: string[];
  availability: AvailabilityStatus;
  bio: string;
}

export interface KnowledgeArticlePayload {
  category: string;
  title: { en: string; ur: string };
  summary: { en: string; ur: string };
  content: { en: string[]; ur: string[] };
  readTimeMinutes: number;
  imageUrl: string;
  isDemoContent?: boolean;
}

export const adminService = {
  getOverview(): Promise<AdminOverviewData> {
    return apiRequest<AdminOverviewData>('/api/admin/overview', { method: 'GET' });
  },

  getUsers(role: string = 'ALL'): Promise<User[]> {
    return apiRequest<User[]>(`/api/admin/users?role=${encodeURIComponent(role)}`, {
      method: 'GET',
    });
  },

  createExpert(payload: AdminCreateExpertPayload): Promise<User> {
    return apiRequest<User>('/api/admin/experts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateUser(
    userId: string,
    payload: {
      name?: string;
      phone?: string;
      location?: string;
      role?: UserRole;
      isActive?: boolean;
      availability?: AvailabilityStatus;
      specialization?: string;
      qualifications?: string;
      experienceYears?: number;
    }
  ): Promise<User> {
    return apiRequest<User>(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteUser(userId: string): Promise<{ deleted: boolean; id: string }> {
    return apiRequest(`/api/admin/users/${userId}`, { method: 'DELETE' });
  },

  async getScans(disease: string = 'ALL'): Promise<DiseaseScan[]> {
    const scans = await apiRequest<DiseaseScan[]>(
      `/api/admin/scans?disease=${encodeURIComponent(disease)}`,
      { method: 'GET' }
    );
    return scans.map((s) => ({ ...s, imageUrl: resolveAssetUrl(s.imageUrl) }));
  },

  deleteScan(scanId: string): Promise<{ deleted: boolean; id: string }> {
    return apiRequest(`/api/admin/scans/${scanId}`, { method: 'DELETE' });
  },

  async getConsultations(statusFilter: string = 'ALL'): Promise<ConsultationRequest[]> {
    const list = await apiRequest<ConsultationRequest[]>(
      `/api/admin/consultations?status_filter=${encodeURIComponent(statusFilter)}`,
      { method: 'GET' }
    );
    return list.map((c) => ({
      ...c,
      images: (c.images || []).map(resolveAssetUrl),
    }));
  },

  updateConsultation(
    id: string,
    payload: { status: ConsultationStatus; expertId?: string; expertName?: string }
  ): Promise<ConsultationRequest> {
    return apiRequest<ConsultationRequest>(`/api/admin/consultations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getKnowledgeArticles(): Promise<KnowledgeArticle[]> {
    return apiRequest<KnowledgeArticle[]>('/api/knowledge', { method: 'GET' });
  },

  createKnowledgeArticle(payload: KnowledgeArticlePayload): Promise<KnowledgeArticle> {
    return apiRequest<KnowledgeArticle>('/api/admin/knowledge', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateKnowledgeArticle(
    id: string,
    payload: KnowledgeArticlePayload
  ): Promise<KnowledgeArticle> {
    return apiRequest<KnowledgeArticle>(`/api/admin/knowledge/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteKnowledgeArticle(id: string): Promise<{ deleted: boolean; id: string }> {
    return apiRequest(`/api/admin/knowledge/${id}`, { method: 'DELETE' });
  },
};
