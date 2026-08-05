import { BioSite, BioConfig, NicheCategory } from '../types';
import { DEFAULT_BIO_CONFIG } from '../data/presets';

const BIOSITES_STORAGE_KEY = 'biosystem_pro_sites_v2';
const ACTIVE_SITE_KEY = 'biosystem_active_site_id_v2';

// Initial seed list of BioSites if localStorage is empty
const INITIAL_SEED_SITES: BioSite[] = [
  {
    id: 'site-studio-elena',
    slug: 'studio-elena',
    name: 'Studio Elena & Estética Luxo',
    published: true,
    publishedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Studio Elena & Estética Luxo',
      tagline: 'Especialista em Harmonização & Cilios Deluxe',
      location: 'São Paulo - SP | Moema',
    }
  },
  {
    id: 'site-clinica-nude',
    slug: 'clinica-nude-spa',
    name: 'Clínica Nude Spa & Relax',
    published: true,
    publishedAt: new Date().toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    config: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Clínica Nude Spa & Relax',
      tagline: 'Sua experiência de rejuvenescimento corporal',
      themeColor: 'rose-gold',
      location: 'Jardins - São Paulo',
    }
  },
  {
    id: 'site-espaco-vip',
    slug: 'espaco-beleza-vip',
    name: 'Espaço Beleza VIP (Rascunho)',
    published: false,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    config: {
      ...DEFAULT_BIO_CONFIG,
      studioName: 'Espaço Beleza VIP',
      tagline: 'Maquiagem Profissional e Cursos de Estética',
      themeColor: 'dark-gold',
      location: 'Alphaville - Barueri',
    }
  }
];

// Helper to sanitize slug
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '') || 'biosite-' + Date.now().toString(36);
}

// Get all stored BioSites
export function getAllBioSites(): BioSite[] {
  try {
    const raw = localStorage.getItem(BIOSITES_STORAGE_KEY);
    if (raw !== null) {
      const parsed: BioSite[] = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading bio sites from localStorage', e);
  }

  // If first time ever or empty, seed with initial templates
  saveAllBioSites(INITIAL_SEED_SITES);
  return INITIAL_SEED_SITES;
}

// Delete All BioSites
export function deleteAllBioSites(): BioSite[] {
  saveAllBioSites([]);
  try {
    localStorage.setItem(ACTIVE_SITE_KEY, '');
  } catch (e) {}
  return [];
}

// Save all BioSites array
export function saveAllBioSites(sites: BioSite[]): void {
  try {
    localStorage.setItem(BIOSITES_STORAGE_KEY, JSON.stringify(sites));
  } catch (e) {
    console.error('Error saving bio sites to localStorage', e);
  }
}

// Get Active BioSite ID
export function getActiveSiteId(sites: BioSite[]): string {
  try {
    const savedId = localStorage.getItem(ACTIVE_SITE_KEY);
    if (savedId && sites.some(s => s.id === savedId)) {
      return savedId;
    }
  } catch (e) {
    console.error('Error reading active site ID', e);
  }
  return sites[0]?.id || '';
}

// Set Active BioSite ID
export function setActiveSiteId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_SITE_KEY, id);
  } catch (e) {
    console.error('Error setting active site ID', e);
  }
}

// Create new BioSite
export function createNewBioSite(
  name: string, 
  customConfig?: Partial<BioConfig>,
  meta?: {
    clientName?: string;
    clientPhone?: string;
    niche?: NicheCategory;
    planStatus?: 'active' | 'pending' | 'expired';
    monthlyValue?: string;
    notes?: string;
    customSlug?: string;
  }
): BioSite {
  const sites = getAllBioSites();
  const baseSlug = meta?.customSlug ? generateSlug(meta.customSlug) : generateSlug(name);
  
  // Ensure unique slug
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (sites.some(s => s.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter++;
  }

  const newSite: BioSite = {
    id: `site-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    slug: uniqueSlug,
    name: name.trim() || 'Novo LinkBio',
    published: true, // Auto publish on creation or draft
    publishedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    clientName: meta?.clientName || '',
    clientPhone: meta?.clientPhone || '',
    niche: meta?.niche || 'estetica',
    planStatus: meta?.planStatus || 'active',
    monthlyValue: meta?.monthlyValue || 'R$ 49,90/mês',
    notes: meta?.notes || '',
    config: {
      ...DEFAULT_BIO_CONFIG,
      studioName: name.trim() || 'Meu Studio Elegante',
      ...customConfig,
    }
  };

  const updatedSites = [newSite, ...sites];
  saveAllBioSites(updatedSites);
  setActiveSiteId(newSite.id);
  return newSite;
}

// Update BioSite Metadata & Client information
export function updateBioSiteMetadata(
  siteId: string, 
  metaUpdates: Partial<Omit<BioSite, 'id' | 'createdAt' | 'config'>>
): BioSite[] {
  const sites = getAllBioSites();
  
  const updatedSites = sites.map(s => {
    if (s.id === siteId) {
      let slugCandidate = s.slug;
      if (metaUpdates.slug && metaUpdates.slug !== s.slug) {
        const generated = generateSlug(metaUpdates.slug);
        // check uniqueness among other sites
        const isConflict = sites.some(other => other.id !== siteId && other.slug === generated);
        if (!isConflict && generated.length > 0) {
          slugCandidate = generated;
        }
      }

      return {
        ...s,
        ...metaUpdates,
        slug: slugCandidate,
        updatedAt: new Date().toISOString(),
      };
    }
    return s;
  });

  saveAllBioSites(updatedSites);
  return updatedSites;
}

// Duplicate BioSite
export function duplicateBioSite(siteId: string): BioSite | null {
  const sites = getAllBioSites();
  const target = sites.find(s => s.id === siteId);
  if (!target) return null;

  const newName = `Cópia de ${target.name}`;
  const baseSlug = generateSlug(newName);
  
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (sites.some(s => s.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter++;
  }

  const cloned: BioSite = {
    ...target,
    id: `site-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    name: newName,
    slug: uniqueSlug,
    published: false, // Start clone as draft
    publishedAt: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config: {
      ...target.config,
      studioName: target.config.studioName + ' (Cópia)',
    }
  };

  const updatedSites = [cloned, ...sites];
  saveAllBioSites(updatedSites);
  return cloned;
}

// Toggle Publication Status
export function togglePublishBioSite(siteId: string): BioSite | null {
  const sites = getAllBioSites();
  let updatedSite: BioSite | null = null;

  const updatedSites = sites.map(s => {
    if (s.id === siteId) {
      const nextStatus = !s.published;
      updatedSite = {
        ...s,
        published: nextStatus,
        publishedAt: nextStatus ? new Date().toISOString() : s.publishedAt,
        updatedAt: new Date().toISOString(),
      };
      return updatedSite;
    }
    return s;
  });

  saveAllBioSites(updatedSites);
  return updatedSite;
}

// Save specific site config updates
export function updateBioSiteConfig(siteId: string, newConfig: BioConfig, newName?: string, newSlug?: string): BioSite[] {
  const sites = getAllBioSites();
  
  const updatedSites = sites.map(s => {
    if (s.id === siteId) {
      const slugCandidate = newSlug ? generateSlug(newSlug) : s.slug;
      return {
        ...s,
        name: newName || newConfig.studioName || s.name,
        slug: slugCandidate,
        config: newConfig,
        updatedAt: new Date().toISOString(),
      };
    }
    return s;
  });

  saveAllBioSites(updatedSites);
  return updatedSites;
}

// Delete BioSite
export function deleteBioSite(siteId: string): BioSite[] {
  const sites = getAllBioSites();
  const updatedSites = sites.filter(s => s.id !== siteId);
  saveAllBioSites(updatedSites);
  
  // Reset active site ID if current was deleted
  if (updatedSites.length > 0) {
    setActiveSiteId(updatedSites[0].id);
  }
  
  return updatedSites;
}

// Find BioSite by Slug or ID
export function findBioSiteBySlugOrId(identifier: string): BioSite | null {
  const sites = getAllBioSites();
  const clean = identifier.trim().toLowerCase();
  return sites.find(s => s.slug.toLowerCase() === clean || s.id.toLowerCase() === clean) || null;
}
