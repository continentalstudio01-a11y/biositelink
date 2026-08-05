export interface CustomLink {
  id: string;
  title: string;
  url: string;
  icon: string; // lucide icon name or emoji
  active: boolean;
}

export interface CatalogItem {
  id: string;
  title: string;
  price: string;
  img: string; // URL of image or video
  mediaType?: 'image' | 'video';
  description?: string;
  category?: string;
  active: boolean;
}

export type CatalogMode = 'simple' | 'price';

export type ThemePreset = 'classic-nude' | 'dark-gold' | 'rose-gold' | 'minimal-white' | 'emerald';

export interface BioConfig {
  studioName: string;
  tagline: string;
  location: string;
  coverImg: string;
  coverType?: 'image' | 'video';
  avatarImg: string;
  avatarType?: 'image' | 'video';
  themeColor: ThemePreset;
  whats: string;
  whatsMsg: string;
  insta: string;
  site: string;
  tiktok: string;
  customLinks: CustomLink[];
  catMode: CatalogMode;
  items: CatalogItem[];
  adminPass: string;
}

export interface ImagePreset {
  name: string;
  url: string;
  type?: 'image' | 'video';
  category: string;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  category: 'cover' | 'avatar' | 'catalog' | 'general';
  createdAt: string;
  fileSize?: string;
}

export type NicheCategory = 
  | 'estetica'
  | 'odonto_saude'
  | 'cabelo_barbearia'
  | 'gastronomia'
  | 'fitness'
  | 'direito_consultoria'
  | 'moda_loja'
  | 'criador_digital'
  | 'outros';

export interface BioSite {
  id: string;
  slug: string; // unique URL identifier e.g. "studio-elena"
  name: string; // Site display title
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  config: BioConfig;
  
  // Reseller Client Management fields
  clientName?: string;
  clientPhone?: string;
  niche?: NicheCategory;
  planStatus?: 'active' | 'pending' | 'expired';
  monthlyValue?: string;
  dueDate?: string; // e.g. "Dia 10" or "2026-08-10"
  notes?: string;
}

export type SidebarTab = 'dashboard' | 'financial' | 'editor' | 'mediabank' | 'security';


