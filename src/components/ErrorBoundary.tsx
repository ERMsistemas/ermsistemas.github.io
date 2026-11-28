import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocorreu um erro inesperado no portal.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="wrap" style={{ padding: '40px 18px' }}>
          <div className="widget" style={{ background: 'var(--coral-l)' }}>
            <h2>Ops! Algo saiu do previsto</h2>
            <p style={{ marginTop: 8 }}>
              Não foi possível concluir esta operação. Tente recarregar a página ou voltar ao início.
            </p>
            <div className="btns">
              <button
                type="button"
                className="btn coral sm"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                Tentar novamente
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
