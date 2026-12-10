import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_CERTIFICATIONS,
  INITIAL_CODING_PROFILES,
  INITIAL_EDUCATION,
  INITIAL_EXPERIENCE,
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_SITE_SETTINGS,
  INITIAL_SKILLS,
} from '../data/initialPortfolioData';
import { fetchPublicPortfolioData } from '../services/firestoreService';

const PortfolioContext = createContext(null);

const DEFAULT_STATE = {
  isSeeded: false,
  profile: INITIAL_PROFILE,
  siteSettings: INITIAL_SITE_SETTINGS,
  skills: INITIAL_SKILLS,
  projects: INITIAL_PROJECTS,
  education: INITIAL_EDUCATION,
  certifications: INITIAL_CERTIFICATIONS,
  achievements: INITIAL_ACHIEVEMENTS,
  codingProfiles: INITIAL_CODING_PROFILES,
  experience: INITIAL_EXPERIENCE,
};

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchPublicPortfolioData();
      setData(result);

      if (result.siteSettings?.websiteTitle) {
        document.title = result.siteSettings.websiteTitle;
      }
      if (result.siteSettings?.metaDescription) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) {
          meta.setAttribute('content', result.siteSettings.metaDescription);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        refreshPortfolio: loadPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider');
  return ctx;
}
