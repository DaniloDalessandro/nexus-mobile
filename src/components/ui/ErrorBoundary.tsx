import { Component, type ReactNode } from 'react';
import { View, Text, Pressable } from 'react-native';
import { AlertTriangle, RefreshCw } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onRetry?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error.message, info.componentStack);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          title={this.props.fallbackTitle ?? 'Algo deu errado'}
          message={
            this.props.fallbackMessage ??
            this.state.error?.message ??
            'Ocorreu um erro inesperado. Tente novamente.'
          }
          onRetry={this.handleRetry}
        />
      );
    }
    return this.props.children;
  }
}

function ErrorFallback({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry: () => void;
}) {
  const { colors } = useColorScheme();
  return (
    <View className="flex-1 items-center justify-center px-8 gap-5 bg-background">
      <View
        className="w-20 h-20 rounded-full items-center justify-center"
        style={{ backgroundColor: `${colors.destructive}15` }}
      >
        <AlertTriangle size={36} color={colors.destructive} />
      </View>
      <View className="gap-2 items-center">
        <Text className="text-xl font-bold text-foreground text-center">{title}</Text>
        <Text className="text-base text-muted-foreground text-center">{message}</Text>
      </View>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Tentar novamente"
        className="flex-row items-center gap-2 px-6 py-3 rounded-xl bg-primary"
      >
        <RefreshCw size={18} color={colors.primaryForeground} />
        <Text className="text-primary-foreground font-semibold">Tentar novamente</Text>
      </Pressable>
    </View>
  );
}
