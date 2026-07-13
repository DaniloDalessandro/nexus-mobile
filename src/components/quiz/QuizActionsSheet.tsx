import { useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import {
  Info,
  Pencil,
  Trophy,
  Users,
  Share2,
  Trash2,
  Play,
  XCircle,
  Brain,
} from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useColorScheme } from '@/hooks/useColorScheme';
import { MyQuiz } from '@/types/quiz';
import { SimuladosAPI } from '@/api/simulados';
import { toastSuccess, toastError } from '@/components/ui/Toast';
import { ShareSheet } from './ShareSheet';
import React from 'react';

interface Props {
  quiz: MyQuiz | null;
  visible: boolean;
  onClose: () => void;
  onMutate?: () => void;
}

export function QuizActionsSheet({ quiz, visible, onClose, onMutate }: Props) {
  const { colors } = useColorScheme();
  const ref = useRef<any>(null);
  const [shareVisible, setShareVisible] = useState(false);

  React.useEffect(() => {
    if (visible) ref.current?.present();
    else ref.current?.dismiss();
  }, [visible]);

  if (!quiz) return null;

  const isOwner = quiz.origin === 'mine';

  const goTo = (path: string) => {
    ref.current?.dismiss();
    onClose();
    router.push(path as any);
  };

  const handleRemove = async () => {
    try {
      await SimuladosAPI.removeIncorporated(quiz.id);
      toastSuccess('Removido', 'Simulado removido dos seus');
      onMutate?.();
      onClose();
    } catch (err: any) {
      toastError('Erro', err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await SimuladosAPI.delete(quiz.id);
      toastSuccess('Excluído', 'Simulado excluído');
      onMutate?.();
      onClose();
    } catch (err: any) {
      toastError('Erro', err.message);
    }
  };

  const Action = ({
    icon: Icon,
    label,
    color,
    onPress,
  }: {
    icon: React.ElementType;
    label: string;
    color?: string;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="flex-row items-center gap-3 py-3 border-b border-border"
    >
      <Icon size={20} color={color ?? colors.foreground} />
      <Text className="text-base text-foreground flex-1">{label}</Text>
    </Pressable>
  );

  return (
    <>
      <ShareSheet
        quiz={quiz}
        visible={shareVisible}
        onClose={() => { setShareVisible(false); onClose(); }}
      />
    <BottomSheet
        ref={ref}
        title={quiz.title}
        snapPoints={['55%']}
        onClose={onClose}
      >
        <View className="gap-1">
          <Action
            icon={Play}
            label="Participar"
            color={colors.primary}
            onPress={() => goTo(`/simulados/${quiz.id}/participar`)}
          />
          <Action
            icon={Info}
            label="Ver informações"
            onPress={() => goTo(`/simulados/${quiz.id}/informacoes`)}
          />
          <Action
            icon={Trophy}
            label="Ver ranking"
            onPress={() => goTo(`/simulados/${quiz.id}/ranking`)}
          />

          {quiz.my_last_participation && (
            <Action
              icon={Brain}
              label="Análise de Desempenho com IA"
              color="hsl(272, 62%, 44%)"
              onPress={() => goTo(`/simulados/${quiz.id}/feedback`)}
            />
          )}

          {isOwner && (
            <>
              <Action
                icon={Pencil}
                label="Editar"
                onPress={() => goTo(`/simulados/${quiz.id}/editar`)}
              />
              <Action
                icon={Users}
                label="Convites"
                onPress={() => goTo(`/simulados/${quiz.id}/convites`)}
              />
            </>
          )}

          <Action
            icon={Share2}
            label="Compartilhar"
            onPress={() => {
              ref.current?.dismiss();
              setTimeout(() => setShareVisible(true), 300);
            }}
          />

          {!isOwner && (
            <Action
              icon={XCircle}
              label="Remover dos Meus Simulados"
              color={colors.destructive}
              onPress={handleRemove}
            />
          )}

          {isOwner && (
            <Action
              icon={Trash2}
              label="Excluir simulado"
              color={colors.destructive}
              onPress={handleDelete}
            />
          )}
        </View>
      </BottomSheet>
    </>
  );
}
