import React, { useRef, useState } from 'react';
import { View, Text, Share, Pressable } from 'react-native';
import { Share2, Key } from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MyQuiz } from '@/types/quiz';
import { AppDialog } from '@/components/ui/AppDialog';
function Action({
  icon: Icon,
  label,
  subtitle,
  onPress,
  primaryColor,
}: {
  icon: React.ElementType;
  label: string;
  subtitle?: string;
  onPress: () => void;
  primaryColor: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center gap-3 py-3 border-b border-border"
    >
      <View className="w-10 h-10 rounded-lg bg-primary/10 items-center justify-center">
        <Icon size={20} color={primaryColor} />
      </View>
      <View className="flex-1">
        <Text className="text-base text-foreground font-medium">{label}</Text>
        {subtitle ? (
          <Text className="text-xs text-muted-foreground" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

interface Props {
  quiz: MyQuiz | null;
  visible: boolean;
  onClose: () => void;
}

export function ShareSheet({ quiz, visible, onClose }: Props) {
  const { colors } = useColorScheme();
  const ref = useRef<any>(null);
  const [noCodeDialog, setNoCodeDialog] = useState(false);

  React.useEffect(() => {
    if (visible) ref.current?.present();
    else ref.current?.dismiss();
  }, [visible]);

  if (!quiz) return null;

  const shareUrl = quiz.share_url ?? `quizzical://simulados/${quiz.id}`;

  const handleShareLink = async () => {
    try {
      await Share.share({
        title: quiz.title,
        message: `Confira o simulado "${quiz.title}":\n${shareUrl}`,
        url: shareUrl,
      });
    } catch {}
  };

  const handleShareCode = async () => {
    if (!quiz.invite_code) {
      setNoCodeDialog(true);
      return;
    }
    try {
      await Share.share({
        message: `Use o código ${quiz.invite_code} para acessar o simulado "${quiz.title}".`,
      });
    } catch {}
  };

  return (
    <>
      <BottomSheet ref={ref} title="Compartilhar Simulado" snapPoints={['40%']} onClose={onClose}>
        <View className="gap-1">
          <Action
            icon={Share2}
            label="Compartilhar link"
            subtitle="Abrir compartilhamento nativo do dispositivo"
            onPress={handleShareLink}
            primaryColor={colors.primary}
          />
          {quiz.invite_code && (
            <Action
              icon={Key}
              label="Compartilhar código de convite"
              subtitle={`Código: ${quiz.invite_code}`}
              onPress={handleShareCode}
              primaryColor={colors.primary}
            />
          )}
        </View>
      </BottomSheet>

      <AppDialog
        visible={noCodeDialog}
        title="Sem código"
        message="Este simulado não possui código de convite."
        confirmLabel="OK"
        onConfirm={() => setNoCodeDialog(false)}
      />
    </>
  );
}
