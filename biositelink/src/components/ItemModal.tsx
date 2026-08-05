import React, { useState } from 'react';
import { CatalogItem } from '../types';
import { PRODUCT_IMAGE_PRESETS } from '../data/presets';
import { MediaBankPicker } from './MediaBankPicker';
import { X, Sparkles, Image, DollarSign, Tag, AlignLeft, Check, FolderPlus, Upload, Film } from 'lucide-react';

interface ItemModalProps {
  item?: CatalogItem | null;
  onSave: (item: CatalogItem) => void;
  onClose: () => void;
}

export const ItemModal: React.FC<ItemModalProps> = ({ item, onSave, onClose }) => {
  const [title, setTitle] = useState(item?.title || '');
  const [price, setPrice] = useState(item?.price || '0,00');
  const [img, setImg] = useState(item?.img || PRODUCT_IMAGE_PRESETS[0].url);
  const [mediaType, setMediaType] = useState<'image' | 'video'>(item?.mediaType || 'image');
  const [description, setDescription] = useState(item?.description || '');
  const [category, setCategory] = useState(item?.category || 'Facial');
  const [active, setActive] = useState(item?.active ?? true);
  const [showPresetPicker, setShowPresetPicker] = useState(false);
  const [showMediaBank, setShowMediaBank] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: item?.id || `item-${Date.now()}`,
      title: title.trim(),
      price: price.trim(),
      img: img.trim(),
      mediaType,
      description: description.trim(),
      category: category.trim(),
      active,
    });
  };

  return (
    <div className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-[#5a4d3f] max-w-md w-full rounded-[2.5rem] p-6 sm:p-8 shadow-2xl relative border border-[#ede4dc] animate-fade-in max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-[#5a4d3f] p-2 rounded-full hover:bg-gray-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="font-serif-luxury text-2xl font-bold italic mb-1">
          {item ? 'Editar Item do Catálogo' : 'Novo Item no Catálogo'}
        </h2>
        <p className="text-[10px] tracking-widest uppercase opacity-60 mb-6">
          Preencha os detalhes do procedimento ou produto
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Item Title */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 block">
              Título do Procedimento / Produto *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Micropigmentação Labial Luxo"
              className="input-premium"
            />
          </div>

          {/* Price & Category Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 block">
                Preço (R$)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="150,00"
                  className="input-premium pl-8"
                />
                <DollarSign className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 block">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-premium bg-white font-medium"
              >
                <option value="Facial">Facial</option>
                <option value="Corporal">Corporal</option>
                <option value="Sobrancelhas">Sobrancelhas</option>
                <option value="Micropigmentação">Micropigmentação</option>
                <option value="Unhas">Unhas</option>
                <option value="Cabelo">Cabelo</option>
                <option value="Cosméticos">Cosméticos</option>
                <option value="Outros">Outros</option>
              </select>
            </div>
          </div>

          {/* Image/Video URL & Media Bank Picker */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1.5 block">
              Foto ou Vídeo do Produto/Serviço *
            </label>

            {/* Prominent Media Bank Button */}
            <button
              type="button"
              onClick={() => setShowMediaBank(true)}
              className="w-full mb-2 py-3 px-4 bg-[#5a4d3f] text-white rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-black transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#bca38a]" />
              <span>📂 SELECIONAR DO BANCO DE MÍDIAS (FOTO OU VÍDEO)</span>
            </button>

            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
                Ou cole a URL direta:
              </span>
              <button
                type="button"
                onClick={() => setShowPresetPicker(!showPresetPicker)}
                className="text-[10px] font-bold text-[#bca38a] hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                <span>{showPresetPicker ? 'Fechar galeria' : 'Fotos de exemplo'}</span>
              </button>
            </div>

            <input
              type="text"
              required
              value={img}
              onChange={(e) => setImg(e.target.value)}
              placeholder="https://exemplo.com/foto.jpg ou video.mp4"
              className="input-premium text-xs font-mono"
            />

            {/* Quick Presets Carousel */}
            {showPresetPicker && (
              <div className="mt-2 p-3 bg-[#f7f3f0] rounded-xl border border-[#ede4dc] space-y-2">
                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 block">
                  Galeria de fotos em alta definição:
                </span>
                <div className="grid grid-cols-4 gap-2 max-h-36 overflow-y-auto pr-1 no-scrollbar">
                  {PRODUCT_IMAGE_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setImg(preset.url);
                        setMediaType('image');
                        setShowPresetPicker(false);
                      }}
                      className={`relative rounded-lg overflow-hidden h-14 border-2 transition-all ${
                        img === preset.url ? 'border-[#5a4d3f] ring-2 ring-[#bca38a]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      {img === preset.url && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Image/Video Preview Thumbnail */}
          {img && (
            <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl border border-gray-200">
              {mediaType === 'video' || img.startsWith('data:video/') || img.includes('.mp4') ? (
                <video src={img} className="w-12 h-12 object-cover rounded-lg bg-black" />
              ) : (
                <img src={img} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
              )}
              <div className="text-[10px] text-gray-500 font-medium truncate">
                <span className="font-bold text-[#5a4d3f] block uppercase">
                  {mediaType === 'video' ? '🎥 Vídeo Selecionado' : '📸 Foto Selecionada'}
                </span>
                <span className="truncate block opacity-70">{img.substr(0, 40)}...</span>
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 block">
              Descrição Curta (Opcional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Inclui higienização profunda, peeling ultra-sônico e máscaras de hidratação."
              className="input-premium text-xs"
            />
          </div>

          {/* Active Status */}
          <div className="flex items-center justify-between p-3 bg-[#f7f3f0] rounded-xl border border-[#ede4dc]">
            <span className="text-xs font-semibold">Exibir no catálogo público</span>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-5 h-5 accent-[#5a4d3f] rounded cursor-pointer"
            />
          </div>

          {/* Save Button */}
          <button
            type="submit"
            className="w-full bg-[#5a4d3f] text-white py-3.5 rounded-2xl font-bold text-xs tracking-widest uppercase hover:bg-black transition shadow-lg mt-4 cursor-pointer"
          >
            {item ? 'SALVAR ALTERAÇÕES' : '+ ADICIONAR AO CATÁLOGO'}
          </button>
        </form>
      </div>

      {/* Media Bank Picker Modal */}
      {showMediaBank && (
        <MediaBankPicker
          title="Banco de Mídias - Catálogo"
          categoryFilter="catalog"
          onSelectMedia={(selectedUrl, selectedType) => {
            setImg(selectedUrl);
            setMediaType(selectedType);
            setShowMediaBank(false);
          }}
          onClose={() => setShowMediaBank(false)}
        />
      )}
    </div>
  );
};
