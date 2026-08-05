import React, { useState } from 'react';
import { SidebarTab, BioSite } from '../types';
import { 
  Globe, 
  DollarSign,
  Sliders, 
  HardDrive, 
  Lock, 
  Plus, 
  Sparkles, 
  ChevronRight, 
  LogOut, 
  ExternalLink,
  ChevronDown,
  X,
  Copy,
  Check,
  User,
  Radio,
  Edit3
} from 'lucide-react';

interface SidebarProps {
  activeTab: SidebarTab;
  onSelectTab: (tab: SidebarTab) => void;
  bioSites: BioSite[];
  activeSite: BioSite | null;
  onSelectSite: (siteId: string) => void;
  onCreateNewSite: () => void;
  onOpenShareModal: () => void;
  onSwitchToPublicView: () => void;
  onLogout: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  bioSites,
  activeSite,
  onSelectSite,
  onCreateNewSite,
  onOpenShareModal,
  onSwitchToPublicView,
  onLogout,
  isMobileOpen,
  onCloseMobile,
}) => {
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const publishedCount = bioSites.filter(s => s.published).length;

  // Helper to check due soon or pending status
  const pendingOrDueCount = bioSites.filter(s => {
    if (s.planStatus === 'pending' || s.planStatus === 'expired') return true;
    if (!s.dueDate) return false;
    const match = s.dueDate.match(/\d+/);
    if (!match) return false;
    const dueDay = parseInt(match[0], 10);
    const todayDay = new Date().getDate();
    let daysDiff = dueDay - todayDay;
    if (daysDiff < 0) daysDiff += 30;
    return daysDiff <= 5;
  }).length;

  const activeClientsCount = bioSites.filter(s => (s.planStatus || 'active') === 'active').length;

  const navItems: { id: SidebarTab; label: string; icon: React.FC<{ className?: string }>; badge?: string; isAlert?: boolean }[] = [
    {
      id: 'dashboard',
      label: 'Painel Gestor',
      icon: Globe,
      badge: `${publishedCount} NO AR`,
    },
    {
      id: 'financial',
      label: 'Gestão Financeira',
      icon: DollarSign,
      badge: pendingOrDueCount > 0 ? `⚠️ ${pendingOrDueCount} ATENÇÃO` : `${activeClientsCount} ATIVOS`,
      isAlert: pendingOrDueCount > 0,
    },
    {
      id: 'editor',
      label: 'Editor do BioSite',
      icon: Sliders,
    },
    {
      id: 'mediabank',
      label: 'Banco de Mídias',
      icon: HardDrive,
    },
    {
      id: 'security',
      label: 'Segurança & Senha',
      icon: Lock,
    },
  ];

  const handleCopySidebarLink = (site: BioSite, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}${window.location.pathname}?bio=${site.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(site.slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50
        w-80 bg-[#f7f3f0] text-[#5a4d3f] border-r border-[#ede4dc]
        flex flex-col justify-between h-screen overflow-y-auto
        transition-transform duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        shadow-xl md:shadow-none shrink-0
      `}>
        {/* Top Header & Brand */}
        <div>
          <div className="p-4 border-b border-[#ede4dc] flex items-center justify-between bg-white/40 sticky top-0 z-10 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#5a4d3f] text-[#f7f3f0] flex items-center justify-center font-serif-luxury font-bold shadow-md">
                <Sparkles className="w-5 h-5 text-[#bca38a]" />
              </div>
              <div>
                <h1 className="font-serif-luxury font-bold text-base tracking-wide text-[#5a4d3f] leading-none italic">
                  BioSystem Pro
                </h1>
                <p className="text-[9px] uppercase tracking-widest text-[#bca38a] font-bold mt-0.5">
                  Painel de Controle Reseller
                </p>
              </div>
            </div>

            <button
              onClick={onCloseMobile}
              className="md:hidden text-gray-400 hover:text-black p-1.5 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Menu Links */}
          <nav className="p-3 space-y-1 border-b border-[#ede4dc]">
            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 px-3 py-1 block">
              Navegação Principal
            </span>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition cursor-pointer
                    ${isActive 
                      ? 'bg-[#5a4d3f] text-white shadow-md' 
                      : 'text-[#5a4d3f] hover:bg-white hover:text-black'
                    }
                  `}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#bca38a]' : 'text-[#bca38a]'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${
                      item.isAlert 
                        ? 'bg-amber-500 text-white animate-pulse shadow-xs font-black' 
                        : isActive 
                        ? 'bg-white/20 text-white' 
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* DIRECT LIST OF ALL LINKBIOS ON THE LEFT SIDEBAR */}
          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between px-2 pt-1">
              <span className="text-[9px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#bca38a]" />
                Seus LinkBios ({bioSites.length})
              </span>

              <button
                type="button"
                onClick={() => {
                  onCreateNewSite();
                  onSelectTab('dashboard');
                  onCloseMobile();
                }}
                className="text-[9px] font-bold uppercase tracking-wider text-[#5a4d3f] hover:text-black bg-white px-2 py-1 rounded-lg border border-[#ede4dc] flex items-center gap-1 cursor-pointer hover:shadow-xs"
              >
                <Plus className="w-3 h-3 text-[#bca38a]" />
                <span>+ Criar Novo</span>
              </button>
            </div>

            {/* Sites Items List */}
            <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
              {bioSites.length === 0 ? (
                <div className="p-3 text-center bg-white/60 rounded-xl border border-dashed border-[#ede4dc]">
                  <p className="text-[11px] text-gray-400 italic">Nenhum LinkBio cadastrado ainda.</p>
                </div>
              ) : (
                bioSites.map((site) => {
                  const isSelected = activeSite?.id === site.id;
                  return (
                    <div
                      key={site.id}
                      onClick={() => {
                        onSelectSite(site.id);
                        onSelectTab('editor');
                        onCloseMobile();
                      }}
                      className={`
                        p-2.5 rounded-2xl border transition cursor-pointer flex flex-col gap-1.5 group relative
                        ${isSelected
                          ? 'bg-white border-[#5a4d3f] shadow-sm ring-1 ring-[#5a4d3f]/20'
                          : 'bg-white/70 hover:bg-white border-[#ede4dc] hover:border-gray-300'
                        }
                      `}
                    >
                      {/* Top Row: Name & Status */}
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 truncate">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${site.published ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
                          <span className="font-serif-luxury font-bold text-xs text-[#5a4d3f] truncate">
                            {site.name}
                          </span>
                        </div>

                        {isSelected && (
                          <span className="text-[8px] font-bold text-[#bca38a] uppercase bg-[#f7f3f0] px-1.5 py-0.5 rounded border border-[#ede4dc] shrink-0">
                            Ativo
                          </span>
                        )}
                      </div>

                      {/* Client Name if available */}
                      {site.clientName && (
                        <span className="text-[10px] text-gray-500 flex items-center gap-1 truncate">
                          <User className="w-3 h-3 text-[#bca38a] shrink-0" />
                          <span className="truncate">{site.clientName}</span>
                        </span>
                      )}

                      {/* Unique Link & Quick Copy Row */}
                      <div className="flex items-center justify-between bg-[#fcfaf8] border border-gray-200 rounded-xl p-1.5 mt-0.5 text-[10px]">
                        <span className="font-mono text-[9px] text-gray-600 font-semibold truncate">
                          ?bio={site.slug}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => handleCopySidebarLink(site, e)}
                          className="p-1 bg-white hover:bg-gray-100 border border-gray-200 text-[#5a4d3f] rounded-lg transition cursor-pointer shrink-0 ml-1"
                          title="Copiar Link Único do Site"
                        >
                          {copiedSlug === site.slug ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-[#bca38a]" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 border-t border-[#ede4dc] bg-white/60 space-y-2 shrink-0">
          {/* View Live / Share */}
          <button
            onClick={() => {
              onSwitchToPublicView();
              onCloseMobile();
            }}
            className="w-full py-2.5 px-3 bg-white hover:bg-[#fdfaf7] text-[#5a4d3f] border border-[#ede4dc] rounded-xl text-[10px] font-bold uppercase tracking-wider shadow-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#bca38a]" />
            <span>Ver no Ar (Modo Público)</span>
          </button>

          <button
            onClick={onLogout}
            className="w-full py-2 px-3 text-red-600 hover:bg-red-50 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>
    </>
  );
};
