import React, { useState } from 'react';
import { BioSite, NicheCategory } from '../types';
import { NICHE_PRESETS } from '../data/presets';
import { 
  Globe, 
  Plus, 
  Edit3, 
  Share2, 
  Copy, 
  Trash2, 
  Copy as DuplicateIcon, 
  Check, 
  ExternalLink, 
  Search, 
  Sparkles, 
  Layers, 
  Radio, 
  QrCode,
  User,
  Phone,
  DollarSign,
  Send,
  Sliders,
  AlertCircle
} from 'lucide-react';

interface BioSiteManagerDashboardProps {
  bioSites: BioSite[];
  activeSiteId: string;
  onSelectSiteToEdit: (siteId: string) => void;
  onCreateNewSite: (
    name: string, 
    customConfig?: any, 
    meta?: {
      clientName?: string;
      clientPhone?: string;
      niche?: NicheCategory;
      planStatus?: 'active' | 'pending' | 'expired';
      monthlyValue?: string;
      notes?: string;
      customSlug?: string;
    }
  ) => void;
  onUpdateSiteMeta?: (
    siteId: string, 
    metaUpdates: Partial<Omit<BioSite, 'id' | 'createdAt' | 'config'>>
  ) => void;
  onDuplicateSite: (siteId: string) => void;
  onTogglePublishSite: (siteId: string) => void;
  onDeleteSite: (siteId: string) => void;
  onDeleteAllSites?: () => void;
  onOpenShareModal: (site: BioSite) => void;
}

export const BioSiteManagerDashboard: React.FC<BioSiteManagerDashboardProps> = ({
  bioSites,
  activeSiteId,
  onSelectSiteToEdit,
  onCreateNewSite,
  onUpdateSiteMeta,
  onDuplicateSite,
  onTogglePublishSite,
  onDeleteSite,
  onDeleteAllSites,
  onOpenShareModal,
}) => {
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deliveryModalSite, setDeliveryModalSite] = useState<BioSite | null>(null);
  const [editMetaSite, setEditMetaSite] = useState<BioSite | null>(null);
  const [siteToDelete, setSiteToDelete] = useState<BioSite | null>(null);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);

  // New site creation form state
  const [selectedNiche, setSelectedNiche] = useState<string>('estetica');
  const [newSiteName, setNewSiteName] = useState('');
  const [newCustomSlug, setNewCustomSlug] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newMonthlyValue, setNewMonthlyValue] = useState('R$ 49,90/mês');

  // Edit Meta Form State
  const [editSlug, setEditSlug] = useState('');
  const [editName, setEditName] = useState('');
  const [editClientName, setEditClientName] = useState('');
  const [editClientPhone, setEditClientPhone] = useState('');
  const [editMonthlyValue, setEditMonthlyValue] = useState('');
  const [editPlanStatus, setEditPlanStatus] = useState<'active' | 'pending' | 'expired'>('active');
  const [editNiche, setEditNiche] = useState<NicheCategory>('estetica');
  const [editNotes, setEditNotes] = useState('');

  // Toast / Copied feedback
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [deliveryCopied, setDeliveryCopied] = useState(false);

  // Filtered sites list
  const filteredSites = bioSites.filter(site => {
    if (filter === 'published' && !site.published) return false;
    if (filter === 'draft' && site.published) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        site.name.toLowerCase().includes(q) ||
        site.slug.toLowerCase().includes(q) ||
        (site.clientName && site.clientName.toLowerCase().includes(q)) ||
        site.config.studioName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCopyLink = (site: BioSite, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const url = `${window.location.origin}${window.location.pathname}?bio=${site.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(site.slug);
    setTimeout(() => setCopiedSlug(null), 2500);
  };

  const handleOpenPublicLink = (site: BioSite, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const url = `${window.location.origin}${window.location.pathname}?bio=${site.slug}`;
    window.open(url, '_blank');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = newSiteName.trim() || 'Novo LinkBio';
    const preset = NICHE_PRESETS[selectedNiche] || NICHE_PRESETS.estetica;
    
    // Create site with niche default config & reseller meta
    onCreateNewSite(finalName, preset.defaultConfig, {
      clientName: newClientName.trim() || 'Cliente Direct',
      clientPhone: newClientPhone.trim(),
      niche: selectedNiche as NicheCategory,
      planStatus: 'active',
      monthlyValue: newMonthlyValue.trim() || 'R$ 49,90/mês',
      customSlug: newCustomSlug.trim(),
    });

    // Reset form
    setNewSiteName('');
    setNewCustomSlug('');
    setNewClientName('');
    setNewClientPhone('');
    setShowCreateModal(false);
  };

  const handleOpenEditMetaModal = (site: BioSite) => {
    setEditMetaSite(site);
    setEditName(site.name);
    setEditSlug(site.slug);
    setEditClientName(site.clientName || '');
    setEditClientPhone(site.clientPhone || '');
    setEditMonthlyValue(site.monthlyValue || 'R$ 49,90/mês');
    setEditPlanStatus(site.planStatus || 'active');
    setEditNiche(site.niche || 'estetica');
    setEditNotes(site.notes || '');
  };

  const handleSaveMetaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editMetaSite || !onUpdateSiteMeta) return;

    onUpdateSiteMeta(editMetaSite.id, {
      name: editName.trim() || editMetaSite.name,
      slug: editSlug.trim() || editMetaSite.slug,
      clientName: editClientName.trim(),
      clientPhone: editClientPhone.trim(),
      monthlyValue: editMonthlyValue.trim(),
      planStatus: editPlanStatus,
      niche: editNiche,
      notes: editNotes.trim(),
    });

    setEditMetaSite(null);
  };

  const getDeliveryMessage = (site: BioSite) => {
    const link = `${window.location.origin}${window.location.pathname}?bio=${site.slug}`;
    return `🚀 *Seu LinkBio Profissional está NO AR!*

*Studio / Empresa:* ${site.name}
*Cliente Responsável:* ${site.clientName || 'Cliente VIP'}
*Link Exclusivo:* ${link}
*Status do Serviço:* ${site.published ? '🟢 PUBLICADO (Disponível)' : '🔴 RASCUNHO'}

📱 *Instruções de Uso:*
1. Copie o link exclusivo acima.
2. Cole na bio do seu Instagram, Cartão Virtual e WhatsApp Business.
3. Seus clientes já podem agendar e visualizar seu catálogo online!`;
  };

  const handleCopyDeliveryText = (site: BioSite) => {
    const text = getDeliveryMessage(site);
    navigator.clipboard.writeText(text);
    setDeliveryCopied(true);
    setTimeout(() => setDeliveryCopied(false), 2500);
  };

  const handleSendWhatsAppDelivery = (site: BioSite) => {
    const text = encodeURIComponent(getDeliveryMessage(site));
    const cleanPhone = (site.clientPhone || '').replace(/\D/g, '');
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank');
  };

  const publishedCount = bioSites.filter(s => s.published).length;
  const draftCount = bioSites.filter(s => !s.published).length;

  const getNicheLabel = (nicheKey?: string) => {
    switch (nicheKey) {
      case 'estetica': return '💄 Estética & Beleza';
      case 'odonto_saude': return '🦷 Saúde & Medicina';
      case 'cabelo_barbearia': return '✂️ Barbearia & Cabelo';
      case 'gastronomia': return '🍕 Gastronomia & Delivery';
      case 'fitness': return '🏋️ Fitness & Treino';
      case 'direito_consultoria': return '⚖️ Advocacia & Consultoria';
      case 'moda_loja': return '👗 Boutique & Moda';
      default: return '✨ Serviços & Empresa';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans-luxury">
      
      {/* Top Header & Actions Bar */}
      <div className="bg-[#f7f3f0] rounded-[2.5rem] p-6 sm:p-8 border border-[#ede4dc] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-[#5a4d3f] text-[#f7f3f0] flex items-center justify-center font-bold">
              <Globe className="w-4 h-4 text-[#bca38a]" />
            </div>
            <h2 className="font-serif-luxury text-2xl font-bold italic text-[#5a4d3f]">
              Gestor Reseller de BioSites
            </h2>
          </div>
          <p className="text-xs text-gray-500">
            Crie, gerencie e venda links bio exclusivos para empresas e profissionais de diversos nichos
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {bioSites.length > 0 && onDeleteAllSites && (
            <button
              onClick={() => setShowDeleteAllConfirm(true)}
              className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-4 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
              title="Excluir todos os sites cadastrados e zerar o painel"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
              <span>Limpar Painel (0)</span>
            </button>
          )}

          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-[#5a4d3f] hover:bg-black text-white px-6 py-3.5 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition cursor-pointer transform active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#bca38a]" />
            <span>+ CRIAR LINKBIO COM PRESET</span>
          </button>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#ede4dc] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block">Total de LinkBios</span>
            <span className="font-serif-luxury text-2xl font-bold text-[#5a4d3f]">{bioSites.length}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-[#f7f3f0] flex items-center justify-center text-[#5a4d3f]">
            <Layers className="w-5 h-5 text-[#bca38a]" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ede4dc] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 block">🟢 Publicados (No Ar)</span>
            <span className="font-serif-luxury text-2xl font-bold text-emerald-700">{publishedCount}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <Radio className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#ede4dc] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600 block">🔴 Rascunhos</span>
            <span className="font-serif-luxury text-2xl font-bold text-amber-700">{draftCount}</span>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Edit3 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-2xl p-3 border border-[#ede4dc] shadow-xs">
        
        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          {[
            { id: 'all', label: `Todos (${bioSites.length})` },
            { id: 'published', label: `🟢 No Ar (${publishedCount})` },
            { id: 'draft', label: `🔴 Rascunhos (${draftCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#5a4d3f] text-white shadow-xs'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por cliente, nome ou link..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-[#5a4d3f]"
          />
        </div>
      </div>

      {/* BioSites Grid */}
      {filteredSites.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-[#ede4dc] space-y-3">
          <Globe className="w-10 h-10 text-gray-300 mx-auto" />
          <h3 className="font-serif-luxury text-lg font-bold text-[#5a4d3f]">
            Nenhum LinkBio encontrado
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Não encontramos nenhum BioSite com os filtros selecionados. Clique abaixo para criar seu próximo projeto!
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 bg-[#5a4d3f] text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-black transition"
          >
            <Plus className="w-4 h-4 text-[#bca38a]" />
            <span>Criar Novo LinkBio</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSites.map((site) => {
            const isEditingThis = site.id === activeSiteId;
            return (
              <div
                key={site.id}
                className={`
                  bg-white rounded-[2rem] border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group relative
                  ${isEditingThis ? 'border-2 border-[#5a4d3f] ring-2 ring-[#5a4d3f]/20' : 'border-[#ede4dc]'}
                `}
              >
                {/* Site Visual Header Preview */}
                <div className="relative h-40 w-full bg-gray-900 overflow-hidden">
                  {/* Cover Image/Video */}
                  {site.config.coverImg ? (
                    site.config.coverType === 'video' || site.config.coverImg.includes('.mp4') ? (
                      <video
                        src={site.config.coverImg}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <img
                        src={site.config.coverImg}
                        alt="Cover"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-[#5a4d3f] to-[#bca38a]" />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  {/* Top Status & Niche Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap max-w-[70%]">
                    <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider shadow-md backdrop-blur-md text-white flex items-center gap-1 ${
                      site.published ? 'bg-emerald-600/90' : 'bg-red-600/90'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${site.published ? 'bg-emerald-200 animate-pulse' : 'bg-red-200'}`} />
                      {site.published ? 'NO AR' : 'RASCUNHO'}
                    </span>

                    <span className="px-2.5 py-1 rounded-full text-[9px] font-bold tracking-wider shadow-md bg-black/60 backdrop-blur-md text-white border border-white/20">
                      {getNicheLabel(site.niche)}
                    </span>
                  </div>

                  {/* Toggle Publication Button */}
                  <button
                    type="button"
                    onClick={() => onTogglePublishSite(site.id)}
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider shadow-md transition cursor-pointer ${
                      site.published 
                        ? 'bg-black/60 text-gray-200 hover:bg-red-600 hover:text-white' 
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {site.published ? 'Desativar' : '⚡ Publicar'}
                  </button>

                  {/* Avatar Thumbnail */}
                  <div className="absolute -bottom-4 left-4 w-14 h-14 rounded-full p-0.5 bg-white shadow-lg overflow-hidden border-2 border-[#bca38a]">
                    <img
                      src={site.config.avatarImg}
                      alt={site.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-5 pt-6 flex-1 space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif-luxury font-bold text-base text-[#5a4d3f] leading-snug truncate">
                        {site.name}
                      </h4>
                      {isEditingThis && (
                        <span className="text-[9px] font-bold text-[#bca38a] uppercase bg-[#f7f3f0] px-2 py-0.5 rounded-md border border-[#ede4dc] shrink-0">
                          Editando
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 line-clamp-1">
                      {site.config.tagline || 'Studio Elegante & Atendimento'}
                    </p>
                  </div>

                  {/* Reseller Client Metadata Bar */}
                  <div className="bg-[#fcfaf8] border border-[#ede4dc] rounded-xl p-2.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#5a4d3f] flex items-center gap-1 text-[11px]">
                        <User className="w-3.5 h-3.5 text-[#bca38a]" />
                        <span className="truncate">{site.clientName || 'Cliente VIP'}</span>
                      </span>
                      {site.monthlyValue && (
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                          {site.monthlyValue}
                        </span>
                      )}
                    </div>

                    {/* Unique Link Box */}
                    <div className="bg-white border border-gray-200 rounded-lg p-1.5 flex items-center justify-between text-xs gap-2">
                      <span className="font-mono text-[10px] text-gray-700 font-semibold truncate">
                        ?bio={site.slug}
                      </span>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => handleCopyLink(site, e)}
                          className="p-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-[#5a4d3f] rounded-md transition cursor-pointer"
                          title="Copiar Link Único"
                        >
                          {copiedSlug === site.slug ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          onClick={(e) => handleOpenPublicLink(site, e)}
                          className="p-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-[#5a4d3f] rounded-md transition cursor-pointer"
                          title="Testar Link Único"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#bca38a]" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Items count & last updated */}
                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                    <span>{site.config.items?.length || 0} Itens no Catálogo</span>
                    <span>Atualizado: {new Date(site.updatedAt).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>

                {/* Footer Action Controls */}
                <div className="p-4 bg-[#fdfaf7] border-t border-[#ede4dc] space-y-2">
                  
                  <div className="grid grid-cols-2 gap-2">
                    {/* EDIT CONTENT BUTTON */}
                    <button
                      onClick={() => onSelectSiteToEdit(site.id)}
                      className="py-2.5 px-3 bg-[#5a4d3f] hover:bg-black text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#bca38a]" />
                      <span>EDITAR CONTEÚDO</span>
                    </button>

                    {/* DELIVER TO CLIENT (WHATSAPP) */}
                    <button
                      onClick={() => setDeliveryModalSite(site)}
                      className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>ENTREGAR LINK</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {/* EDIT META / CLIENT */}
                    <button
                      onClick={() => handleOpenEditMetaModal(site)}
                      className="py-2 px-1 bg-white hover:bg-gray-100 text-[#5a4d3f] border border-[#ede4dc] rounded-xl text-[9px] font-bold uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer"
                      title="Editar Dados do Cliente & Slug do Link"
                    >
                      <Sliders className="w-3 h-3 text-[#bca38a]" />
                      <span className="hidden sm:inline">Cliente</span>
                    </button>

                    {/* SHARE / QR CODE */}
                    <button
                      onClick={() => onOpenShareModal(site)}
                      className="py-2 px-1 bg-white hover:bg-gray-100 text-[#5a4d3f] border border-[#ede4dc] rounded-xl text-[9px] font-bold uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer"
                      title="Gerar QR Code"
                    >
                      <QrCode className="w-3 h-3 text-[#bca38a]" />
                      <span className="hidden sm:inline">QR</span>
                    </button>

                    {/* DUPLICATE */}
                    <button
                      onClick={() => onDuplicateSite(site.id)}
                      className="py-2 px-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-[9px] font-bold uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer"
                      title="Duplicar Site"
                    >
                      <DuplicateIcon className="w-3 h-3" />
                      <span className="hidden sm:inline">Copiar</span>
                    </button>

                    {/* DELETE */}
                    <button
                      onClick={() => setSiteToDelete(site)}
                      className="py-2 px-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-[9px] font-bold uppercase tracking-wider transition flex items-center justify-center gap-1 cursor-pointer"
                      title="Excluir Site"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span className="hidden sm:inline">Excluir</span>
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: CREATE NEW SITE WITH NICHE PRESETS */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[160] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#f7f3f0] rounded-[2.5rem] p-6 sm:p-8 max-w-lg w-full border border-[#ede4dc] shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#ede4dc]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#5a4d3f] text-white flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4 text-[#bca38a]" />
                </div>
                <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
                  Novo LinkBio Profissional
                </h3>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-black text-xs font-bold uppercase p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              
              {/* Niche Template Selector */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-2">
                  1. Selecione o Nicho do Cliente (Preset com Fotos & Serviços)
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-white rounded-2xl border border-[#ede4dc]">
                  {Object.values(NICHE_PRESETS).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setSelectedNiche(tpl.nicheKey);
                        if (!newSiteName) setNewSiteName(tpl.defaultConfig.studioName);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition text-xs font-bold flex flex-col gap-1 cursor-pointer ${
                        selectedNiche === tpl.nicheKey
                          ? 'border-[#5a4d3f] bg-[#5a4d3f] text-white shadow-xs'
                          : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span className="truncate">{tpl.name}</span>
                      <span className="text-[9px] font-normal opacity-80 line-clamp-1">{tpl.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* BioSite Name */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                  2. Nome do Studio ou Empresa *
                </label>
                <input
                  type="text"
                  required
                  value={newSiteName}
                  onChange={(e) => setNewSiteName(e.target.value)}
                  placeholder="Ex: Clínica Dra. Juliana Santos ou Pizzaria Roma"
                  className="input-premium text-xs"
                />
              </div>

              {/* Custom Slug */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                  3. Link Exclusivo (Slug Personalizado)
                </label>
                <input
                  type="text"
                  value={newCustomSlug}
                  onChange={(e) => setNewCustomSlug(e.target.value)}
                  placeholder="Ex: dra-juliana (ficara ?bio=dra-juliana)"
                  className="input-premium text-xs font-mono"
                />
              </div>

              {/* Client Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#ede4dc]">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    Nome do Cliente
                  </label>
                  <input
                    type="text"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                    placeholder="Dra. Juliana Santos"
                    className="input-premium text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    WhatsApp do Cliente
                  </label>
                  <input
                    type="text"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    placeholder="5511999998888"
                    className="input-premium text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-bold uppercase text-gray-600 hover:bg-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#5a4d3f] text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-[#bca38a]" />
                  <span>Criar LinkBio Pronto</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: WHATSAPP CLIENT DELIVERY MODAL */}
      {deliveryModalSite && (
        <div className="fixed inset-0 z-[170] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#f7f3f0] rounded-[2.5rem] p-6 sm:p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#ede4dc]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
                    Entregar ao Cliente
                  </h3>
                  <p className="text-[10px] text-gray-500">Enviar link direto via WhatsApp</p>
                </div>
              </div>
              <button 
                onClick={() => setDeliveryModalSite(null)}
                className="text-gray-400 hover:text-black text-xs font-bold uppercase p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Link Details Box */}
            <div className="bg-white p-4 rounded-2xl border border-[#ede4dc] space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Link Exclusivo Ativo no Sistema:</span>
              <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl text-xs font-mono font-bold text-emerald-800 break-all select-all">
                {`${window.location.origin}${window.location.pathname}?bio=${deliveryModalSite.slug}`}
              </div>
            </div>

            {/* Formatted Message Preview */}
            <div className="bg-white p-3.5 rounded-2xl border border-[#ede4dc] space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Mensagem Formatada para WhatsApp:</span>
              <textarea
                readOnly
                rows={7}
                value={getDeliveryMessage(deliveryModalSite)}
                className="w-full text-xs font-sans bg-gray-50 p-2.5 rounded-xl border border-gray-200 text-gray-700 resize-none focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopyDeliveryText(deliveryModalSite)}
                className="flex-1 py-3 bg-white border border-[#ede4dc] text-[#5a4d3f] hover:bg-gray-100 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                {deliveryCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{deliveryCopied ? 'Texto Copiado!' : 'Copiar Texto'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendWhatsAppDelivery(deliveryModalSite)}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>Abrir WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: EDIT CLIENT METADATA & SLUG */}
      {editMetaSite && (
        <div className="fixed inset-0 z-[170] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#f7f3f0] rounded-[2.5rem] p-6 sm:p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#ede4dc]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#5a4d3f] text-white flex items-center justify-center">
                  <Sliders className="w-4 h-4 text-[#bca38a]" />
                </div>
                <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
                  Editar Ficha & Link Único
                </h3>
              </div>
              <button 
                onClick={() => setEditMetaSite(null)}
                className="text-gray-400 hover:text-black text-xs font-bold uppercase p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveMetaSubmit} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                  Nome do Studio / BioSite
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="input-premium text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                  Link Slug Personalizado (?bio=slug)
                </label>
                <input
                  type="text"
                  required
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  className="input-premium text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    Nome do Cliente
                  </label>
                  <input
                    type="text"
                    value={editClientName}
                    onChange={(e) => setEditClientName(e.target.value)}
                    className="input-premium text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    WhatsApp do Cliente
                  </label>
                  <input
                    type="text"
                    value={editClientPhone}
                    onChange={(e) => setEditClientPhone(e.target.value)}
                    className="input-premium text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    Valor Mensal
                  </label>
                  <input
                    type="text"
                    value={editMonthlyValue}
                    onChange={(e) => setEditMonthlyValue(e.target.value)}
                    className="input-premium text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    Nicho
                  </label>
                  <select
                    value={editNiche}
                    onChange={(e) => setEditNiche(e.target.value as NicheCategory)}
                    className="input-premium text-xs bg-white font-bold"
                  >
                    <option value="estetica">Estética & Beleza</option>
                    <option value="odonto_saude">Saúde & Medicina</option>
                    <option value="cabelo_barbearia">Barbearia & Cabelo</option>
                    <option value="gastronomia">Gastronomia & Delivery</option>
                    <option value="fitness">Fitness & Treino</option>
                    <option value="direito_consultoria">Advocacia & Consultoria</option>
                    <option value="moda_loja">Boutique & Moda</option>
                    <option value="outros">Outros</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                  Notas Internas do Reseller
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Ex: Contrato renova dia 10..."
                  className="input-premium text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditMetaSite(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-bold uppercase text-gray-600 hover:bg-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#5a4d3f] text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black shadow-md cursor-pointer"
                >
                  Salvar Ficha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: SINGLE SITE DELETE CONFIRMATION */}
      {siteToDelete && (
        <div className="fixed inset-0 z-[170] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#f7f3f0] rounded-[2rem] p-6 sm:p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
                Excluir BioSite?
              </h3>
              <p className="text-xs text-gray-500">
                Tem certeza que deseja apagar o site <strong className="text-red-600">{siteToDelete.name}</strong>? Esta ação é permanente e ele deixará de estar no ar.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSiteToDelete(null)}
                className="flex-1 py-3 rounded-xl border border-gray-300 text-xs font-bold uppercase text-gray-600 hover:bg-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSite(siteToDelete.id);
                  setSiteToDelete(null);
                }}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-red-700 shadow-md cursor-pointer"
              >
                Sim, Excluir Site
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: DELETE ALL SITES CONFIRMATION */}
      {showDeleteAllConfirm && onDeleteAllSites && (
        <div className="fixed inset-0 z-[170] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#f7f3f0] rounded-[2rem] p-6 sm:p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
                Zerar o Painel (Excluir Todos)?
              </h3>
              <p className="text-xs text-gray-500">
                Esta ação apaga permanentemente os <strong>{bioSites.length} BioSites</strong> cadastrados. O painel ficará zerado (com 0 sites) para você criar seus novos projetos do zero.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteAllConfirm(false)}
                className="flex-1 py-3 rounded-xl border border-gray-300 text-xs font-bold uppercase text-gray-600 hover:bg-white cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteAllSites();
                  setShowDeleteAllConfirm(false);
                }}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-red-700 shadow-md cursor-pointer"
              >
                Sim, Zerar Tudo (0)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
