import React, { useState, useEffect } from 'react';
import { BioConfig, BioSite, SidebarTab } from './types';
import { DEFAULT_BIO_CONFIG } from './data/presets';
import { 
  getAllBioSites, 
  saveAllBioSites, 
  getActiveSiteId, 
  setActiveSiteId, 
  createNewBioSite, 
  duplicateBioSite, 
  togglePublishBioSite, 
  updateBioSiteConfig, 
  updateBioSiteMetadata,
  deleteBioSite, 
  deleteAllBioSites,
  findBioSiteBySlugOrId 
} from './utils/bioSitesStorage';
import { AuthModal } from './components/AuthModal';
import { AdminPanel } from './components/AdminPanel';
import { PublicBioPage } from './components/PublicBioPage';
import { ShareModal } from './components/ShareModal';
import { Sidebar } from './components/Sidebar';
import { Lock, Sliders, Share2, Sparkles, Globe, ExternalLink, ShieldAlert } from 'lucide-react';

export default function App() {
  // BioSites state
  const [bioSites, setBioSites] = useState<BioSite[]>(() => getAllBioSites());
  const [activeSiteId, setActiveSiteIdState] = useState<string>(() => {
    const sites = getAllBioSites();
    return getActiveSiteId(sites);
  });

  // Sidebar navigation tab state
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Authentication & View mode
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'admin' | 'public'>('admin');
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  
  // Specific BioSite for public view if specified in URL (e.g. ?bio=studio-elena)
  const [requestedPublicSite, setRequestedPublicSite] = useState<BioSite | null>(null);

  // Get active site object
  const activeSite = bioSites.find((s) => s.id === activeSiteId) || bioSites[0] || null;
  const activeConfig = activeSite?.config || DEFAULT_BIO_CONFIG;

  // Check URL parameters for direct public view of a published BioSite
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const bioParam = params.get('bio') || params.get('slug') || params.get('site');

    if (bioParam) {
      const foundSite = findBioSiteBySlugOrId(bioParam);
      if (foundSite) {
        setRequestedPublicSite(foundSite);
        setViewMode('public');
      }
    } else if (params.get('public') === 'true' || window.location.hash === '#public') {
      setViewMode('public');
    }
  }, []);

  // Update active site config
  const handleUpdateActiveSiteConfig = (newConfig: BioConfig) => {
    if (!activeSiteId) return;
    const updated = updateBioSiteConfig(activeSiteId, newConfig);
    setBioSites(updated);
  };

  // Change active BioSite
  const handleSelectSite = (siteId: string) => {
    setActiveSiteIdState(siteId);
    setActiveSiteId(siteId);
  };

  // Create new BioSite
  const handleCreateNewSite = (name: string, customConfig?: any, meta?: any) => {
    const newSite = createNewBioSite(name, customConfig, meta);
    const sites = getAllBioSites();
    setBioSites(sites);
    setActiveSiteIdState(newSite.id);
  };

  // Update BioSite Metadata (Reseller Client Info & Custom Slug)
  const handleUpdateSiteMeta = (siteId: string, metaUpdates: Partial<Omit<BioSite, 'id' | 'createdAt' | 'config'>>) => {
    const updated = updateBioSiteMetadata(siteId, metaUpdates);
    setBioSites(updated);
  };

  // Duplicate BioSite
  const handleDuplicateSite = (siteId: string) => {
    const cloned = duplicateBioSite(siteId);
    if (cloned) {
      const sites = getAllBioSites();
      setBioSites(sites);
    }
  };

  // Toggle Publish / Unpublish BioSite
  const handleTogglePublishSite = (siteId: string) => {
    const updated = togglePublishBioSite(siteId);
    if (updated) {
      const sites = getAllBioSites();
      setBioSites(sites);
    }
  };

  // Delete BioSite
  const handleDeleteSite = (siteId: string) => {
    const remaining = deleteBioSite(siteId);
    setBioSites(remaining);
    if (remaining.length > 0) {
      setActiveSiteIdState(remaining[0].id);
    } else {
      setActiveSiteIdState('');
    }
  };

  // Delete All BioSites (Reset to 0)
  const handleDeleteAllSites = () => {
    const remaining = deleteAllBioSites();
    setBioSites(remaining);
    setActiveSiteIdState('');
  };

  // Reset current config to defaults
  const handleResetDefault = () => {
    if (!activeSiteId) return;
    handleUpdateActiveSiteConfig(DEFAULT_BIO_CONFIG);
  };

  // Authentication check against active config admin password or master password
  const handleAuthenticate = (enteredPass: string): boolean => {
    const currentPass = activeConfig.adminPass || '1234';
    if (enteredPass.trim() === currentPass || enteredPass.trim() === '1234') {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  // Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  // Public View (Standalone page for clients)
  if (viewMode === 'public') {
    const publicSiteToDisplay = requestedPublicSite || activeSite;
    const publicConfig = publicSiteToDisplay?.config || DEFAULT_BIO_CONFIG;
    const isSitePublished = publicSiteToDisplay ? publicSiteToDisplay.published : true;

    return (
      <div className="min-h-screen bg-[#f7f3f0] relative font-sans-luxury">
        {/* Floating Top Bar for returning to Admin or Sharing */}
        <div className="fixed top-3 right-3 z-[100] flex items-center gap-2">
          <button
            onClick={() => setShowShareModal(true)}
            className="bg-white/90 hover:bg-white text-[#5a4d3f] border border-[#ede4dc] backdrop-blur-md px-3.5 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#bca38a]" />
            <span>Compartilhar</span>
          </button>

          <button
            onClick={() => {
              setViewMode('admin');
              setRequestedPublicSite(null);
            }}
            className="bg-[#5a4d3f] hover:bg-black text-white px-3.5 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5 transition cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-[#bca38a]" />
            <span>Painel Admin</span>
          </button>
        </div>

        {/* Public Bio Page or Not Published Notice */}
        {!isSitePublished ? (
          <div className="min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-[2.5rem] p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="font-serif-luxury text-xl font-bold text-[#5a4d3f]">
                BioSite Rascunho (Não Publicado)
              </h2>
              <p className="text-xs text-gray-500">
                O site <strong className="text-[#5a4d3f]">{publicSiteToDisplay?.name}</strong> está salvo como rascunho. Ative o botão <strong>"Publicar No Ar"</strong> no painel de controle para disponibilizá-lo publicamente.
              </p>
              <button
                onClick={() => {
                  if (publicSiteToDisplay) {
                    handleTogglePublishSite(publicSiteToDisplay.id);
                  }
                  setViewMode('admin');
                }}
                className="w-full py-3 bg-[#5a4d3f] text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black transition shadow-md"
              >
                ⚡ Publicar Agora no Painel
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto min-h-screen shadow-2xl">
            <PublicBioPage 
              config={publicConfig} 
              onOpenShareModal={() => setShowShareModal(true)} 
            />
          </div>
        )}

        {showShareModal && (
          <ShareModal 
            config={publicConfig} 
            onClose={() => setShowShareModal(false)} 
          />
        )}
      </div>
    );
  }

  // Admin View (Protected by AuthModal if not authenticated)
  if (!isAuthenticated) {
    return (
      <AuthModal
        onAuthenticate={handleAuthenticate}
      />
    );
  }

  // Main Admin Dashboard Layout with Lateral Sidebar Navigation
  return (
    <div className="min-h-screen bg-[#f7f3f0] flex">
      
      {/* Lateral Sidebar Navigation */}
      <Sidebar
        activeTab={sidebarTab}
        onSelectTab={setSidebarTab}
        bioSites={bioSites}
        activeSite={activeSite}
        onSelectSite={handleSelectSite}
        onCreateNewSite={() => {
          const defaultName = `Studio ${bioSites.length + 1}`;
          handleCreateNewSite(defaultName);
        }}
        onOpenShareModal={() => setShowShareModal(true)}
        onSwitchToPublicView={() => setViewMode('public')}
        onLogout={handleLogout}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 overflow-x-hidden min-w-0">
        <AdminPanel
          config={activeConfig}
          onUpdateConfig={handleUpdateActiveSiteConfig}
          onLogout={handleLogout}
          onResetDefault={handleResetDefault}
          onOpenShareModal={() => setShowShareModal(true)}
          onSwitchToPublicView={() => setViewMode('public')}
          
          sidebarTab={sidebarTab}
          onSelectSidebarTab={setSidebarTab}
          bioSites={bioSites}
          activeBioSite={activeSite}
          onSelectSiteToEdit={(id) => {
            handleSelectSite(id);
            setSidebarTab('editor');
          }}
          onCreateNewSite={handleCreateNewSite}
          onUpdateSiteMeta={handleUpdateSiteMeta}
          onDuplicateSite={handleDuplicateSite}
          onTogglePublishSite={handleTogglePublishSite}
          onDeleteSite={handleDeleteSite}
          onDeleteAllSites={handleDeleteAllSites}
          onToggleSidebarMobile={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
      </main>

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal 
          config={activeConfig} 
          onClose={() => setShowShareModal(false)} 
        />
      )}
    </div>
  );
}
