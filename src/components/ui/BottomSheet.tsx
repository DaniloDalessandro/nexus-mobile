import { BottomSheetModal, BottomSheetModalProvider, BottomSheetView } from '@gorhom/bottom-sheet';
import { useCallback, forwardRef } from 'react';
import { View, Text, Pressable } from 'react-native';
import { X } from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/utils/cn';

interface BottomSheetProps {
  children: React.ReactNode;
  title?: string;
  snapPoints?: string[];
  onClose?: () => void;
  className?: string;
}

export const BottomSheet = forwardRef<BottomSheetModal, BottomSheetProps>(
  ({ children, title, snapPoints = ['50%'], onClose, className }, ref) => {
    const { colors } = useColorScheme();

    const renderHandle = useCallback(() => {
      return (
        <View className="items-center py-2">
          <View className="w-10 h-1.5 rounded-full bg-muted-foreground/40" />
        </View>
      );
    }, []);

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        enableDynamicSizing={false}
        backgroundComponent={(props) => (
          <View
            {...props}
            style={[props.style, { backgroundColor: colors.card }]}
            className="rounded-t-2xl"
          />
        )}
        handleComponent={renderHandle}
      >
        <BottomSheetView className="px-4 pb-6 flex-1">
          {(title || onClose) && (
            <View className="flex-row items-center justify-between mb-3">
              {title ? (
                <Text
                  className="text-lg font-semibold text-foreground flex-1 mr-2"
                  numberOfLines={2}
                >
                  {title}
                </Text>
              ) : (
                <View className="flex-1" />
              )}
              {onClose && (
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Fechar"
                  className="p-1"
                >
                  <X size={22} color={colors.foreground} />
                </Pressable>
              )}
            </View>
          )}
          <View className={cn('flex-1', className)}>{children}</View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);

BottomSheet.displayName = 'BottomSheet';

export { BottomSheetModalProvider };
