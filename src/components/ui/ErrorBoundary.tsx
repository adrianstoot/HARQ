import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  scope?: string;
  lang?: string;
  onHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Error inesperado',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[HARQ ErrorBoundary${this.props.scope ? `:${this.props.scope}` : ''}]`, error, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  private handleHome = () => {
    this.setState({ hasError: false, message: '' });
    if (this.props.onHome) {
      this.props.onHome();
    } else {
      window.location.hash = '#/globo';
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    const en = this.props.lang === 'en';
    return (
      <div
        role="alert"
        style={{
          minHeight: '100%',
          height: '100%',
          width: '100%',
          display: 'grid',
          placeItems: 'center',
          padding: '24px',
          background: '#090a0c',
          color: '#eae3d2',
          fontFamily: "'Manrope', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            padding: '28px',
            borderRadius: '18px',
            border: '1px solid rgba(228, 197, 135, 0.34)',
            background: 'rgba(14, 17, 22, 0.92)',
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
          }}
        >
          <p
            style={{
              margin: '0 0 8px',
              fontSize: '10px',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#e4c587',
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          >
            {en ? 'HARQ · RECOVERY MODE' : 'HARQ · MODO RECUPERACIÓN'}
          </p>
          <h2 style={{ margin: '0 0 10px', fontSize: '20px', fontWeight: 500 }}>
            {en ? 'This view could not be rendered' : 'No se pudo cargar esta vista'}
          </h2>
          <p style={{ margin: '0 0 20px', fontSize: '13px', lineHeight: 1.55, color: 'rgba(234,227,210,0.74)' }}>
            {this.state.message}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              onClick={this.handleRetry}
              style={{
                padding: '9px 18px',
                borderRadius: '9999px',
                border: '1px solid rgba(228, 197, 135, 0.72)',
                background: 'rgba(228, 197, 135, 0.16)',
                color: '#fff6de',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {en ? 'Retry' : 'Reintentar'}
            </button>
            <button
              type="button"
              onClick={this.handleHome}
              style={{
                padding: '9px 18px',
                borderRadius: '9999px',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#eae3d2',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {en ? 'Back to Globe' : 'Volver al Globo'}
            </button>
          </div>
        </div>
      </div>
    );
  }
}
