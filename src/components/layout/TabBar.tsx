import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/utils/cn';
import React from 'react';

interface TabItem {
  key: string;
  title: string;
  icon: React.ReactNode;
  badge?: number | string;
}

interface TabBarProps {
  tabs: TabItem[];
  activeTab: string;
  onTabPress: (key: string) => void;
  className?: string;
}

export function TabBar({ tabs, activeTab, onTabPress, className }: TabBarProps) {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{ paddingBottom: insets.bottom || 8 }}
      className={cn(
        'flex-row items-center px-2 pt-2 border-t border-border',
        className,
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeTab;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            className="flex-1 items-center justify-center py-2 gap-1"
          >
            <View className="relative">
              {tab.icon}
              {tab.badge != null && (
                <View className="absolute -top-1 -right-3 min-w-[18px] h-[18px] rounded-full bg-destructive items-center justify-center px-1">
                  <Text className="text-[10px] font-bold text-white">
                    {typeof tab.badge === 'number' && tab.badge > 99 ? '99+' : tab.badge}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{ color: isActive ? colors.primary : colors.mutedForeground }}
              className={cn('text-xs', isActive && 'font-semibold')}
            >
              {tab.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
