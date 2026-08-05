import React, { useState } from 'react';
import { BioConfig, CatalogItem, CustomLink, ThemePreset, SidebarTab, BioSite } from '../types';
import { PhonePreview } from './PhonePreview';
import { ItemModal } from './ItemModal';
import { MediaBankPicker } from './MediaBankPicker';
import { BioSiteManagerDashboard } from './BioSiteManagerDashboard';
import { FinancialDashboard } from './FinancialDashboard';
import { COVER_PRESETS, AVATAR_PRESETS } from '../data/presets';
import { 
  Palette, 
  Link as LinkIcon, 
  ShoppingBag, 
  Lock, 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  EyeOff, 
  LogOut, 
  Share2, 
  Sparkles, 
  RotateCcw, 
  Download, 
  Upload, 
  Smartphone, 
  Sliders, 
  Check, 
  MessageCircle, 
  Instagram, 
  Globe, 
  Video,
  ExternalLink,
  ShieldAlert,
  HardDrive,
  Film,
  Image as ImageIcon,
  Menu,
  Radio,
  Copy,
  Layers,
  ChevronRight
} from 'lucide-react';

interface AdminPanelProps {
  config: BioConfig;
  onUpdateConfig: (newConfig: BioConfig) => void;
  onLogout: () => void;
  onResetDefault: () => void;
  onOpenShareModal: () => void;
  onSwitchToPublicView: () => void;
  
  // Multi-Site & Sidebar Navigation Props
  sidebarTab: SidebarTab;
  onSelectSidebarTab: (tab: SidebarTab) => void;
  bioSites: BioSite[];
  activeBioSite: BioSite | null;
  onSelectSiteToEdit: (siteId: string) => void;
  onCreateNewSite: (name: string, customConfig?: any, meta?: any) => void;
  onUpdateSiteMeta?: (siteId: string, metaUpdates: Partial<Omit<BioSite, 'id' | 'createdAt' | 'config'>>) => void;
  onDuplicateSite: (siteId: string) => void;
  onTogglePublishSite: (siteId: string) => void;
  onDeleteSite: (siteId: string) => void;
  onDeleteAllSites?: () => void;
  onToggleSidebarMobile: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  onUpdateConfig,
  onLogout,
  onResetDefault,
  onOpenShareModal,
  onSwitchToPublicView,
  sidebarTab,
  onSelectSidebarTab,
  bioSites,
  activeBioSite,
  onSelectSiteToEdit,
  onCreateNewSite,
  onUpdateSiteMeta,
  onDuplicateSite,
  onTogglePublishSite,
  onDeleteSite,
  onDeleteAllSites,
  onToggleSidebarMobile,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'links' | 'catalog' | 'security'>('profile');
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  
  // Media Picker state for Cover or Avatar
  const [activeMediaTarget, setActiveMediaTarget] = useState<'cover' | 'avatar' | null>(null);
  
  // Custom password form state
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState(false);

  // Quick field updater
  const updateField = <K extends keyof BioConfig>(field: K, value: BioConfig[K]) => {
    onUpdateConfig({
      ...config,
      [field]: value,
    });
    triggerToast('Alteração salva!');
  };

  const triggerToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 2000);
  };

  const handleCopyActiveLink = () => {
    if (!activeBioSite) return;
    const url = `${window.location.origin}${window.location.pathname}?bio=${activeBioSite.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    triggerToast('Link público copiado!');
    setTimeout(() => setCopiedLink(false), 2000);
  };


  // Add Custom Link
  const handleAddCustomLink = () => {
    const newLink: CustomLink = {
      id: `link-${Date.now()}`,
      title: 'Novo Link Importante',
      url: 'https://',
      icon: 'Star',
      active: true,
    };
    updateField('customLinks', [...config.customLinks, newLink]);
  };

  // Edit Custom Link
  const handleUpdateCustomLink = (id: string, updatedFields: Partial<CustomLink>) => {
    const updated = config.customLinks.map((l) => (l.id === id ? { ...l, ...updatedFields } : l));
    updateField('customLinks', updated);
  };

  // Remove Custom Link
  const handleRemoveCustomLink = (id: string) => {
    const updated = config.customLinks.filter((l) => l.id !== id);
    updateField('customLinks', updated);
  };

  // Catalog item save
  const handleSaveCatalogItem = (item: CatalogItem) => {
    const exists = config.items.some((i) => i.id === item.id);
    let updated: CatalogItem[];
    if (exists) {
      updated = config.items.map((i) => (i.id === item.id ? item : i));
    } else {
      updated = [...config.items, item];
    }
    updateField('items', updated);
    setEditingItem(null);
    setIsAddingItem(false);
  };

  // Remove Catalog Item
  const handleRemoveCatalogItem = (id: string) => {
    if (window.confirm('Tem certeza que deseja remover este item do catálogo?')) {
      const updated = config.items.filter((i) => i.id !== id);
      updateField('items', updated);
    }
  };

  // Update password
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPass.trim()) {
      setPassError('A senha não pode ser vazia');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('As senhas não coincidem');
      return;
    }
    updateField('adminPass', newPass.trim());
    setPassSuccess(true);
    setPassError('');
    setNewPass('');
    setConfirmPass('');
    setTimeout(() => setPassSuccess(false), 3000);
  };

  // Backup Export
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(config, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `biosystem-backup-${config.studioName.toLowerCase().replace(/\s+/g, '-')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerToast('Backup exportado com sucesso!');
  };

  // Backup Import
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported && imported.studioName && Array.isArray(imported.items)) {
          onUpdateConfig(imported);
          triggerToast('Configurações importadas com sucesso!');
        } else {
          alert('Arquivo de backup inválido.');
        }
      } catch (err) {
        alert('Erro ao ler arquivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#f7f3f0] text-[#5a4d3f] p-3 sm:p-6 lg:p-10 font-sans-luxury relative">
      
      {/* Toast alert */}
      {saveToast && (
        <div className="fixed top-5 right-5 z-[200] bg-[#5a4d3f] text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-bounce border border-[#bca38a]">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{saveToast}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Header Navigation Bar with Mobile Sidebar Toggle */}
        <header className="glass-card p-4 sm:p-5 rounded-[2rem] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border border-[#ede4dc]">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-2.5">
              <button
                onClick={onToggleSidebarMobile}
                className="md:hidden p-2 rounded-xl bg-[#5a4d3f] text-white hover:bg-black transition cursor-pointer"
                title="Abrir menu lateral"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="w-9 h-9 bg-[#5a4d3f] text-[#f7f3f0] rounded-2xl flex items-center justify-center font-bold text-sm shadow-md">
                <Sparkles className="w-5 h-5 text-[#bca38a]" />
              </div>
              <div>
                <h1 className="font-serif-luxury text-xl sm:text-2xl italic font-bold leading-tight">
                  {sidebarTab === 'dashboard' ? 'Meus BioSites Publicados' : sidebarTab === 'mediabank' ? 'Banco de Mídias Local' : config.studioName}
                </h1>
                <p className="text-[9px] tracking-widest uppercase opacity-60">
                  {activeBioSite ? `Site ativo: ${activeBioSite.name} (?bio=${activeBioSite.slug})` : 'Multi-BioSite Manager'}
                </p>
              </div>
            </div>

            {/* Publication Status Badge */}
            {activeBioSite && sidebarTab === 'editor' && (
              <button
                onClick={() => onTogglePublishSite(activeBioSite.id)}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 shadow-xs ${
                  activeBioSite.published
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200'
                    : 'bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-200'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${activeBioSite.published ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                <span>{activeBioSite.published ? '🟢 NO AR' : '🔴 RASCUNHO (CLIQUE P/ PUBLICAR)'}</span>
              </button>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-end w-full sm:w-auto">
            {activeBioSite && (
              <button
                onClick={handleCopyActiveLink}
                className="bg-white border border-[#ede4dc] text-[#5a4d3f] hover:bg-[#fdfaf7] px-3 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                title="Copiar Link do Site Ativo"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#bca38a]" />}
                <span className="hidden sm:inline">{copiedLink ? 'Copiado!' : 'Copiar Link'}</span>
              </button>
            )}

            <button
              onClick={onSwitchToPublicView}
              className="bg-white border border-[#ede4dc] text-[#5a4d3f] hover:bg-[#fdfaf7] px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition shadow-xs cursor-pointer"
              title="Abrir página pública em tela cheia"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#bca38a]" />
              <span className="hidden sm:inline">Página Pública</span>
            </button>

            <button
              onClick={onOpenShareModal}
              className="bg-[#bca38a] text-white hover:bg-[#a38970] px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition shadow-xs cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>QR Code</span>
            </button>
          </div>
        </header>

        {/* SIDEBAR TAB 1: MEUS BIOSITES DASHBOARD */}
        {sidebarTab === 'dashboard' && (
          <BioSiteManagerDashboard
            bioSites={bioSites}
            activeSiteId={activeBioSite?.id || ''}
            onSelectSiteToEdit={(id) => {
              onSelectSiteToEdit(id);
              onSelectSidebarTab('editor');
            }}
            onCreateNewSite={(name, customConfig, meta) => {
              onCreateNewSite(name, customConfig, meta);
              onSelectSidebarTab('editor');
            }}
            onUpdateSiteMeta={onUpdateSiteMeta}
            onDuplicateSite={onDuplicateSite}
            onTogglePublishSite={onTogglePublishSite}
            onDeleteSite={onDeleteSite}
            onDeleteAllSites={onDeleteAllSites}
            onOpenShareModal={(site) => {
              onSelectSiteToEdit(site.id);
              onOpenShareModal();
            }}
          />
        )}

        {/* SIDEBAR TAB 1.5: GESTÃO FINANCEIRA & FATURAMENTO */}
        {sidebarTab === 'financial' && (
          <FinancialDashboard
            bioSites={bioSites}
            onUpdateSiteMeta={onUpdateSiteMeta || (() => {})}
            onSelectSiteToEdit={(id) => {
              onSelectSiteToEdit(id);
              onSelectSidebarTab('editor');
            }}
            onCreateNewSite={() => {
              onCreateNewSite('Novo Cliente', undefined, undefined);
              onSelectSidebarTab('editor');
            }}
          />
        )}

        {/* SIDEBAR TAB 2: STANDALONE BANCO DE MÍDIAS */}
        {sidebarTab === 'mediabank' && (
          <div className="bg-[#f7f3f0] rounded-[2.5rem] p-4 sm:p-6 border border-[#ede4dc] shadow-sm space-y-4">
            <MediaBankPicker
              title="Banco de Mídias Centralizado (Fotos & Vídeos)"
              categoryFilter="all"
              onSelectMedia={(url, type) => {
                if (activeBioSite) {
                  onUpdateConfig({
                    ...config,
                    coverImg: url,
                    coverType: type,
                  });
                  triggerToast('Mídia aplicada como capa do site ativo!');
                }
              }}
              onClose={() => onSelectSidebarTab('dashboard')}
            />
          </div>
        )}

        {/* SIDEBAR TAB 3 & 4: EDITOR DE BIOSITE & SEGURANÇA */}
        {(sidebarTab === 'editor' || sidebarTab === 'security') && (
          <>
            {/* Mobile View Switcher (Only visible on small screens) */}
            <div className="lg:hidden flex bg-white p-1 rounded-2xl border border-[#ede4dc] shadow-sm">
              <button
                onClick={() => setMobileView('editor')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition ${
                  mobileView === 'editor' ? 'bg-[#5a4d3f] text-white shadow' : 'text-gray-500'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Painel de Edição</span>
              </button>
              <button
                onClick={() => setMobileView('preview')}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition ${
                  mobileView === 'preview' ? 'bg-[#5a4d3f] text-white shadow' : 'text-gray-500'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Preview Celular</span>
              </button>
            </div>

            {/* Main Grid: Editor vs Live Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Editor Tabs */}
              <div className={`lg:col-span-7 space-y-6 ${mobileView === 'preview' ? 'hidden lg:block' : 'block'}`}>
                
                {/* Tab Navigation Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white/60 p-2 rounded-[2rem] border border-[#ede4dc] shadow-sm">
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`py-3 px-3 rounded-2xl text-[10px] sm:text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      activeTab === 'profile'
                        ? 'bg-[#5a4d3f] text-white shadow-md'
                        : 'text-[#5a4d3f]/70 hover:bg-white hover:text-[#5a4d3f]'
                    }`}
                  >
                    <Palette className="w-4 h-4" />
                    <span>Aparência</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('links')}
                    className={`py-3 px-3 rounded-2xl text-[10px] sm:text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      activeTab === 'links'
                        ? 'bg-[#5a4d3f] text-white shadow-md'
                        : 'text-[#5a4d3f]/70 hover:bg-white hover:text-[#5a4d3f]'
                    }`}
                  >
                    <LinkIcon className="w-4 h-4" />
                    <span>Links</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('catalog')}
                    className={`py-3 px-3 rounded-2xl text-[10px] sm:text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      activeTab === 'catalog'
                        ? 'bg-[#5a4d3f] text-white shadow-md'
                        : 'text-[#5a4d3f]/70 hover:bg-white hover:text-[#5a4d3f]'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Catálogo</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('security')}
                    className={`py-3 px-3 rounded-2xl text-[10px] sm:text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      activeTab === 'security'
                        ? 'bg-[#5a4d3f] text-white shadow-md'
                        : 'text-[#5a4d3f]/70 hover:bg-white hover:text-[#5a4d3f]'
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                    <span>Segurança</span>
                  </button>
                </div>

                {/* TAB 1: APARÊNCIA & PERFIL */}
            {activeTab === 'profile' && (
              <div className="glass-card p-6 sm:p-8 rounded-[2.5rem] space-y-6 border border-[#ede4dc]">
                <div>
                  <h2 className="font-serif-luxury text-2xl italic font-bold text-[#5a4d3f]">
                    Perfil & Visual do Studio
                  </h2>
                  <p className="text-[10px] uppercase tracking-widest opacity-60">
                    Personalize nome, imagens de capa, avatar e temas
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Studio Name */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 block">
                      Nome do Studio ou Profissional
                    </label>
                    <input
                      type="text"
                      value={config.studioName}
                      onChange={(e) => updateField('studioName', e.target.value)}
                      placeholder="Ex: Studio Elena Luxo"
                      className="input-premium"
                    />
                  </div>

                  {/* Tagline */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 block">
                      Subtítulo / Especialidade
                    </label>
                    <input
                      type="text"
                      value={config.tagline}
                      onChange={(e) => updateField('tagline', e.target.value)}
                      placeholder="Ex: Especialista em Estética Avançada"
                      className="input-premium"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 block">
                      Localização (Bairro • Cidade)
                    </label>
                    <input
                      type="text"
                      value={config.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      placeholder="Ex: Jardins • São Paulo, SP"
                      className="input-premium"
                    />
                  </div>

                  {/* Theme Presets */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-2 block">
                      Esquema de Cores do Tema
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { id: 'classic-nude', name: 'Nude & Gold', bg: 'bg-[#f7f3f0]', border: 'border-[#bca38a]' },
                        { id: 'dark-gold', name: 'Dark Luxury Velvet', bg: 'bg-[#1e1b18] text-white', border: 'border-[#d4af37]' },
                        { id: 'rose-gold', name: 'Rose Gold', bg: 'bg-[#fcf7f7]', border: 'border-[#c98a8a]' },
                        { id: 'minimal-white', name: 'Minimalist White', bg: 'bg-[#f9f9fb]', border: 'border-gray-400' },
                        { id: 'emerald', name: 'Emerald Spa', bg: 'bg-[#f2f7f5]', border: 'border-[#2e6f5c]' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => updateField('themeColor', t.id as ThemePreset)}
                          className={`p-3 rounded-2xl border-2 text-left transition text-xs font-bold flex items-center justify-between cursor-pointer ${t.bg} ${
                            config.themeColor === t.id ? `${t.border} ring-2 ring-[#bca38a]` : 'border-[#ede4dc]'
                          }`}
                        >
                          <span className="truncate">{t.name}</span>
                          {config.themeColor === t.id && <Check className="w-4 h-4 text-[#bca38a] shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Cover Media Selector */}
                  <div className="pt-4 border-t border-[#ede4dc] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 block">
                        Capa do Studio (Foto ou Vídeo)
                      </label>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        config.coverType === 'video' || config.coverImg.includes('.mp4') || config.coverImg.startsWith('data:video/')
                          ? 'bg-purple-100 text-purple-700 border border-purple-200'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}>
                        {config.coverType === 'video' || config.coverImg.includes('.mp4') || config.coverImg.startsWith('data:video/') ? '🎥 Vídeo Ativo' : '📸 Foto Ativa'}
                      </span>
                    </div>

                    {/* BIG BUTTON TO OPEN MEDIA BANK / UPLOAD FOR COVER */}
                    <button
                      type="button"
                      onClick={() => setActiveMediaTarget('cover')}
                      className="w-full py-3.5 px-4 bg-[#5a4d3f] text-white rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-black transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-[#bca38a]" />
                      <span>📂 BANCO DE MÍDIAS: SELECIONAR OU ENVIAR CAPA (FOTO/VÍDEO)</span>
                    </button>

                    <input
                      type="text"
                      value={config.coverImg}
                      onChange={(e) => updateField('coverImg', e.target.value)}
                      placeholder="Ou cole a URL direta da imagem ou vídeo MP4"
                      className="input-premium text-xs font-mono"
                    />
                    
                    {/* Cover Preset Quick Select */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Capas pré-definidas de exemplo:</span>
                      <div className="grid grid-cols-4 gap-2">
                        {COVER_PRESETS.map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              onUpdateConfig({
                                ...config,
                                coverImg: p.url,
                                coverType: p.url.includes('.mp4') ? 'video' : 'image',
                              });
                              triggerToast('Capa alterada!');
                            }}
                            className="relative h-12 rounded-xl overflow-hidden border border-[#ede4dc] hover:opacity-80 transition"
                          >
                            <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Avatar Media Selector */}
                  <div className="pt-4 border-t border-[#ede4dc] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 block">
                        Foto de Perfil / Logo (Foto ou Vídeo)
                      </label>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        config.avatarType === 'video' || config.avatarImg.includes('.mp4') || config.avatarImg.startsWith('data:video/')
                          ? 'bg-purple-100 text-purple-700 border border-purple-200'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}>
                        {config.avatarType === 'video' || config.avatarImg.includes('.mp4') || config.avatarImg.startsWith('data:video/') ? '🎥 Vídeo Ativo' : '📸 Foto Ativa'}
                      </span>
                    </div>

                    {/* BIG BUTTON TO OPEN MEDIA BANK / UPLOAD FOR AVATAR */}
                    <button
                      type="button"
                      onClick={() => setActiveMediaTarget('avatar')}
                      className="w-full py-3.5 px-4 bg-[#5a4d3f] text-white rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-black transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-[#bca38a]" />
                      <span>📂 BANCO DE MÍDIAS: SELECIONAR OU ENVIAR LOGO (FOTO/VÍDEO)</span>
                    </button>

                    <input
                      type="text"
                      value={config.avatarImg}
                      onChange={(e) => updateField('avatarImg', e.target.value)}
                      placeholder="Ou cole a URL direta do logo ou vídeo MP4"
                      className="input-premium text-xs font-mono"
                    />
                    
                    {/* Avatar Preset Quick Select */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Logos / Avatares de exemplo:</span>
                      <div className="grid grid-cols-4 gap-2">
                        {AVATAR_PRESETS.map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              onUpdateConfig({
                                ...config,
                                avatarImg: p.url,
                                avatarType: p.url.includes('.mp4') ? 'video' : 'image',
                              });
                              triggerToast('Logo/Avatar alterado!');
                            }}
                            className="relative w-12 h-12 rounded-full overflow-hidden border border-[#ede4dc] hover:opacity-80 transition mx-auto"
                          >
                            <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* TAB 2: LINKS PRINCIPAIS */}
            {activeTab === 'links' && (
              <div className="glass-card p-6 sm:p-8 rounded-[2.5rem] space-y-6 border border-[#ede4dc]">
                <div>
                  <h2 className="font-serif-luxury text-2xl italic font-bold text-[#5a4d3f]">
                    Links & Redes Sociais
                  </h2>
                  <p className="text-[10px] uppercase tracking-widest opacity-60">
                    Gerencie WhatsApp, redes e botões personalizados
                  </p>
                </div>

                <div className="space-y-4">
                  {/* WhatsApp */}
                  <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/60 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider">
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp de Agendamento</span>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-emerald-900/70 mb-1 block">
                        Número com DDD (Apenas números)
                      </label>
                      <input
                        type="text"
                        value={config.whats}
                        onChange={(e) => updateField('whats', e.target.value)}
                        placeholder="5511999999999"
                        className="input-premium"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider text-emerald-900/70 mb-1 block">
                        Mensagem Automática Inicial
                      </label>
                      <input
                        type="text"
                        value={config.whatsMsg}
                        onChange={(e) => updateField('whatsMsg', e.target.value)}
                        placeholder="Olá! Gostaria de agendar um horário."
                        className="input-premium text-xs"
                      />
                    </div>
                  </div>

                  {/* Instagram */}
                  <div className="p-4 bg-pink-50/50 rounded-2xl border border-pink-200/60 space-y-2">
                    <div className="flex items-center gap-2 text-pink-800 font-bold text-xs uppercase tracking-wider">
                      <Instagram className="w-4 h-4 text-pink-600" />
                      <span>Instagram</span>
                    </div>
                    <input
                      type="text"
                      value={config.insta}
                      onChange={(e) => updateField('insta', e.target.value)}
                      placeholder="@usuario_instagram"
                      className="input-premium"
                    />
                  </div>

                  {/* Website */}
                  <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-200/60 space-y-2">
                    <div className="flex items-center gap-2 text-blue-800 font-bold text-xs uppercase tracking-wider">
                      <Globe className="w-4 h-4 text-blue-600" />
                      <span>Website Externo / Agendador</span>
                    </div>
                    <input
                      type="text"
                      value={config.site}
                      onChange={(e) => updateField('site', e.target.value)}
                      placeholder="https://seu-site.com.br"
                      className="input-premium"
                    />
                  </div>

                  {/* TikTok */}
                  <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-200/60 space-y-2">
                    <div className="flex items-center gap-2 text-purple-800 font-bold text-xs uppercase tracking-wider">
                      <Video className="w-4 h-4 text-purple-600" />
                      <span>TikTok</span>
                    </div>
                    <input
                      type="text"
                      value={config.tiktok}
                      onChange={(e) => updateField('tiktok', e.target.value)}
                      placeholder="@usuario_tiktok"
                      className="input-premium"
                    />
                  </div>

                  {/* Custom Links Section */}
                  <div className="pt-4 border-t border-[#ede4dc] space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase tracking-[2px] text-[#5a4d3f]">
                        Links Personalizados
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddCustomLink}
                        className="text-[10px] font-bold text-[#bca38a] hover:text-[#5a4d3f] flex items-center gap-1 bg-[#f7f3f0] px-3 py-1.5 rounded-xl border border-[#ede4dc] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>NOVO LINK</span>
                      </button>
                    </div>

                    {config.customLinks.length === 0 ? (
                      <p className="text-xs opacity-50 italic text-center py-4">
                        Nenhum link adicional cadastrado.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {config.customLinks.map((link) => (
                          <div key={link.id} className="p-3 bg-white rounded-2xl border border-[#ede4dc] space-y-2 shadow-sm">
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={link.active}
                                onChange={(e) => handleUpdateCustomLink(link.id, { active: e.target.checked })}
                                className="w-4 h-4 accent-[#5a4d3f] cursor-pointer"
                                title="Ativar/Desativar link"
                              />
                              <input
                                type="text"
                                value={link.title}
                                onChange={(e) => handleUpdateCustomLink(link.id, { title: e.target.value })}
                                placeholder="Título do Botão"
                                className="input-premium text-xs font-bold py-1.5"
                              />
                              <select
                                value={link.icon}
                                onChange={(e) => handleUpdateCustomLink(link.id, { icon: e.target.value })}
                                className="input-premium w-28 text-[11px] py-1.5 bg-white font-medium"
                              >
                                <option value="MapPin">Mapa</option>
                                <option value="Star">Estrela</option>
                                <option value="Calendar">Agenda</option>
                                <option value="ShoppingBag">Loja</option>
                                <option value="Globe">Site</option>
                              </select>
                              <button
                                onClick={() => handleRemoveCustomLink(link.id)}
                                className="p-2 text-red-400 hover:text-red-600 transition"
                                title="Excluir Link"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={link.url}
                              onChange={(e) => handleUpdateCustomLink(link.id, { url: e.target.value })}
                              placeholder="https://link-externo.com"
                              className="input-premium text-xs font-mono py-1.5 opacity-80"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* TAB 3: GESTOR DE CATÁLOGO HÍBRIDO */}
            {activeTab === 'catalog' && (
              <div className="glass-card p-6 sm:p-8 rounded-[2.5rem] space-y-6 border border-[#ede4dc]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif-luxury text-2xl italic font-bold text-[#5a4d3f]">
                      Gestor de Catálogo
                    </h2>
                    <p className="text-[10px] uppercase tracking-widest opacity-60">
                      Módulo Híbrido: Fotos (Portfólio) ou Preços (Venda)
                    </p>
                  </div>

                  {/* Catalog Mode Selector */}
                  <div className="bg-[#f7f3f0] p-1 rounded-2xl border border-[#ede4dc] flex items-center">
                    <button
                      onClick={() => updateField('catMode', 'simple')}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                        config.catMode === 'simple' ? 'bg-[#5a4d3f] text-white shadow' : 'text-gray-500'
                      }`}
                    >
                      Fotos
                    </button>
                    <button
                      onClick={() => updateField('catMode', 'price')}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition cursor-pointer ${
                        config.catMode === 'price' ? 'bg-[#5a4d3f] text-white shadow' : 'text-gray-500'
                      }`}
                    >
                      Preços & Venda
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-[#f7f3f0] p-4 rounded-2xl border border-[#ede4dc]">
                    <div className="text-xs">
                      <span className="font-bold block text-[#5a4d3f]">
                        {config.catMode === 'price' ? 'Modo Preços Selecionado' : 'Modo Fotos Selecionado'}
                      </span>
                      <span className="text-[10px] opacity-70">
                        {config.catMode === 'price'
                          ? 'Os clientes veem valores em R$ e possuem botão direto de agendamento no WhatsApp.'
                          : 'Ideal para galerias de trabalhos, antes e depois, sem exibição de valores.'}
                      </span>
                    </div>
                  </div>

                  {/* Add Item Button */}
                  <button
                    onClick={() => {
                      setEditingItem(null);
                      setIsAddingItem(true);
                    }}
                    className="w-full py-4 bg-[#fbf8f6] border-2 border-dashed border-[#ede4dc] rounded-2xl text-xs font-bold text-[#bca38a] hover:bg-white hover:border-[#bca38a] transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ NOVO ITEM NO CATÁLOGO</span>
                  </button>

                  {/* Items List */}
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1 no-scrollbar">
                    {config.items.length === 0 ? (
                      <p className="text-xs text-center opacity-50 py-8">
                        Nenhum item cadastrado no catálogo.
                      </p>
                    ) : (
                      config.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-[#ede4dc] shadow-sm hover:border-[#bca38a] transition"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.img}
                              alt={item.title}
                              className="w-12 h-12 object-cover rounded-xl shrink-0 bg-gray-100"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=400';
                              }}
                            />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-[#5a4d3f] truncate uppercase">
                                {item.title}
                              </h4>
                              <div className="flex items-center gap-2 mt-0.5">
                                {config.catMode === 'price' && (
                                  <span className="text-[11px] text-[#bca38a] font-bold">
                                    R$ {item.price}
                                  </span>
                                )}
                                {item.category && (
                                  <span className="text-[9px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full uppercase font-semibold">
                                    {item.category}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0 ml-2">
                            <button
                              onClick={() => {
                                const updated = config.items.map((i) =>
                                  i.id === item.id ? { ...i, active: !i.active } : i
                                );
                                updateField('items', updated);
                              }}
                              className={`p-2 rounded-xl transition ${
                                item.active ? 'text-emerald-600 hover:bg-emerald-50' : 'text-gray-300 hover:bg-gray-100'
                              }`}
                              title={item.active ? 'Visível no catálogo público' : 'Oculto no catálogo público'}
                            >
                              {item.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>

                            <button
                              onClick={() => {
                                setEditingItem(item);
                                setIsAddingItem(true);
                              }}
                              className="p-2 text-[#5a4d3f] hover:bg-[#f7f3f0] rounded-xl transition"
                              title="Editar Item"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleRemoveCatalogItem(item.id)}
                              className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                              title="Excluir Item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: SEGURANÇA & DADOS */}
            {activeTab === 'security' && (
              <div className="glass-card p-6 sm:p-8 rounded-[2.5rem] space-y-6 border border-[#ede4dc]">
                <div>
                  <h2 className="font-serif-luxury text-2xl italic font-bold text-[#5a4d3f]">
                    Segurança & Gestão de Dados
                  </h2>
                  <p className="text-[10px] uppercase tracking-widest opacity-60">
                    Altere sua senha, faça backup e restaure definições
                  </p>
                </div>

                {/* Password Change Form */}
                <form onSubmit={handleChangePassword} className="p-4 bg-white rounded-2xl border border-[#ede4dc] space-y-3 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#5a4d3f] flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#bca38a]" />
                    <span>Trocar Senha de Acesso Admin</span>
                  </h3>

                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                      Nova Senha
                    </label>
                    <input
                      type="password"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="Nova Senha"
                      className="input-premium"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">
                      Confirmar Nova Senha
                    </label>
                    <input
                      type="password"
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="Repita a Nova Senha"
                      className="input-premium"
                    />
                  </div>

                  {passError && (
                    <p className="text-xs text-red-500 font-medium">
                      {passError}
                    </p>
                  )}

                  {passSuccess && (
                    <p className="text-xs text-emerald-600 font-bold">
                      ✓ Senha alterada com sucesso!
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-[#5a4d3f] text-white py-3 rounded-xl font-bold text-xs tracking-wider uppercase hover:bg-black transition cursor-pointer"
                  >
                    SALVAR NOVA SENHA
                  </button>
                </form>

                {/* Backup JSON */}
                <div className="p-4 bg-white rounded-2xl border border-[#ede4dc] space-y-3 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#5a4d3f] flex items-center gap-2">
                    <Download className="w-4 h-4 text-[#bca38a]" />
                    <span>Backup de Configurações (JSON)</span>
                  </h3>
                  <p className="text-[10px] text-gray-500 leading-relaxed">
                    Exporte todas as suas configurações, links e itens do catálogo para guardar no computador ou importar em outra instância.
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleExportJSON}
                      className="py-3 px-3 bg-[#f7f3f0] hover:bg-[#ede4dc] text-[#5a4d3f] border border-[#ede4dc] rounded-xl font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Exportar</span>
                    </button>

                    <label className="py-3 px-3 bg-[#f7f3f0] hover:bg-[#ede4dc] text-[#5a4d3f] border border-[#ede4dc] rounded-xl font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Importar</span>
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImportJSON}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Reset to Default */}
                <div className="p-4 bg-red-50/50 rounded-2xl border border-red-200 space-y-2">
                  <div className="flex items-center gap-2 text-red-800 font-bold text-xs uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 text-red-600" />
                    <span>Restaurar Dados de Fábrica</span>
                  </div>
                  <p className="text-[10px] text-red-700/80">
                    Isso resetará todos os seus links e catálogo para o estado inicial de exemplo.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Tem certeza que deseja resetar todas as configurações para o padrão inicial?')) {
                        onResetDefault();
                        triggerToast('Dados resetados com sucesso.');
                      }
                    }}
                    className="w-full bg-red-600 text-white py-2.5 rounded-xl font-bold text-[10px] tracking-wider uppercase hover:bg-red-700 transition cursor-pointer"
                  >
                    RESTAURAR PADRÃO INICIAL
                  </button>
                </div>

              </div>
            )}

          </div>

          {/* Right Column: Live Smartphone Preview */}
          <div className={`lg:col-span-5 ${mobileView === 'editor' ? 'hidden lg:block' : 'block'} lg:sticky lg:top-8`}>
            <div className="text-center mb-3 hidden lg:block">
              <span className="text-[10px] font-bold uppercase tracking-[3px] text-[#5a4d3f]/60 bg-white/80 px-3 py-1 rounded-full border border-[#ede4dc]">
                ⚡ Live Smartphone Preview
              </span>
            </div>

            <PhonePreview config={config} onOpenShareModal={onOpenShareModal} />
          </div>

        </div>
      </>
    )}
  </div>

      {/* Catalog Item Add/Edit Modal */}
      {isAddingItem && (
        <ItemModal
          item={editingItem}
          onSave={handleSaveCatalogItem}
          onClose={() => {
            setIsAddingItem(false);
            setEditingItem(null);
          }}
        />
      )}

      {/* Media Bank Picker Modal for Cover or Avatar */}
      {activeMediaTarget && (
        <MediaBankPicker
          title={activeMediaTarget === 'cover' ? 'Banco de Mídias - Selecionar Capa' : 'Banco de Mídias - Selecionar Logo / Avatar'}
          categoryFilter={activeMediaTarget}
          onSelectMedia={(selectedUrl, selectedType) => {
            if (activeMediaTarget === 'cover') {
              onUpdateConfig({
                ...config,
                coverImg: selectedUrl,
                coverType: selectedType,
              });
              triggerToast('Capa atualizada com sucesso!');
            } else if (activeMediaTarget === 'avatar') {
              onUpdateConfig({
                ...config,
                avatarImg: selectedUrl,
                avatarType: selectedType,
              });
              triggerToast('Logo / Avatar atualizado com sucesso!');
            }
            setActiveMediaTarget(null);
          }}
          onClose={() => setActiveMediaTarget(null)}
        />
      )}
    </div>
  );
};
