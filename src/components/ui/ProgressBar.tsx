import { View } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/utils/cn';
import React from 'react';

interface ProgressBarProps {
  progress: number;
  className?: string;
  color?: string;
}

export function ProgressBar({ progress, className, color }: ProgressBarProps) {
  const { colors } = useColorScheme();
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <View
      className={cn('h-2 rounded-full bg-muted overflow-hidden', className)}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          backgroundColor: color ?? colors.primary,
          height: '100%',
        }}
        className="rounded-full"
      />
    </View>
  );
}
