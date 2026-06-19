import { View } from 'react-native';
import { cn } from '@/utils/cn';

interface SeparatorProps {
  className?: string;
}

export function Separator({ className }: SeparatorProps) {
  return <View className={cn('h-px bg-border w-full', className)} />;
}
