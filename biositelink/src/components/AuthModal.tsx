import React, { useState } from 'react';
import { Lock, KeyRound, Eye, EyeOff, ShieldCheck, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  onAuthenticate: (password: string) => boolean;
  onClose?: () => void;
  isStandalonePublicView?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onAuthenticate, isStandalonePublicView }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onAuthenticate(password);
    if (!success) {
      setError(true);
    } else {
      setError(false);
    }
  };

  return (
    <div id="auth-screen" className="fixed inset-0 z-[100] bg-[#f7f3f0] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="max-w-md w-full glass-card p-8 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] shadow-2xl text-center relative border border-[#ede4dc]">
        
        {/* Badge header */}
        <div className="w-16 h-16 mx-auto mb-6 bg-[#5a4d3f] text-[#f7f3f0] rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3">
          <Lock className="w-8 h-8 text-[#bca38a]" />
        </div>

        <h1 className="font-serif-luxury text-3xl sm:text-4xl italic text-[#5a4d3f] mb-2 font-semibold">
          Admin Login
        </h1>
        <p className="text-[10px] tracking-[3px] uppercase font-semibold text-[#5a4d3f]/60 mb-8">
          Acesso ao Dashboard BioSystem Pro
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="login-pass"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              placeholder="Senha de Acesso (Padrão: 1234)"
              className={`input-premium pr-12 text-center text-sm tracking-widest font-semibold ${
                error ? 'border-red-400 bg-red-50/50 text-red-900 focus:border-red-500' : ''
              }`}
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#5a4d3f] p-1 transition"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-100/80 border border-red-200 text-red-700 rounded-xl text-xs font-medium animate-shake">
              Senha incorreta! Tente novamente.
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#5a4d3f] text-white py-4 rounded-2xl font-bold text-xs tracking-widest uppercase hover:bg-black transition shadow-lg flex items-center justify-center gap-2 group cursor-pointer"
          >
            <span>ENTRAR NO PAINEL</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#ede4dc]/60 text-center space-y-3">
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="text-[11px] font-semibold text-[#bca38a] hover:text-[#5a4d3f] transition flex items-center justify-center gap-1 mx-auto"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Esqueceu a senha? Ver dica</span>
          </button>

          {showHint && (
            <p className="text-xs text-[#5a4d3f]/80 bg-[#f7f3f0] p-3 rounded-xl border border-[#ede4dc]">
              A senha padrão inicial configurada no sistema é: <strong className="text-[#5a4d3f] font-mono">1234</strong>
            </p>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-[#5a4d3f]/50 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Painel protegido com criptografia local</span>
          </div>
        </div>
      </div>
    </div>
  );
};
