import React, { useState } from 'react';
import { BioConfig, CatalogItem } from '../types';
import { 
  MessageCircle, 
  Instagram, 
  Globe, 
  Video, 
  MapPin, 
  Star, 
  Calendar, 
  ShoppingBag, 
  ChevronRight, 
  Sparkles, 
  X, 
  ExternalLink,
  Share2,
  Check
} from 'lucide-react';

interface PublicBioPageProps {
  config: BioConfig;
  onOpenShareModal?: () => void;
}

export const PublicBioPage: React.FC<PublicBioPageProps> = ({ config, onOpenShareModal }) => {
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('Todos');

  // Format WhatsApp Link
  const formatWhatsLink = (itemTitle?: string, itemPrice?: string) => {
    const cleanNumber = config.whats.replace(/\D/g, '');
    let text = config.whatsMsg || 'Olá! Vim pelo link da Bio e gostaria de informações.';
    if (itemTitle) {
      text = `Olá! Gostaria de agendar/saber mais sobre: *${itemTitle}*${itemPrice ? ` (R$ ${itemPrice})` : ''}.`;
    }
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
  };

  // Format Instagram Link
  const formatInstaLink = () => {
    const handle = config.insta.replace('@', '').trim();
    return `https://instagram.com/${handle}`;
  };

  // Format TikTok Link
  const formatTikTokLink = () => {
    const handle = config.tiktok.replace('@', '').trim();
    return `https://tiktok.com/@${handle}`;
  };

  const isVideoUrl = (url?: string, type?: 'image' | 'video') => {
    if (type === 'video') return true;
    if (!url) return false;
    return url.startsWith('data:video/') || url.match(/\.(mp4|webm|mov|mkv)($|\?)/i) !== null;
  };

  // Extract unique categories
  const categories = ['Todos', ...Array.from(new Set(
    config.items
      .filter(i => i.active && i.category)
      .map(i => i.category as string)
  ))];

  // Filter active catalog items
  const filteredItems = config.items.filter(item => {
    if (!item.active) return false;
    if (activeCategory === 'Todos') return true;
    return item.category === activeCategory;
  });

  // Render Icon helper
  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'MapPin': return <MapPin className="w-4 h-4" />;
      case 'Star': return <Star className="w-4 h-4" />;
      case 'Calendar': return <Calendar className="w-4 h-4" />;
      case 'ShoppingBag': return <ShoppingBag className="w-4 h-4" />;
      case 'Globe': return <Globe className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  // Get theme CSS classes
  const getThemeClasses = () => {
    switch (config.themeColor) {
      case 'dark-gold':
        return {
          bg: 'bg-[#1e1b18] text-[#f7f3f0]',
          card: 'bg-[#292420] border-[#3d3630] text-[#f7f3f0]',
          cardHover: 'hover:bg-[#342e29]',
          accent: 'text-[#d4af37]',
          accentBg: 'bg-[#d4af37] text-[#1e1b18]',
          badge: 'bg-[#d4af37]/20 text-[#d4af37] border-[#d4af37]/30',
        };
      case 'rose-gold':
        return {
          bg: 'bg-[#fcf7f7] text-[#4a3e3e]',
          card: 'bg-white border-[#f0e3e3] text-[#4a3e3e]',
          cardHover: 'hover:bg-[#f9f0f0]',
          accent: 'text-[#c98a8a]',
          accentBg: 'bg-[#c98a8a] text-white',
          badge: 'bg-[#f7e6e6] text-[#b36b6b] border-[#ebd0d0]',
        };
      case 'minimal-white':
        return {
          bg: 'bg-[#f9f9fb] text-[#1a1a1a]',
          card: 'bg-white border-[#e5e5e8] text-[#1a1a1a]',
          cardHover: 'hover:bg-[#f3f3f6]',
          accent: 'text-[#2b2b2b]',
          accentBg: 'bg-[#2b2b2b] text-white',
          badge: 'bg-[#eef0f4] text-[#333333] border-[#d8dce3]',
        };
      case 'emerald':
        return {
          bg: 'bg-[#f2f7f5] text-[#21352e]',
          card: 'bg-white border-[#d3e3dd] text-[#21352e]',
          cardHover: 'hover:bg-[#e7f2ed]',
          accent: 'text-[#2e6f5c]',
          accentBg: 'bg-[#2e6f5c] text-white',
          badge: 'bg-[#e0f0ea] text-[#225748] border-[#c0e0d5]',
        };
      case 'classic-nude':
      default:
        return {
          bg: 'bg-[#f7f3f0] text-[#5a4d3f]',
          card: 'bg-white border-[#ede4dc] text-[#5a4d3f]',
          cardHover: 'hover:bg-[#fdfaf7]',
          accent: 'text-[#bca38a]',
          accentBg: 'bg-[#5a4d3f] text-white',
          badge: 'bg-[#f3ebe4] text-[#8c735c] border-[#e8dacd]',
        };
    }
  };

  const theme = getThemeClasses();

  return (
    <div className={`min-h-full w-full ${theme.bg} pb-16 transition-colors duration-300 font-sans-luxury select-none`}>
      
      {/* 1. Header Banner & Profile */}
      <div className="relative w-full">
        {/* Cover Media (Photo or Video) */}
        <div className="h-48 sm:h-56 w-full relative overflow-hidden bg-gray-900">
          {isVideoUrl(config.coverImg, config.coverType) ? (
            <video
              src={config.coverImg}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img 
              src={config.coverImg} 
              alt="Cover Studio"
              className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1000';
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          
          {/* Share button overlay */}
          {onOpenShareModal && (
            <button
              onClick={onOpenShareModal}
              className="absolute top-4 right-4 bg-white/20 backdrop-blur-md hover:bg-white/40 text-white p-2.5 rounded-full shadow-lg transition"
              title="Compartilhar Bio"
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Profile Avatar Badge (Photo or Video) */}
        <div className="relative -mt-16 px-6 flex flex-col items-center text-center">
          <div className="relative">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-white shadow-xl border-2 border-[#bca38a] overflow-hidden bg-gray-900">
              {isVideoUrl(config.avatarImg, config.avatarType) ? (
                <video
                  src={config.avatarImg}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <img 
                  src={config.avatarImg} 
                  alt={config.studioName}
                  className="w-full h-full object-cover rounded-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400';
                  }}
                />
              )}
            </div>
            <div className="absolute bottom-1 right-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-white shadow-md" title="Atendimento Online"></div>
          </div>

          <h1 className="font-serif-luxury text-2xl sm:text-3xl italic font-bold mt-3 tracking-tight">
            {config.studioName || 'Studio Elena Luxo'}
          </h1>

          <p className="text-[11px] sm:text-xs tracking-[2.5px] uppercase font-semibold opacity-70 mt-1 max-w-xs">
            {config.tagline || 'Especialista em Estética & Beleza'}
          </p>

          {config.location && (
            <div className={`mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold border ${theme.badge}`}>
              <MapPin className="w-3 h-3" />
              <span>{config.location}</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Main Social & Action Links */}
      <div className="p-5 sm:p-6 space-y-3 max-w-md mx-auto mt-2">
        {/* WhatsApp Direct */}
        {config.whats && (
          <a
            href={formatWhatsLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between p-4 ${theme.card} ${theme.cardHover} rounded-2xl shadow-sm text-xs font-bold tracking-wider uppercase transition-all duration-200 group border`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                <MessageCircle className="w-5 h-5" />
              </div>
              <span className="truncate">Agendamento WhatsApp</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </a>
        )}

        {/* Instagram Direct */}
        {config.insta && (
          <a
            href={formatInstaLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between p-4 ${theme.card} ${theme.cardHover} rounded-2xl shadow-sm text-xs font-bold tracking-wider uppercase transition-all duration-200 group border`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-pink-500/10 text-pink-600 flex items-center justify-center font-bold">
                <Instagram className="w-5 h-5" />
              </div>
              <span className="truncate">@{config.insta.replace('@', '')}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </a>
        )}

        {/* Website Direct */}
        {config.site && (
          <a
            href={config.site.startsWith('http') ? config.site : `https://${config.site}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between p-4 ${theme.card} ${theme.cardHover} rounded-2xl shadow-sm text-xs font-bold tracking-wider uppercase transition-all duration-200 group border`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                <Globe className="w-5 h-5" />
              </div>
              <span className="truncate">Nosso Website Oficial</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </a>
        )}

        {/* TikTok Direct */}
        {config.tiktok && (
          <a
            href={formatTikTokLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between p-4 ${theme.card} ${theme.cardHover} rounded-2xl shadow-sm text-xs font-bold tracking-wider uppercase transition-all duration-200 group border`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
                <Video className="w-5 h-5" />
              </div>
              <span className="truncate">TikTok @{config.tiktok.replace('@', '')}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </a>
        )}

        {/* Custom Links */}
        {config.customLinks.filter(l => l.active).map((link) => (
          <a
            key={link.id}
            href={link.url.startsWith('http') ? link.url : `https://${link.url}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between p-4 ${theme.card} ${theme.cardHover} rounded-2xl shadow-sm text-xs font-bold tracking-wider uppercase transition-all duration-200 group border`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#5a4d3f]/10 text-[#5a4d3f] flex items-center justify-center">
                {renderIcon(link.icon)}
              </div>
              <span className="truncate">{link.title}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
          </a>
        ))}
      </div>

      {/* 3. Catalog Section */}
      <div className="px-5 sm:px-6 max-w-md mx-auto pt-4 pb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-serif-luxury text-lg font-bold italic tracking-wide">
              {config.catMode === 'price' ? 'Catálogo & Tabela de Preços' : 'Galeria de Procedimentos'}
            </h2>
            <p className="text-[10px] tracking-widest uppercase opacity-60">
              {config.catMode === 'price' ? 'Selecione para agendar no WhatsApp' : 'Nossos destaques e trabalhos'}
            </p>
          </div>
          <span className={`text-[9px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider border ${theme.badge}`}>
            {config.catMode === 'price' ? 'Módulo Venda' : 'Módulo Fotos'}
          </span>
        </div>

        {/* Category Filter Pills if more than 1 category */}
        {categories.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 no-scrollbar text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase whitespace-nowrap transition-all ${
                  activeCategory === cat
                    ? theme.accentBg
                    : `${theme.card} border opacity-70 hover:opacity-100`
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Catalog Items Grid */}
        {filteredItems.length === 0 ? (
          <div className={`p-8 text-center rounded-2xl border ${theme.card} text-xs opacity-60`}>
            Nenhum item cadastrado no catálogo ainda.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className={`${theme.card} ${theme.cardHover} rounded-2xl overflow-hidden shadow-sm border transition-all duration-300 transform hover:-translate-y-1 cursor-pointer flex flex-col justify-between group`}
              >
                <div>
                  {/* Item Image or Video */}
                  <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-gray-900">
                    {isVideoUrl(item.img, item.mediaType) ? (
                      <div className="relative w-full h-full">
                        <video
                          src={item.img}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                          🎥 Vídeo
                        </span>
                      </div>
                    ) : (
                      <img 
                        src={item.img} 
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=400';
                        }}
                      />
                    )}
                    {item.category && (
                      <span className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-white text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                        {item.category}
                      </span>
                    )}
                  </div>

                  {/* Item Info */}
                  <div className="p-3">
                    <h3 className="text-[11px] sm:text-xs font-bold leading-tight uppercase line-clamp-2">
                      {item.title}
                    </h3>
                    
                    {item.description && (
                      <p className="text-[10px] opacity-70 mt-1 line-clamp-2 font-normal">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Price or Action Footer */}
                <div className="p-3 pt-0">
                  {config.catMode === 'price' ? (
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100/30">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider opacity-50 block">A partir de</span>
                        <span className={`text-xs sm:text-sm font-bold ${theme.accent}`}>
                          R$ {item.price}
                        </span>
                      </div>
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xs font-bold group-hover:bg-emerald-500 group-hover:text-white transition">
                        <MessageCircle className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  ) : (
                    <div className="pt-2 border-t border-gray-100/30 text-[9px] font-bold uppercase tracking-wider opacity-60 flex items-center justify-between">
                      <span>Ver foto em detalhes</span>
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Item Detail Lightbox Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#5a4d3f] max-w-sm w-full rounded-[2rem] overflow-hidden shadow-2xl relative border border-[#ede4dc] animate-fade-in">
            {/* Close button */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-3 right-3 bg-black/50 hover:bg-black text-white p-2 rounded-full backdrop-blur-md transition z-10"
            >
              <X className="w-4 h-4" />
            </button>

            {/* High Res Image or Video */}
            <div className="h-56 w-full relative bg-gray-900">
              {isVideoUrl(selectedItem.img, selectedItem.mediaType) ? (
                <video
                  src={selectedItem.img}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img 
                  src={selectedItem.img} 
                  alt={selectedItem.title}
                  className="w-full h-full object-cover"
                />
              )}
              {selectedItem.category && (
                <span className="absolute bottom-3 left-3 bg-white/90 text-[#5a4d3f] text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md">
                  {selectedItem.category}
                </span>
              )}
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              <div>
                <h3 className="font-serif-luxury text-xl font-bold italic">
                  {selectedItem.title}
                </h3>
                
                {config.catMode === 'price' && (
                  <div className="text-lg font-bold text-[#bca38a] mt-1">
                    R$ {selectedItem.price}
                  </div>
                )}
              </div>

              {selectedItem.description ? (
                <p className="text-xs text-[#5a4d3f]/80 leading-relaxed bg-[#f7f3f0] p-3 rounded-xl border border-[#ede4dc]">
                  {selectedItem.description}
                </p>
              ) : (
                <p className="text-xs opacity-60 italic">
                  Atendimento personalizado com agendamento prévio.
                </p>
              )}

              {/* Action Button */}
              {config.whats && (
                <a
                  href={formatWhatsLink(selectedItem.title, config.catMode === 'price' ? selectedItem.price : undefined)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 text-white py-3.5 px-4 rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-emerald-700 transition flex items-center justify-center gap-2 shadow-lg"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>AGENDAR PELO WHATSAPP</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <footer className="mt-8 text-center text-[10px] tracking-widest uppercase opacity-40 font-semibold px-4">
        BioSystem Pro • Studio SaaS Edition
      </footer>
    </div>
  );
};
