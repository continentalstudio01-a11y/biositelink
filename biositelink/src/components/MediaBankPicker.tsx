import React, { useState, useEffect } from 'react';
import { MediaItem } from '../types';
import { 
  getAllMediaFromDB, 
  saveMediaToDB, 
  deleteMediaFromDB, 
  fileToDataUrl, 
  formatBytes 
} from '../utils/mediaDb';
import { 
  X, 
  Upload, 
  Plus, 
  Trash2, 
  Film, 
  Image as ImageIcon, 
  Check, 
  Sparkles, 
  FolderPlus, 
  Link as LinkIcon, 
  Video, 
  Play,
  HardDrive
} from 'lucide-react';

interface MediaBankPickerProps {
  title?: string;
  categoryFilter?: 'cover' | 'avatar' | 'catalog' | 'all';
  onSelectMedia: (url: string, type: 'image' | 'video') => void;
  onClose: () => void;
}

export const MediaBankPicker: React.FC<MediaBankPickerProps> = ({
  title = 'Banco de Mídias (Fotos & Vídeos)',
  categoryFilter = 'all',
  onSelectMedia,
  onClose,
}) => {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'image' | 'video'>('all');
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  
  // Custom URL Tab
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>('');
  const [customUrl, setCustomUrl] = useState<string>('');
  const [customType, setCustomType] = useState<'image' | 'video'>('image');

  // Load media items from IndexedDB
  useEffect(() => {
    loadMedia();
  }, []);

  const loadMedia = async () => {
    setLoading(true);
    try {
      const items = await getAllMediaFromDB();
      setMediaList(items);
    } catch (e) {
      console.error('Error loading media', e);
    } finally {
      setLoading(false);
    }
  };

  // Handle direct file upload from phone or PC
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress('Processando e salvando arquivo no banco de dados...');

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isVideo = file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|mov|mkv)$/i) !== null;
        const dataUrl = await fileToDataUrl(file);

        let cat: 'cover' | 'avatar' | 'catalog' | 'general' = 'general';
        if (categoryFilter === 'cover' || categoryFilter === 'avatar' || categoryFilter === 'catalog') {
          cat = categoryFilter;
        }

        const newMedia: MediaItem = {
          id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          name: file.name.replace(/\.[^/.]+$/, ''),
          url: dataUrl,
          type: isVideo ? 'video' : 'image',
          category: cat,
          createdAt: new Date().toISOString(),
          fileSize: formatBytes(file.size),
        };

        await saveMediaToDB(newMedia);
      }

      await loadMedia();
      setUploadProgress('✓ Mídia salva no Banco de Dados com sucesso!');
      setTimeout(() => setUploadProgress(''), 3000);
    } catch (err) {
      alert('Erro ao carregar o arquivo. Verifique o tamanho ou formato.');
      console.error(err);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  // Add Custom Web Link URL into DB
  const handleAddCustomUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;

    const isVideo = customType === 'video' || customUrl.match(/\.(mp4|webm|mov|m3u8)$/i) !== null;

    let cat: 'cover' | 'avatar' | 'catalog' | 'general' = 'general';
    if (categoryFilter === 'cover' || categoryFilter === 'avatar' || categoryFilter === 'catalog') {
      cat = categoryFilter;
    }

    const newMedia: MediaItem = {
      id: `media-${Date.now()}`,
      name: customName.trim() || (isVideo ? 'Vídeo Link Web' : 'Foto Link Web'),
      url: customUrl.trim(),
      type: isVideo ? 'video' : 'image',
      category: cat,
      createdAt: new Date().toISOString(),
      fileSize: 'Link Web',
    };

    await saveMediaToDB(newMedia);
    await loadMedia();
    setCustomUrl('');
    setCustomName('');
    setShowUrlInput(false);
  };

  // Delete media item from DB
  const handleDeleteMedia = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Tem certeza que deseja apagar esta foto/vídeo do Banco de Mídias?')) {
      await deleteMediaFromDB(id);
      await loadMedia();
    }
  };

  // Filter items
  const filteredList = mediaList.filter((m) => {
    if (activeFilter !== 'all' && m.type !== activeFilter) return false;
    if (categoryFilter !== 'all' && m.category !== categoryFilter && m.category !== 'general') return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-[150] bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto font-sans-luxury">
      <div className="bg-[#f7f3f0] text-[#5a4d3f] max-w-2xl w-full rounded-[2.5rem] p-5 sm:p-8 shadow-2xl relative border border-[#ede4dc] max-h-[92vh] flex flex-col my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#ede4dc]">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#5a4d3f] text-[#f7f3f0] flex items-center justify-center">
                <HardDrive className="w-4 h-4 text-[#bca38a]" />
              </div>
              <h2 className="font-serif-luxury text-xl sm:text-2xl font-bold italic">
                {title}
              </h2>
            </div>
            <p className="text-[10px] tracking-widest uppercase opacity-60 mt-0.5">
              Banco de dados local de fotos e vídeos para capas, logos e produtos
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-[#5a4d3f] p-2 rounded-full hover:bg-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Direct Action Buttons */}
        <div className="my-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* FILE UPLOAD BUTTON */}
            <label className="relative flex items-center justify-center gap-2 py-4 px-4 bg-[#5a4d3f] text-white rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-black transition shadow-lg cursor-pointer transform active:scale-95 text-center">
              <Upload className="w-4 h-4 text-[#bca38a] shrink-0" />
              <span>+ ENVIAR DO CELULAR / COMPUTADOR</span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {/* ADD URL LINK BUTTON */}
            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="flex items-center justify-center gap-2 py-4 px-4 bg-white text-[#5a4d3f] border border-[#ede4dc] rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-[#fdfaf7] transition shadow-xs cursor-pointer"
            >
              <LinkIcon className="w-4 h-4 text-[#bca38a]" />
              <span>{showUrlInput ? 'Fechar Link Web' : '+ ADICIONAR LINK WEB / MP4'}</span>
            </button>
          </div>

          {/* Upload Progress Status */}
          {uploadProgress && (
            <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold text-center border border-emerald-200 animate-pulse">
              {uploadProgress}
            </div>
          )}

          {/* Form for custom web link */}
          {showUrlInput && (
            <form onSubmit={handleAddCustomUrl} className="p-4 bg-white rounded-2xl border border-[#ede4dc] space-y-3 animate-fade-in shadow-inner">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5a4d3f]">
                Cadastrar Link de Imagem ou Vídeo Externa
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Nome/Título do Arquivo"
                  className="input-premium text-xs"
                />

                <select
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value as 'image' | 'video')}
                  className="input-premium text-xs font-semibold bg-white"
                >
                  <option value="image">Tipo: 📸 Foto (Imagem)</option>
                  <option value="video">Tipo: 🎥 Vídeo (MP4, WebM)</option>
                </select>
              </div>

              <input
                type="url"
                required
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://exemplo.com/video.mp4 ou foto.jpg"
                className="input-premium text-xs font-mono"
              />

              <button
                type="submit"
                className="w-full bg-[#5a4d3f] text-white py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-black transition"
              >
                SALVAR NO BANCO DE MÍDIAS
              </button>
            </form>
          )}
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#ede4dc]">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
            Filtrar Mídias Salvas:
          </span>

          <div className="flex items-center gap-1.5">
            {[
              { id: 'all', label: 'Todas', icon: Sparkles },
              { id: 'image', label: '📸 Fotos', icon: ImageIcon },
              { id: 'video', label: '🎥 Vídeos', icon: Film },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveFilter(f.id as 'all' | 'image' | 'video')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wider uppercase transition cursor-pointer ${
                  activeFilter === f.id
                    ? 'bg-[#5a4d3f] text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-[#ede4dc] hover:bg-[#fdfaf7]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Media Grid */}
        <div className="flex-1 overflow-y-auto min-h-[220px] max-h-[380px] pr-1 no-scrollbar">
          {loading ? (
            <div className="py-12 text-center text-xs opacity-60">
              Carregando banco de dados de mídias...
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-12 text-center bg-white rounded-2xl border border-dashed border-[#ede4dc] p-6 space-y-2">
              <Film className="w-8 h-8 text-gray-300 mx-auto" />
              <p className="text-xs font-bold text-gray-600">
                Nenhuma foto ou vídeo encontrado neste filtro.
              </p>
              <p className="text-[10px] text-gray-400">
                Clique no botão acima para enviar fotos ou vídeos do seu celular/PC!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredList.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectMedia(item.url, item.type)}
                  className="group relative bg-white rounded-2xl overflow-hidden border border-[#ede4dc] shadow-sm hover:border-[#5a4d3f] hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                >
                  {/* Media Visual Preview */}
                  <div className="relative h-28 w-full bg-gray-900 overflow-hidden flex items-center justify-center">
                    {item.type === 'video' ? (
                      <div className="relative w-full h-full">
                        <video
                          src={item.url}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <div className="w-8 h-8 rounded-full bg-white/90 text-[#5a4d3f] flex items-center justify-center shadow-lg transform group-hover:scale-110 transition">
                            <Play className="w-4 h-4 ml-0.5 fill-current" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=400';
                        }}
                      />
                    )}

                    {/* Type Badge */}
                    <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[8px] font-bold uppercase tracking-wider backdrop-blur-md text-white ${
                      item.type === 'video' ? 'bg-purple-600/90' : 'bg-emerald-600/90'
                    }`}>
                      {item.type === 'video' ? '🎥 Vídeo' : '📸 Foto'}
                    </span>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteMedia(item.id, e)}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-red-600 text-white rounded-lg transition opacity-0 group-hover:opacity-100 z-10"
                      title="Apagar do Banco"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Info Footer */}
                  <div className="p-2.5 bg-white">
                    <h5 className="text-[10px] font-bold text-[#5a4d3f] truncate leading-tight uppercase">
                      {item.name}
                    </h5>
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-100 text-[9px] text-gray-400">
                      <span>{item.fileSize || 'HD'}</span>
                      <span className="text-[#bca38a] font-bold group-hover:underline flex items-center gap-0.5">
                        <Check className="w-3 h-3" /> Usar
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer Note */}
        <div className="mt-4 pt-3 border-t border-[#ede4dc] text-center text-[10px] opacity-60 text-[#5a4d3f]">
          🔒 Todas as mídias ficam armazenadas de forma privada no seu banco de dados local.
        </div>
      </div>
    </div>
  );
};
