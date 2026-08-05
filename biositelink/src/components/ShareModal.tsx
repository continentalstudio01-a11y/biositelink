import React, { useState } from 'react';
import { BioConfig } from '../types';
import { X, Copy, Check, QrCode, Share2, MessageCircle, ExternalLink } from 'lucide-react';

interface ShareModalProps {
  config: BioConfig;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ config, onClose }) => {
  const [copied, setCopied] = useState(false);
  const currentUrl = window.location.href;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsShare = () => {
    const text = `Confira a Bio e o Catálogo do *${config.studioName}*:\n${currentUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-[140] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white text-[#5a4d3f] max-w-sm w-full rounded-[2.5rem] p-6 sm:p-8 shadow-2xl relative border border-[#ede4dc] animate-fade-in text-center">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-[#5a4d3f] p-2 rounded-full hover:bg-gray-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 bg-[#5a4d3f]/10 text-[#5a4d3f] rounded-2xl flex items-center justify-center mx-auto mb-3">
          <QrCode className="w-6 h-6" />
        </div>

        <h3 className="font-serif-luxury text-2xl font-bold italic">
          Compartilhar Bio
        </h3>
        <p className="text-[10px] tracking-widest uppercase opacity-60 mb-6">
          Link pronto para o seu Instagram & Clientes
        </p>

        {/* QR Code Graphic Representation */}
        <div className="p-4 bg-white border-2 border-[#ede4dc] rounded-2xl inline-block shadow-inner mb-6 relative group">
          <img 
            src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(currentUrl)}`} 
            alt="QR Code da Bio"
            className="w-40 h-40 mx-auto rounded-lg"
            onError={(e) => {
              // Fallback placeholder QR code
              (e.target as HTMLImageElement).src = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=https://bio.studio.com';
            }}
          />
          <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider mt-2">
            Escaneie para abrir no celular
          </p>
        </div>

        {/* Copy Link Input */}
        <div className="flex items-center gap-2 mb-4">
          <input
            type="text"
            readOnly
            value={currentUrl}
            className="input-premium text-xs text-gray-600 bg-gray-50 border-gray-200 truncate"
          />
          <button
            onClick={handleCopy}
            className="bg-[#5a4d3f] text-white p-3 rounded-xl hover:bg-black transition flex items-center justify-center shrink-0"
            title="Copiar Link"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {copied && (
          <p className="text-xs text-emerald-600 font-bold mb-4 animate-fade-in">
            ✓ Link copiado para a área de transferência!
          </p>
        )}

        {/* Share buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleWhatsShare}
            className="w-full bg-emerald-600 text-white py-3 px-3 rounded-xl font-bold text-[10px] tracking-wider uppercase hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enviar WhatsApp</span>
          </button>

          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-gray-100 text-[#5a4d3f] border border-[#ede4dc] py-3 px-3 rounded-xl font-bold text-[10px] tracking-wider uppercase hover:bg-gray-200 transition flex items-center justify-center gap-1.5"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Abrir Nova Aba</span>
          </a>
        </div>
      </div>
    </div>
  );
};
