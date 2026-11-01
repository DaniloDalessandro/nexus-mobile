import { Pressable, PressableProps } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';

interface BackButtonProps extends Omit<PressableProps, 'onPress'> {
  /**
   * Variante visual:
   * - `gradient`  → sobre header em gradiente (fundo branco translúcido)
   * - `solid`     → sobre fundo sólido (card/lista) com a cor primária
   * - `light`     → sobre fundo claro/branco (ícone escuro)
   * - `dark`      → sobre fundo escuro (ícone branco)
   */
  variant?: 'gradient' | 'solid' | 'light' | 'dark';
  /**
   * Override da ação de voltar.
   * Se não informado, usa `goBackSafe()` (router.back com fallback).
   */
  onPress?: () => void;
  /**
   * Rota de fallback caso não haja histórico para voltar
   * (ex.: tela acessada via deep link ou replace).
   * Defaults: '/(tabs)' para usuários autenticados.
   */
  fallbackHref?: string;
  /** Tamanho do ícone */
  size?: number;
}

/**
 * Volta para a tela anterior quando há histórico; caso contrário,
 * faz replace para uma rota de fallback. Evita o bug de "back não volta"
 * em telas acessadas via deep link ou após router.replace.
 */
export function goBackSafe(fallbackHref: string = '/(tabs)') {
  if (router.canGoBack?.()) {
    router.back();
  } else {
    router.replace(fallbackHref as any);
  }
}

/**
 * Botão Voltar padronizado do app Telmi.
 * Mesmas dimensões (38x38, radius 11), ícone ChevronLeft e estados de toque
 * em todas as variantes. Usar sempre que houver header com ação de voltar.
 */
export function BackButton({
  variant = 'gradient',
  onPress,
  fallbackHref = '/(tabs)',
  size = 22,
  ...rest
}: BackButtonProps) {
  const isLight = variant === 'light';

  const bgStyle = (() => {
    switch (variant) {
      case 'gradient':
        return {
          backgroundColor: 'rgba(255,255,255,0.12)',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.22)',
        };
      case 'solid':
        return {
          backgroundColor: 'rgba(107,56,242,0.10)',
        };
      case 'dark':
        return {
          backgroundColor: 'rgba(0,0,0,0.18)',
        };
      case 'light':
        return {
          backgroundColor: 'rgba(0,0,0,0.04)',
          borderWidth: 1,
          borderColor: 'rgba(0,0,0,0.08)',
        };
    }
  })();

  return (
    <Pressable
      onPress={onPress ?? (() => goBackSafe(fallbackHref))}
      accessibilityRole="button"
      accessibilityLabel="Voltar"
      hitSlop={8}
      style={({ pressed }) => ({
        width: 38,
        height: 38,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        opacity: pressed ? 0.7 : 1,
        ...bgStyle,
      })}
      {...rest}
    >
      <ChevronLeft size={size} color={isLight ? '#0f172a' : '#fff'} strokeWidth={2.5} />
    </Pressable>
  );
}
