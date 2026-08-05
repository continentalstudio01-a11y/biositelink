import React, { ReactNode } from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  // @ts-ignore
  public props: Props;
  // @ts-ignore
  public state: State;

  constructor(props: Props) {
    super(props);
    this.props = props;
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught Error in React Application:', error, errorInfo);
  }

  private handleReset = () => {
    try {
      localStorage.clear();
    } catch (e) {}
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f7f3f0] flex items-center justify-center p-4 font-sans text-[#5a4d3f]">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full border border-[#ede4dc] shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            
            <h2 className="text-xl font-bold font-serif">
              Ocorreu um Erro de Carregamento
            </h2>

            <p className="text-xs text-gray-500 leading-relaxed">
              Ocorreu uma falha temporária no navegador ou os dados salvos em cache precisam ser reiniciados.
            </p>

            {this.state.error && (
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 font-mono text-[10px] text-left text-red-700 max-h-24 overflow-y-auto">
                {this.state.error.message || 'Erro desconhecido'}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="w-full py-3 bg-[#5a4d3f] hover:bg-black text-white rounded-xl text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <RotateCcw className="w-4 h-4 text-[#bca38a]" />
              <span>Restaurar Sistema & Recarregar</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
