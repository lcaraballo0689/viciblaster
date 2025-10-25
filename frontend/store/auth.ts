import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface VicidialUserInfo {
  timestamp: string;
  agent_user: string;
  user: {
    user: string;
    full_name: string;
    user_group: string;
    user_level: string; // backend returns string; we can parse as number if needed
    active: string; // "Y" | "N"
  };
  permissions?: {
    user_group?: string;
    user_level?: number;
    active?: boolean;
    campaigns?: string[];
    ingroups?: string[];
  };
  agentStatus?: Record<string, any> | null;
  agentStatusError?: string | null;
  loggedInAgent?: Record<string, any> | null;
}

interface AuthState {
  isAuthenticated: boolean;
  userInfo: VicidialUserInfo | null;
  login: (userInfo: VicidialUserInfo) => void;
  logout: () => void;
  hasCampaignAccess: (campaignId: string) => boolean;
  hasIngroupAccess: (ingroupId: string) => boolean;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      userInfo: null,
      login: (userInfo) => {
        set({ isAuthenticated: true, userInfo });
      },
      logout: () => {
        set({ isAuthenticated: false, userInfo: null });
      },
      hasCampaignAccess: (campaignId: string) => {
        const campaigns = get().userInfo?.permissions?.campaigns || [];
        return campaigns.includes(campaignId);
      },
      hasIngroupAccess: (ingroupId: string) => {
        const ingroups = get().userInfo?.permissions?.ingroups || [];
        return ingroups.includes(ingroupId);
      },
      isAdmin: () => {
        const grp = get().userInfo?.user?.user_group?.toUpperCase();
        const lvlStr = get().userInfo?.user?.user_level;
        const lvl = typeof lvlStr === "string" ? parseInt(lvlStr, 10) : Number(lvlStr);
        return grp === "ADMIN" || (Number.isFinite(lvl) && lvl >= 7);
      },
    }),
    {
      name: "auth-store",
      version: 1,
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated, userInfo: state.userInfo }),
    }
  )
);