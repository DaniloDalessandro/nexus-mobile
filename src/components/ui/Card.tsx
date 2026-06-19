import { View, ViewProps } from 'react-native';
import { cn } from '@/utils/cn';
import React from 'react';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className, style, ...rest }: CardProps) {
  return (
    <View
      style={style}
      className={cn('bg-card rounded-xl border border-border p-4', className)}
      {...rest}
    >
      {children}
    </View>
  );
}
