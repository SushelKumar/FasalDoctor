import { apiRequest, resolveAssetUrl } from './api';
import type {
  AppNotification,
  AssistantMessage,
  ConsultationPriority,
  ConsultationRequest,
  DiseaseScan,
  ExpertProfile,
  KnowledgeArticle,
  Language,
  WeatherAdvisoryData,
} from '../types';

function normalizeScan(s: DiseaseScan): DiseaseScan {
  return { ...s, imageUrl: resolveAssetUrl(s.imageUrl) };
}

function normalizeConsultation(c: ConsultationRequest): ConsultationRequest {
  return { ...c, images: (c.images || []).map(resolveAssetUrl) };
}

export const mobileDiseaseService = {
  async predictDisease(params: {
    imageUri: string;
    fileName: string;
    mimeType?: string;
    farmerId: string;
    location: string;
    notes?: string;
  }): Promise<DiseaseScan> {
    const formData = new FormData();
    formData.append('file', {
      uri: params.imageUri,
      name: params.fileName || 'leaf.jpg',
      type: params.mimeType || 'image/jpeg',
    } as unknown as Blob);
    formData.append('farmer_id', params.farmerId);
    formData.append('location', params.location);
    if (params.notes) {
      formData.append('notes', params.notes);
    }

    const res = await apiRequest<DiseaseScan>(
      '/api/disease/predict',
      { method: 'POST', body: formData },
      15000
    );
    return normalizeScan(res);
  },

  async getHistory(farmerId?: string): Promise<DiseaseScan[]> {
    const qs = farmerId ? `?farmer_id=${encodeURIComponent(farmerId)}` : '';
    const list = await apiRequest<DiseaseScan[]>(`/api/disease/history${qs}`, {
      method: 'GET',
    });
    return list.map(normalizeScan);
  },

  async getById(scanId: string): Promise<DiseaseScan> {
    const item = await apiRequest<DiseaseScan>(`/api/disease/${scanId}`, {
      method: 'GET',
    });
    return normalizeScan(item);
  },

  async saveToHistory(scanId: string): Promise<DiseaseScan> {
    const item = await apiRequest<DiseaseScan>(`/api/disease/${scanId}/save`, {
      method: 'PATCH',
    });
    return normalizeScan(item);
  },
};

export const mobileWeatherService = {
  getLocations(): Promise<{ locations: string[] }> {
    return apiRequest<{ locations: string[] }>('/api/weather/locations', {
      method: 'GET',
    });
  },

  getAdvisory(location: string): Promise<WeatherAdvisoryData> {
    return apiRequest<WeatherAdvisoryData>(
      `/api/weather/advisory?location=${encodeURIComponent(location)}`,
      { method: 'GET' }
    );
  },
};

export const mobileAssistantService = {
  getHistory(): Promise<AssistantMessage[]> {
    return apiRequest<AssistantMessage[]>('/api/assistant/history', {
      method: 'GET',
    });
  },

  sendMessage(
    message: string,
    language: Language,
    viaVoice = false
  ): Promise<{ userMessage: AssistantMessage; assistantMessage: AssistantMessage }> {
    return apiRequest('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message, language, viaVoice }),
    });
  },

  clearHistory(): Promise<{ message: string }> {
    return apiRequest('/api/assistant/history', { method: 'DELETE' });
  },

  async transcribeAudio(
    audioUri: string,
    language: Language
  ): Promise<{
    text: string;
    language: Language;
    isDemoMode: boolean;
    configured: boolean;
    engineLabel: string;
  }> {
    const formData = new FormData();
    formData.append('audio', {
      uri: audioUri,
      name: 'voice-query.m4a',
      type: 'audio/m4a',
    } as unknown as Blob);
    formData.append('language', language);
    return apiRequest(
      '/api/speech/transcribe',
      { method: 'POST', body: formData },
      15000
    );
  },
};

export const mobileConsultationService = {
  getExperts(): Promise<ExpertProfile[]> {
    return apiRequest<ExpertProfile[]>('/api/experts', { method: 'GET' });
  },

  async uploadImage(uri: string, name = 'crop.jpg', type = 'image/jpeg'): Promise<string> {
    const formData = new FormData();
    formData.append('file', {
      uri,
      name,
      type,
    } as unknown as Blob);
    const res = await apiRequest<{ imageUrl: string }>(
      '/api/uploads/image',
      { method: 'POST', body: formData },
      15000
    );
    return res.imageUrl;
  },

  async createRequest(payload: {
    subject: string;
    description: string;
    cropType: string;
    category: ConsultationRequest['category'];
    preferredLanguage: Language;
    images: string[];
    expertId?: string;
    priority: ConsultationPriority;
    linkedScanId?: string;
    linkedScanSummary?: string;
  }): Promise<ConsultationRequest> {
    const res = await apiRequest<ConsultationRequest>('/api/consultations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return normalizeConsultation(res);
  },

  async getFarmerRequests(farmerId: string): Promise<ConsultationRequest[]> {
    const list = await apiRequest<ConsultationRequest[]>(
      `/api/consultations/farmer/${farmerId}`,
      { method: 'GET' }
    );
    return list.map(normalizeConsultation);
  },

  async getById(id: string): Promise<ConsultationRequest> {
    const item = await apiRequest<ConsultationRequest>(`/api/consultations/${id}`, {
      method: 'GET',
    });
    return normalizeConsultation(item);
  },

  async sendFollowUp(
    id: string,
    text: string,
    language: Language
  ): Promise<ConsultationRequest> {
    const res = await apiRequest<ConsultationRequest>(`/api/consultations/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text, language }),
    });
    return normalizeConsultation(res);
  },
};

export const mobileKnowledgeService = {
  async list(category = 'All', q = ''): Promise<KnowledgeArticle[]> {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (q.trim()) params.append('q', q.trim());
    const qs = params.toString() ? `?${params.toString()}` : '';
    const list = await apiRequest<KnowledgeArticle[]>(`/api/knowledge${qs}`, {
      method: 'GET',
    });
    return list.map((a) => ({ ...a, imageUrl: resolveAssetUrl(a.imageUrl) }));
  },

  async getById(id: string): Promise<KnowledgeArticle> {
    const art = await apiRequest<KnowledgeArticle>(`/api/knowledge/${id}`, {
      method: 'GET',
    });
    return { ...art, imageUrl: resolveAssetUrl(art.imageUrl) };
  },
};

export const mobileNotificationService = {
  list(): Promise<AppNotification[]> {
    return apiRequest<AppNotification[]>('/api/notifications', { method: 'GET' });
  },
  markRead(id: string): Promise<AppNotification[]> {
    return apiRequest<AppNotification[]>(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },
  markAllRead(): Promise<AppNotification[]> {
    return apiRequest<AppNotification[]>('/api/notifications/read-all', {
      method: 'POST',
    });
  },
};
