import React, { useState } from 'react';
import { BioSite } from '../types';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Search, 
  Send, 
  Plus, 
  Edit3, 
  Sliders, 
  Copy, 
  Check, 
  ExternalLink,
  Calendar,
  FileSpreadsheet,
  MessageSquare,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  CreditCard
} from 'lucide-react';

interface FinancialDashboardProps {
  bioSites: BioSite[];
  onUpdateSiteMeta: (
    siteId: string, 
    metaUpdates: Partial<Omit<BioSite, 'id' | 'createdAt' | 'config'>>
  ) => void;
  onSelectSiteToEdit: (siteId: string) => void;
  onCreateNewSite: () => void;
}

export const FinancialDashboard: React.FC<FinancialDashboardProps> = ({
  bioSites,
  onUpdateSiteMeta,
  onSelectSiteToEdit,
  onCreateNewSite,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'expired' | 'duesoon'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Helper to check if due date is soon (within 5 days) or pending/expired
  const checkDueDateStatus = (dueDateStr?: string, planStatus?: string) => {
    if (planStatus === 'pending') return { isDueSoon: true, isOverdue: true, label: '⚠️ Fatura Pendente', color: 'amber' };
    if (planStatus === 'expired') return { isDueSoon: true, isOverdue: true, label: '🚨 Contrato Expirado', color: 'red' };

    if (!dueDateStr) return { isDueSoon: false, isOverdue: false, label: '', color: 'gray' };

    const match = dueDateStr.match(/\d+/);
    if (!match) return { isDueSoon: false, isOverdue: false, label: '', color: 'gray' };

    const dueDay = parseInt(match[0], 10);
    const todayDay = new Date().getDate();

    let daysDiff = dueDay - todayDay;
    if (daysDiff < 0) daysDiff += 30;

    if (daysDiff === 0) {
      return { isDueSoon: true, isOverdue: false, label: '⚡ Vence Hoje!', color: 'amber' };
    } else if (daysDiff <= 5) {
      return { isDueSoon: true, isOverdue: false, label: `⏰ Vence em ${daysDiff} dia${daysDiff > 1 ? 's' : ''}`, color: 'amber' };
    }

    return { isDueSoon: false, isOverdue: false, label: `Dia ${dueDay}`, color: 'gray' };
  };
  
  // Modals / Editing state
  const [editingSite, setEditingSite] = useState<BioSite | null>(null);
  const [editMonthlyValue, setEditMonthlyValue] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editStatus, setEditStatus] = useState<'active' | 'pending' | 'expired'>('active');
  const [editClientName, setEditClientName] = useState('');
  const [editClientPhone, setEditClientPhone] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Payment reminder modal
  const [reminderSite, setReminderSite] = useState<BioSite | null>(null);
  const [pixKey, setPixKey] = useState('000.111.222-33 (PIX CPF/CNPJ)');
  const [reminderCopied, setReminderCopied] = useState(false);

  // Helper to parse currency string e.g. "R$ 49,90/mês" or "49.90" to number
  const parseCurrency = (valStr?: string): number => {
    if (!valStr) return 0;
    const cleaned = valStr
      .replace(/R\$/gi, '')
      .replace(/\/mês|\/mes/gi, '')
      .replace(/\s/g, '')
      .replace(/\./g, '')
      .replace(',', '.');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  };

  // Financial Statistics
  const activeSites = bioSites.filter(s => (s.planStatus || 'active') === 'active');
  const pendingSites = bioSites.filter(s => s.planStatus === 'pending');
  const expiredSites = bioSites.filter(s => s.planStatus === 'expired');
  const dueSoonSites = bioSites.filter(s => checkDueDateStatus(s.dueDate, s.planStatus).isDueSoon);

  const totalMonthlyActiveRevenue = activeSites.reduce((sum, s) => sum + parseCurrency(s.monthlyValue || '49.90'), 0);
  const totalPendingRevenue = pendingSites.reduce((sum, s) => sum + parseCurrency(s.monthlyValue || '49.90'), 0);
  const averageTicket = activeSites.length > 0 ? totalMonthlyActiveRevenue / activeSites.length : 0;

  // Filtered List
  const filteredSites = bioSites.filter(site => {
    const currentStatus = site.planStatus || 'active';
    if (statusFilter === 'duesoon') {
      if (!checkDueDateStatus(site.dueDate, site.planStatus).isDueSoon) return false;
    } else if (statusFilter !== 'all' && currentStatus !== statusFilter) {
      return false;
    }
    
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        site.name.toLowerCase().includes(q) ||
        site.slug.toLowerCase().includes(q) ||
        (site.clientName && site.clientName.toLowerCase().includes(q)) ||
        (site.clientPhone && site.clientPhone.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Handle Quick Status Change
  const handleQuickStatusChange = (site: BioSite, newStatus: 'active' | 'pending' | 'expired') => {
    onUpdateSiteMeta(site.id, { planStatus: newStatus });
  };

  // Handle Edit Submit
  const handleOpenEdit = (site: BioSite) => {
    setEditingSite(site);
    setEditMonthlyValue(site.monthlyValue || 'R$ 49,90/mês');
    setEditDueDate(site.dueDate || 'Dia 10');
    setEditStatus(site.planStatus || 'active');
    setEditClientName(site.clientName || '');
    setEditClientPhone(site.clientPhone || '');
    setEditNotes(site.notes || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSite) return;

    onUpdateSiteMeta(editingSite.id, {
      monthlyValue: editMonthlyValue.trim(),
      dueDate: editDueDate.trim(),
      planStatus: editStatus,
      clientName: editClientName.trim(),
      clientPhone: editClientPhone.trim(),
      notes: editNotes.trim(),
    });

    setEditingSite(null);
  };

  // Generate WhatsApp Billing Reminder Text
  const getBillingReminderText = (site: BioSite) => {
    const link = `${window.location.origin}${window.location.pathname}?bio=${site.slug}`;
    const valor = site.monthlyValue || 'R$ 49,90';
    const vencimento = site.dueDate || 'a combinar';

    return `👋 Olá *${site.clientName || site.name}*! Tudo bem?

Passando para lembrar sobre a renovação mensal do seu *LinkBio Profissional* (${site.name}).

📌 *Resumo da Conta:*
• *Serviço:* BioSite + Hospedagem & Catálogo
• *Valor Mensal:* ${valor}
• *Vencimento:* ${vencimento}
• *Link do seu Studio:* ${link}

💳 *Chave PIX para Pagamento:*
\`${pixKey}\`

Após o envio do comprovante, seu link permanece 100% ativo e otimizado no ar! Muito obrigado pela parceria! 🚀✨`;
  };

  const handleCopyReminderText = (site: BioSite) => {
    const text = getBillingReminderText(site);
    navigator.clipboard.writeText(text);
    setReminderCopied(true);
    setTimeout(() => setReminderCopied(false), 2500);
  };

  const handleSendReminderWhatsApp = (site: BioSite) => {
    const text = encodeURIComponent(getBillingReminderText(site));
    const cleanPhone = (site.clientPhone || '').replace(/\D/g, '');
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans-luxury">
      
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-[#5a4d3f] via-[#4a3f33] to-[#2c241c] text-white rounded-[2.5rem] p-6 sm:p-8 border border-[#5a4d3f] shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-[#bca38a] text-black text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-xs">
              Módulo Financeiro Reseller
            </span>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Gestão de Mensalidades
            </span>
          </div>

          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold italic text-[#f7f3f0]">
            Faturamento & Controle de Clientes
          </h2>
          <p className="text-xs text-gray-300 max-w-xl">
            Acompanhe o faturamento mensal recorrente, controle mensalidades pendentes, gerencie assinaturas e envie cobranças amigáveis direto pelo WhatsApp.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
          <button
            onClick={onCreateNewSite}
            className="bg-[#bca38a] hover:bg-white text-black font-bold px-5 py-3 rounded-2xl text-xs uppercase tracking-wider shadow-lg transition cursor-pointer flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ Novo Cliente Faturado</span>
          </button>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#bca38a]/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Total Active Revenue */}
        <div className="bg-white rounded-3xl p-5 border border-[#ede4dc] shadow-xs hover:shadow-md transition space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-gray-400">Faturamento Mensal (Ativos)</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="font-serif-luxury font-bold text-2xl text-[#5a4d3f]">
            R$ {totalMonthlyActiveRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            <span className="text-xs font-sans text-gray-400 font-normal ml-1">/mês</span>
          </div>
          <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            <span>{activeSites.length} clientes gerando receita ativa</span>
          </div>
        </div>

        {/* KPI 2: Pending Revenue */}
        <div className="bg-white rounded-3xl p-5 border border-[#ede4dc] shadow-xs hover:shadow-md transition space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-amber-600">A Receber / Pendente</span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="font-serif-luxury font-bold text-2xl text-amber-700">
            R$ {totalPendingRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-amber-700 font-bold flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            <span>{pendingSites.length} faturas aguardando pagamento</span>
          </div>
        </div>

        {/* KPI 3: Client Count Breakdowns */}
        <div className="bg-white rounded-3xl p-5 border border-[#ede4dc] shadow-xs hover:shadow-md transition space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-gray-400">Clientes por Status</span>
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center gap-1 text-xs font-bold text-emerald-700">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>{activeSites.length} Ativos</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span>{pendingSites.length} Pend.</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-red-600">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span>{expiredSites.length} Inat.</span>
            </div>
          </div>
          <div className="text-[10px] text-gray-400 font-bold">
            Total do Portfólio: {bioSites.length} empresas
          </div>
        </div>

        {/* KPI 4: Average Ticket */}
        <div className="bg-white rounded-3xl p-5 border border-[#ede4dc] shadow-xs hover:shadow-md transition space-y-2">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-bold uppercase tracking-wider text-[10px] text-gray-400">Ticket Médio Recorrente</span>
            <div className="w-9 h-9 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="font-serif-luxury font-bold text-2xl text-[#5a4d3f]">
            R$ {averageTicket.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-purple-700 font-bold">
            Valor médio por assinatura ativa
          </div>
        </div>

      </div>

      {/* Alert Notice Banner for Expiring or Due Soon Accounts */}
      {dueSoonSites.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 font-bold shadow-md">
              <AlertCircle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h4 className="font-serif-luxury font-bold text-base text-amber-950">
                Atenção: {dueSoonSites.length} cliente{dueSoonSites.length > 1 ? 's' : ''} com fatura pendente ou vencimento próximo!
              </h4>
              <p className="text-xs text-amber-800">
                Verifique as datas de vencimento ou envie lembretes e cobrança PIX diretamente pelo WhatsApp com 1 clique.
              </p>
            </div>
          </div>

          <button
            onClick={() => setStatusFilter('duesoon')}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition shadow-xs cursor-pointer whitespace-nowrap shrink-0"
          >
            Filtrar Vencimentos →
          </button>
        </div>
      )}

      {/* Status Filter Tabs & Search Bar */}
      <div className="bg-white rounded-3xl p-4 border border-[#ede4dc] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'all', label: `Todos (${bioSites.length})` },
            { id: 'duesoon', label: `⚠️ Vencendo em Breve (${dueSoonSites.length})` },
            { id: 'active', label: `🟢 Ativos (${activeSites.length})` },
            { id: 'pending', label: `🟡 Pendentes (${pendingSites.length})` },
            { id: 'expired', label: `🔴 Inativos (${expiredSites.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold uppercase tracking-wider transition cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-[#5a4d3f] text-white shadow-md'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por cliente, empresa ou WhatsApp..."
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-2.5 pl-10 pr-4 text-xs focus:outline-none focus:border-[#5a4d3f] font-sans"
          />
        </div>
      </div>

      {/* Financial Table / List */}
      <div className="bg-white rounded-[2.5rem] border border-[#ede4dc] shadow-sm overflow-hidden">
        
        <div className="p-6 border-b border-[#ede4dc] flex items-center justify-between bg-[#fdfaf7]">
          <div>
            <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
              Lista de Clientes & Mensalidades
            </h3>
            <p className="text-xs text-gray-500">
              Gerencie o status de cada contrato, edite prazos de vencimento e efetue cobranças.
            </p>
          </div>

          <span className="text-xs font-bold text-gray-400 bg-white px-3 py-1.5 rounded-xl border border-gray-200">
            Exibindo {filteredSites.length} de {bioSites.length} registros
          </span>
        </div>

        {filteredSites.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <DollarSign className="w-10 h-10 text-gray-300 mx-auto" />
            <h4 className="font-serif-luxury font-bold text-base text-[#5a4d3f]">
              Nenhum cliente encontrado neste filtro
            </h4>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Altere os parâmetros de busca ou adicione novos clientes para gerenciar as mensalidades.
            </p>
          </div>
        ) : (
          <div>
            {/* Desktop Table View (Hidden on small screens for 100% Mobile responsiveness) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f7f3f0] border-b border-[#ede4dc] text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f]">
                    <th className="p-4 pl-6">Cliente & Empresa</th>
                    <th className="p-4">Valor Mensal</th>
                    <th className="p-4">Vencimento</th>
                    <th className="p-4">Status da Fatura</th>
                    <th className="p-4">Link do BioSite</th>
                    <th className="p-4 text-right pr-6">Ações de Cobrança</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f2e9e1] text-xs">
                  {filteredSites.map((site) => {
                    const status = site.planStatus || 'active';
                    const dueInfo = checkDueDateStatus(site.dueDate, status);
                    
                    return (
                      <tr key={site.id} className={`hover:bg-[#fcfaf8] transition-colors group ${dueInfo.isDueSoon ? 'bg-amber-50/40' : ''}`}>
                        
                        {/* Cliente & Empresa */}
                        <td className="p-4 pl-6">
                          <div className="space-y-0.5">
                            <div className="font-serif-luxury font-bold text-sm text-[#5a4d3f] flex items-center gap-1.5">
                              <span>{site.name}</span>
                              {dueInfo.isDueSoon && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                                  {dueInfo.label}
                                </span>
                              )}
                            </div>
                            <div className="text-gray-500 text-[11px] flex items-center gap-2">
                              <span className="font-semibold text-gray-700">{site.clientName || 'Cliente VIP'}</span>
                              {site.clientPhone && (
                                <span className="font-mono text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                  📱 {site.clientPhone}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Valor Mensal */}
                        <td className="p-4">
                          <span className="font-serif-luxury font-bold text-sm text-[#5a4d3f] bg-gray-50 px-2.5 py-1 rounded-xl border border-gray-200 inline-block">
                            {site.monthlyValue || 'R$ 49,90/mês'}
                          </span>
                        </td>

                        {/* Vencimento */}
                        <td className="p-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-gray-700 font-bold text-xs">
                              <Calendar className="w-3.5 h-3.5 text-[#bca38a]" />
                              <span>{site.dueDate || 'Dia 10'}</span>
                            </div>
                            {dueInfo.isDueSoon && (
                              <span className="text-[10px] font-bold text-amber-700 block">
                                {dueInfo.label}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status Selector Switcher */}
                        <td className="p-4">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleQuickStatusChange(site, 'active')}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition cursor-pointer flex items-center gap-1 ${
                                status === 'active' 
                                  ? 'bg-emerald-600 text-white shadow-xs' 
                                  : 'bg-gray-100 text-gray-500 hover:bg-emerald-50 hover:text-emerald-700'
                              }`}
                              title="Marcar como Pagamento Ativo/Confirmado"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Ativo</span>
                            </button>

                            <button
                              onClick={() => handleQuickStatusChange(site, 'pending')}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition cursor-pointer flex items-center gap-1 ${
                                status === 'pending' 
                                  ? 'bg-amber-500 text-white shadow-xs' 
                                  : 'bg-gray-100 text-gray-500 hover:bg-amber-50 hover:text-amber-700'
                              }`}
                              title="Marcar como Fatura Pendente"
                            >
                              <Clock className="w-3 h-3" />
                              <span>Pendente</span>
                            </button>

                            <button
                              onClick={() => handleQuickStatusChange(site, 'expired')}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition cursor-pointer flex items-center gap-1 ${
                                status === 'expired' 
                                  ? 'bg-red-600 text-white shadow-xs' 
                                  : 'bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-700'
                              }`}
                              title="Marcar como Expirado/Cancelado"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Inativo</span>
                            </button>
                          </div>
                        </td>

                        {/* Link do BioSite */}
                        <td className="p-4">
                          <div className="flex items-center gap-1 font-mono text-[10px] text-gray-600">
                            <span className="truncate max-w-[120px]">?bio={site.slug}</span>
                            <button
                              onClick={() => {
                                const url = `${window.location.origin}${window.location.pathname}?bio=${site.slug}`;
                                window.open(url, '_blank');
                              }}
                              className="p-1 hover:bg-gray-100 rounded text-[#bca38a]"
                              title="Abrir BioSite no ar"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="p-4 pr-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            
                            {/* SEND WHATSAPP REMINDER */}
                            <button
                              onClick={() => setReminderSite(site)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1 shadow-xs"
                              title="Enviar Lembrete / Cobrança PIX via WhatsApp"
                            >
                              <Send className="w-3 h-3" />
                              <span>Cobrar WhatsApp</span>
                            </button>

                            {/* EDIT METADATA / BILLING */}
                            <button
                              onClick={() => handleOpenEdit(site)}
                              className="p-1.5 bg-white border border-[#ede4dc] hover:bg-gray-100 text-[#5a4d3f] rounded-xl transition cursor-pointer"
                              title="Editar Valores e Vencimento"
                            >
                              <Sliders className="w-3.5 h-3.5" />
                            </button>

                            {/* EDIT BIOSITE CONTENT */}
                            <button
                              onClick={() => onSelectSiteToEdit(site.id)}
                              className="p-1.5 bg-[#5a4d3f] hover:bg-black text-white rounded-xl transition cursor-pointer"
                              title="Editar Conteúdo do BioSite"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-[#bca38a]" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Card View (Block on < lg screens for 100% mobile experience) */}
            <div className="block lg:hidden divide-y divide-[#ede4dc]">
              {filteredSites.map((site) => {
                const status = site.planStatus || 'active';
                const dueInfo = checkDueDateStatus(site.dueDate, status);

                return (
                  <div key={site.id} className={`p-4 sm:p-5 space-y-3 bg-white hover:bg-[#fcfaf8] transition ${dueInfo.isDueSoon ? 'bg-amber-50/30' : ''}`}>
                    
                    {/* Header: Company Name & Status */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-serif-luxury font-bold text-base text-[#5a4d3f] flex flex-wrap items-center gap-1.5">
                          <span>{site.name}</span>
                          {dueInfo.isDueSoon && (
                            <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              {dueInfo.label}
                            </span>
                          )}
                        </h4>
                        <div className="text-gray-500 text-xs flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="font-semibold">{site.clientName || 'Cliente VIP'}</span>
                          {site.clientPhone && (
                            <span className="font-mono text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                              📱 {site.clientPhone}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Status Badge */}
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                        status === 'active' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                        status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                        'bg-red-100 text-red-800 border border-red-300'
                      }`}>
                        {status === 'active' ? '🟢 Ativo' : status === 'pending' ? '🟡 Pendente' : '🔴 Inativo'}
                      </span>
                    </div>

                    {/* Value & Due Date Info Box */}
                    <div className="grid grid-cols-2 gap-2 bg-[#fdfaf7] p-3 rounded-2xl border border-[#ede4dc] text-xs">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold block">Valor Mensal</span>
                        <span className="font-serif-luxury font-bold text-sm text-[#5a4d3f]">
                          {site.monthlyValue || 'R$ 49,90/mês'}
                        </span>
                      </div>

                      <div>
                        <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold block">Vencimento</span>
                        <span className="font-bold text-gray-700 flex flex-wrap items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-[#bca38a]" />
                          <span>{site.dueDate || 'Dia 10'}</span>
                        </span>
                        {dueInfo.isDueSoon && (
                          <span className="text-[9px] font-bold text-amber-700 block mt-0.5">
                            {dueInfo.label}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Quick Status Toggle Buttons */}
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400 block">
                        Alterar Status da Fatura:
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          onClick={() => handleQuickStatusChange(site, 'active')}
                          className={`py-1.5 px-2 rounded-xl text-[10px] font-bold uppercase transition text-center cursor-pointer ${
                            status === 'active' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-emerald-50'
                          }`}
                        >
                          Ativo
                        </button>
                        <button
                          onClick={() => handleQuickStatusChange(site, 'pending')}
                          className={`py-1.5 px-2 rounded-xl text-[10px] font-bold uppercase transition text-center cursor-pointer ${
                            status === 'pending' ? 'bg-amber-500 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-amber-50'
                          }`}
                        >
                          Pendente
                        </button>
                        <button
                          onClick={() => handleQuickStatusChange(site, 'expired')}
                          className={`py-1.5 px-2 rounded-xl text-[10px] font-bold uppercase transition text-center cursor-pointer ${
                            status === 'expired' ? 'bg-red-600 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-red-50'
                          }`}
                        >
                          Inativo
                        </button>
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#f2e9e1]">
                      <button
                        onClick={() => setReminderSite(site)}
                        className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Cobrar no WhatsApp</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(site)}
                          className="p-2 bg-white border border-[#ede4dc] hover:bg-gray-100 text-[#5a4d3f] rounded-xl transition cursor-pointer flex items-center gap-1 text-xs font-bold"
                          title="Editar Fatura"
                        >
                          <Sliders className="w-4 h-4" />
                          <span className="hidden sm:inline">Editar</span>
                        </button>

                        <button
                          onClick={() => onSelectSiteToEdit(site.id)}
                          className="p-2 bg-[#5a4d3f] hover:bg-black text-white rounded-xl transition cursor-pointer flex items-center gap-1 text-xs font-bold"
                          title="Editar BioSite"
                        >
                          <Edit3 className="w-4 h-4 text-[#bca38a]" />
                          <span className="hidden sm:inline">Editor</span>
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* MODAL 1: EDIT BILLING & CONTRACT DETAILS */}
      {editingSite && (
        <div className="fixed inset-0 z-[170] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#f7f3f0] rounded-[2.5rem] p-6 sm:p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#ede4dc]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#5a4d3f] text-white flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-[#bca38a]" />
                </div>
                <div>
                  <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
                    Editar Fatura do Cliente
                  </h3>
                  <p className="text-[10px] text-gray-500">{editingSite.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setEditingSite(null)}
                className="text-gray-400 hover:text-black text-xs font-bold uppercase p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    Valor Mensal (R$)
                  </label>
                  <input
                    type="text"
                    required
                    value={editMonthlyValue}
                    onChange={(e) => setEditMonthlyValue(e.target.value)}
                    placeholder="Ex: R$ 49,90/mês"
                    className="input-premium text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                    Dia do Vencimento
                  </label>
                  <input
                    type="text"
                    required
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    placeholder="Ex: Todo dia 10"
                    className="input-premium text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                  Status Atual do Plano
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="input-premium text-xs bg-white font-bold"
                >
                  <option value="active">🟢 Ativo (Pagamento Confirmado)</option>
                  <option value="pending">🟡 Pendente (Aguardando PIX)</option>
                  <option value="expired">🔴 Inativo / Expirado</option>
                </select>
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

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                  Anotações de Pagamento / Histórico
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Ex: Pago via PIX no dia 05/08..."
                  className="input-premium text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ede4dc]">
                <button
                  type="button"
                  onClick={() => setEditingSite(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-bold uppercase text-gray-600 hover:bg-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#5a4d3f] text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black shadow-md cursor-pointer"
                >
                  Salvar Fatura
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: WHATSAPP BILLING & PIX REMINDER */}
      {reminderSite && (
        <div className="fixed inset-0 z-[170] bg-black/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#f7f3f0] rounded-[2.5rem] p-6 sm:p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#ede4dc]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif-luxury font-bold text-lg text-[#5a4d3f]">
                    Cobrança Direct WhatsApp
                  </h3>
                  <p className="text-[10px] text-gray-500">{reminderSite.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setReminderSite(null)}
                className="text-gray-400 hover:text-black text-xs font-bold uppercase p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Chave PIX edit box */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                Sua Chave PIX para envio no texto:
              </label>
              <input
                type="text"
                value={pixKey}
                onChange={(e) => setPixKey(e.target.value)}
                placeholder="Insira sua Chave PIX"
                className="input-premium text-xs font-mono bg-white font-bold"
              />
            </div>

            {/* Message Preview */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#5a4d3f] block mb-1">
                Pré-visualização da Mensagem:
              </label>
              <textarea
                readOnly
                rows={8}
                value={getBillingReminderText(reminderSite)}
                className="w-full text-xs font-sans bg-white p-3 rounded-2xl border border-[#ede4dc] text-gray-700 resize-none focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopyReminderText(reminderSite)}
                className="flex-1 py-3 bg-white border border-[#ede4dc] text-[#5a4d3f] hover:bg-gray-100 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                {reminderCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{reminderCopied ? 'Texto Copiado!' : 'Copiar Texto'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendReminderWhatsApp(reminderSite)}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>Abrir WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
