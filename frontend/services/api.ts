class ApiService {
  private getApiUrl(): string {
    // Try to get from saved settings first
    try {
      const savedSettings = localStorage.getItem('systemSettings');
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        if (settings.apiUrl) {
          return settings.apiUrl;
        }
      }
    } catch (error) {
      console.error('[API] Error loading settings:', error);
    }
    
    // Fallback to environment variable or default
    try {
      if (typeof window !== 'undefined' && (window as any).VITE_API_URL) {
        return (window as any).VITE_API_URL;
      }
    } catch {}
    
    return 'http://localhost:3001/api';
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.getApiUrl()}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
      },
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error(`[API] Error ${options.method || 'GET'} ${endpoint}:`, error);
      throw error;
    }
  }

  // --- Encryption helpers ---
  private pemToArrayBuffer(pem: string) {
    const clean = pem.replace(/-----BEGIN PUBLIC KEY-----/, '')
                     .replace(/-----END PUBLIC KEY-----/, '')
                     .replace(/\s+/g, '');
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  }

  private async encryptRSAOAEP(plaintext: string, publicKeyPem: string): Promise<string> {
    const spki = this.pemToArrayBuffer(publicKeyPem);
    const key = await crypto.subtle.importKey(
      'spki',
      spki,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt']
    );
    const enc = new TextEncoder().encode(plaintext);
    const cipherBuf = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, enc);
    // ArrayBuffer -> base64
    const bytes = new Uint8Array(cipherBuf);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  // Lists
  async getLists() {
    // Note: This would need a backend endpoint to list all lists
    // For now, we'll use campaigns to get associated lists
    return this.request('/campaigns');
  }

  async getList(listId: string) {
    return this.request(`/lists/${listId}`);
  }

  async createList(listData: any) {
    return this.request('/lists', {
      method: 'POST',
      body: JSON.stringify(listData),
    });
  }

  async updateList(listId: string, updates: any) {
    return this.request(`/lists/${listId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteList(listId: string, deleteLeads = false) {
    return this.request(`/lists/${listId}?delete_leads=${deleteLeads}`, {
      method: 'DELETE',
    });
  }

  // Leads
  async searchLeads(phoneNumber: string, records = 1000) {
    return this.request(`/leads/search?phone_number=${phoneNumber}&records=${records}`);
  }

  async getLead(leadId: string, customFields = false) {
    return this.request(`/leads/${leadId}?custom_fields=${customFields ? 'Y' : 'N'}`);
  }

  async createLead(leadData: any) {
    return this.request('/leads', {
      method: 'POST',
      body: JSON.stringify(leadData),
    });
  }

  async updateLead(leadId: string, updates: any) {
    return this.request(`/leads/${leadId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteLead(leadId: string) {
    return this.request(`/leads/${leadId}`, {
      method: 'DELETE',
    });
  }

  // Campaigns
  async getCampaigns(campaignId?: string) {
    const query = campaignId ? `?campaign_id=${campaignId}` : '';
    return this.request(`/campaigns${query}`);
  }

  async getCampaignHopper(campaignId: string) {
    return this.request(`/campaigns/${campaignId}/hopper`);
  }

  // Agents
  async getLoggedInAgents(campaigns?: string, userGroups?: string) {
    const params = new URLSearchParams();
    if (campaigns) params.append('campaigns', campaigns);
    if (userGroups) params.append('user_groups', userGroups);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/agents/logged-in${query}`);
  }

  async getAgentStatus(agentUser: string) {
    return this.request(`/agents/${agentUser}/status`);
  }

  async login(agentUser: string, password: string) {
    // Try encrypted login using server public key
    try {
      const { publicKey } = await this.request('/auth/pubkey');
      const agent_user_enc = await this.encryptRSAOAEP(agentUser, publicKey);
      const password_enc = await this.encryptRSAOAEP(password, publicKey);
      return this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ agent_user_enc, password_enc }),
      });
    } catch (e) {
      console.warn('[API] Encryption unavailable, falling back to plaintext over TLS:', e);
      return this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ agent_user: agentUser, password }),
      });
    }
  }

  // Health check
  async healthCheck() {
    // Health endpoint is on root, not /api
    const apiUrl = this.getApiUrl();
    const baseUrl = apiUrl.replace('/api', '');
    const response = await fetch(`${baseUrl}/health`);
    return response.json();
  }
}

export default new ApiService();
