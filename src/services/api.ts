/**
 * API Service Layer for AutoBiz AI
 * 
 * Currently loads from local JSON files.
 * Replace fetch URLs with your FastAPI backend endpoints for production.
 * 
 * FastAPI base URL (when ready): const API_BASE = 'http://localhost:8000/api'
 */

import type { Agent, Conversation, BusinessMetrics, ChartPoint, Recommendation, MarketplaceAgent, OnboardingConfig, OnboardingData } from '../types';

// Toggle this to switch between mock data and real API
const USE_MOCK = true;
const API_BASE = '/api'; // Change to your FastAPI URL in production

async function fetchJSON<T>(path: string): Promise<T> {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to fetch ${path}`);
    return res.json();
}

export const api = {
    // ──────────────────────── Agents ────────────────────────

    /** Get all hired agents */
    getAgents: async (): Promise<Agent[]> => {
        if (USE_MOCK) {
            const data = await fetchJSON<{ agents: Agent[] }>('/data/agents.json');
            return data.agents;
        }
        return fetchJSON(`${API_BASE}/agents`);
    },

    /** Get chat history for a specific agent */
    getChatHistory: async (agentId: string): Promise<Conversation | null> => {
        if (USE_MOCK) {
            const data = await fetchJSON<{ conversations: Record<string, Conversation> }>('/data/chat-history.json');
            return data.conversations[agentId] || null;
        }
        return fetchJSON(`${API_BASE}/chat/${agentId}`);
    },

    /** Send a message to an agent — returns the agent's reply */
    sendMessage: async (agentId: string, message: string): Promise<{ reply: string; toolExecution?: { tool: string; content: string } }> => {
        if (USE_MOCK) {
            // Simulate response delay
            await new Promise(r => setTimeout(r, 1200));
            return {
                reply: `I've processed your request: "${message.slice(0, 50)}..." Let me work on that for you. I'll have the results shortly.`,
            };
        }
        const res = await fetch(`${API_BASE}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ agent_id: agentId, message }),
        });
        return res.json();
    },

    // ──────────────────────── Business ────────────────────────

    /** Get business metrics */
    getMetrics: async (): Promise<BusinessMetrics> => {
        if (USE_MOCK) {
            const data = await fetchJSON<{ metrics: BusinessMetrics }>('/data/business-metrics.json');
            return data.metrics;
        }
        return fetchJSON(`${API_BASE}/business/metrics`);
    },

    /** Get chart data */
    getChartData: async (): Promise<Record<string, ChartPoint[]>> => {
        if (USE_MOCK) {
            const data = await fetchJSON<{ chartData: Record<string, ChartPoint[]> }>('/data/business-metrics.json');
            return data.chartData;
        }
        return fetchJSON(`${API_BASE}/business/charts`);
    },

    /** Get AI recommendations */
    getRecommendations: async (): Promise<Recommendation[]> => {
        if (USE_MOCK) {
            const data = await fetchJSON<{ ai_recommendations: Recommendation[] }>('/data/business-metrics.json');
            return data.ai_recommendations;
        }
        return fetchJSON(`${API_BASE}/business/recommendations`);
    },

    // ──────────────────────── Marketplace ────────────────────────

    /** Get marketplace agents */
    getMarketplaceAgents: async (): Promise<MarketplaceAgent[]> => {
        if (USE_MOCK) {
            const data = await fetchJSON<{ featured_agents: MarketplaceAgent[] }>('/data/marketplace-agents.json');
            return data.featured_agents;
        }
        return fetchJSON(`${API_BASE}/marketplace`);
    },

    /** Get marketplace categories */
    getCategories: async (): Promise<string[]> => {
        if (USE_MOCK) {
            const data = await fetchJSON<{ categories: string[] }>('/data/marketplace-agents.json');
            return data.categories;
        }
        return fetchJSON(`${API_BASE}/marketplace/categories`);
    },

    // ──────────────────────── Onboarding ────────────────────────

    /** Get onboarding config (industries, goals, challenges) */
    getOnboardingConfig: async (): Promise<OnboardingConfig> => {
        return fetchJSON('/data/onboarding-config.json');
    },

    /** Analyze business data — POST to FastAPI in production */
    analyzeBusiness: async (_data: OnboardingData): Promise<{ summary: string; recommended_agents: Array<{ agent_id: string; reason: string }> }> => {
        if (USE_MOCK) {
            // Simulate analysis time
            await new Promise(r => setTimeout(r, 8000));
            const config = await fetchJSON<OnboardingConfig>('/data/onboarding-config.json');
            return config.mock_response;
        }
        const res = await fetch(`${API_BASE}/onboarding/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(_data),
        });
        return res.json();
    },

    /** Upload documents — POST multipart in production */
    uploadDocuments: async (_files: File[]): Promise<{ success: boolean; fileIds: string[] }> => {
        if (USE_MOCK) {
            await new Promise(r => setTimeout(r, 1500));
            return { success: true, fileIds: _files.map((_, i) => `file-${i}`) };
        }
        const formData = new FormData();
        _files.forEach(f => formData.append('files', f));
        const res = await fetch(`${API_BASE}/upload`, { method: 'POST', body: formData });
        return res.json();
    },

    // ──────────────────────── Agent Management ────────────────────────

    /** Create a new custom agent */
    createAgent: async (config: Partial<Agent>): Promise<Agent> => {
        if (USE_MOCK) {
            await new Promise(r => setTimeout(r, 800));
            return { id: `custom-${Date.now()}`, status: 'online', avatar: '🤖', color: '#6366f1', ...config } as Agent;
        }
        const res = await fetch(`${API_BASE}/agents/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(config),
        });
        return res.json();
    },

    /** Update agent settings */
    updateAgentSettings: async (id: string, settings: Partial<Agent>): Promise<Agent> => {
        if (USE_MOCK) {
            await new Promise(r => setTimeout(r, 500));
            return { id, ...settings } as Agent;
        }
        const res = await fetch(`${API_BASE}/agents/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings),
        });
        return res.json();
    },
};
