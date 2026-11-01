import React from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColorScheme } from '@/hooks/useColorScheme';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { FreePlanBanner } from '@/components/layout/FreePlanBanner';

const BRAND = '#6b38f2';
const INACTIVE = '#64748b';

type TabOptions = {
  title?: string;
  tabBarLabel?:
    | string
    | ((props: {
        focused: boolean;
        color: string;
        position: 'below-icon' | 'beside-icon';
      }) => React.ReactNode);
  tabBarIcon?: (props: { focused: boolean; color: string; size: number }) => React.ReactNode;
  tabBarBadge?: string | number | false | null | undefined;
  tabBarAccessibilityLabel?: string;
};

const FALLBACK_LABELS: Record<string, string> = {
  index: 'Início',
  disponiveis: 'Convites',
  simulados: 'Simulados',
  quizes: 'Quizes',
  menu: 'Menu',
};

const VISIBLE_TABS = new Set(['index', 'disponiveis', 'simulados', 'quizes', 'menu']);

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();

  const paddingBottom = Math.max(insets.bottom, 26);

  return (
    <View>
      <FreePlanBanner />
      <View
        style={{
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingHorizontal: 4,
          paddingTop: 8,
          paddingBottom,
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'flex-start',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        {state.routes.map((route, index) => {
          if (!VISIBLE_TABS.has(route.name)) return null;

          const isFocused = state.index === index;
          const options = descriptors[route.key].options as unknown as TabOptions;
          const color = isFocused ? BRAND : INACTIVE;
          const label =
            (typeof options.tabBarLabel === 'string' ? options.tabBarLabel : undefined) ??
            options.title ??
            FALLBACK_LABELS[route.name] ??
            route.name;
          const badge = options.tabBarBadge;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name as never);
            }
          };

          const onLongPress = () => {
            navigation.emit({ type: 'tabLongPress', target: route.key });
          };

          const showBadge =
            badge !== null && badge !== undefined && badge !== false && badge !== '';

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              android_ripple={{
                color: Platform.select({ android: colors.muted, default: 'transparent' }),
              }}
              style={{
                flex: 1,
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                paddingVertical: 6,
                position: 'relative',
              }}
            >
              <View
                style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}
              >
                {options.tabBarIcon
                  ? options.tabBarIcon({ focused: isFocused, color, size: 22 })
                  : null}
                {showBadge ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: -2,
                      right: -6,
                      minWidth: 16,
                      height: 16,
                      paddingHorizontal: 3,
                      borderRadius: 8,
                      backgroundColor: colors.destructive,
                      borderWidth: 1.5,
                      borderColor: colors.card,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#fff',
                        fontSize: 9,
                        fontWeight: '700',
                        lineHeight: 12,
                        includeFontPadding: false,
                        textAlign: 'center',
                      }}
                    >
                      {typeof badge === 'number' && badge > 99 ? '99+' : badge}
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text
                style={{ fontSize: 10, fontWeight: '600', color, includeFontPadding: false }}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
