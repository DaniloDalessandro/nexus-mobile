import { useState } from 'react';
import { Pressable, Text, View, Modal, FlatList, TouchableOpacity } from 'react-native';
import { ChevronDown, Check, X } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  label?: string;
  options: SelectOption[];
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
}

export function Select({
  label,
  options,
  value,
  onChange,
  placeholder = 'Selecione',
  error,
}: SelectProps) {
  const { colors } = useColorScheme();
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={{ gap: 6 }}>
      {label && (
        <Text style={{ fontSize: 14, fontWeight: '500', color: colors.foreground }}>{label}</Text>
      )}

      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderWidth: 1,
          borderColor: error ? colors.destructive : pressed ? colors.primary : colors.border,
          borderRadius: 8,
          paddingHorizontal: 12,
          paddingVertical: 12,
          backgroundColor: colors.background,
          gap: 8,
        })}
        accessibilityRole="button"
        accessibilityLabel={label ?? placeholder}
      >
        <Text
          style={{
            fontSize: 16,
            color: selected ? colors.foreground : colors.mutedForeground,
            flex: 1,
          }}
          numberOfLines={1}
        >
          {selected?.label ?? placeholder}
        </Text>
        <ChevronDown size={18} color={colors.mutedForeground} />
      </Pressable>

      {error && <Text style={{ fontSize: 12, color: colors.destructive }}>{error}</Text>}

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
        statusBarTranslucent
      >
        <View style={{ flex: 1 }}>
          {/* Backdrop */}
          <Pressable
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }}
            onPress={() => setOpen(false)}
          />

          {/* Sheet */}
          <View
            style={{
              backgroundColor: colors.card,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              maxHeight: '65%',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
            }}
          >
            {/* Drag handle */}
            <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 2 }}>
              <View
                style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border }}
              />
            </View>

            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.foreground }}>
                {label ?? 'Selecione uma opção'}
              </Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={10}>
                <X size={20} color={colors.mutedForeground} />
              </Pressable>
            </View>

            {/* Options list */}
            <FlatList
              data={options}
              keyExtractor={(o) => o.value}
              contentContainerStyle={{ paddingBottom: 40 }}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}
                  activeOpacity={0.7}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingHorizontal: 16,
                    paddingVertical: 15,
                    backgroundColor: item.value === value ? `${colors.primary}15` : 'transparent',
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  }}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: item.value === value }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: item.value === value ? colors.primary : colors.foreground,
                      fontWeight: item.value === value ? '600' : '400',
                      flex: 1,
                    }}
                  >
                    {item.label}
                  </Text>
                  {item.value === value && <Check size={18} color={colors.primary} />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
