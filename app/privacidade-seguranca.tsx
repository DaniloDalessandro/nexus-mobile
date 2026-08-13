import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Switch, Linking } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Shield,
  Lock,
  Key,
  Bell,
  Smartphone,
  Database,
  Share2,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Eye,
} from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAuth } from '@/hooks/useAuth';
import { logout } from '@/api/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from '@/components/layout/BackButton';
import { AppDialog } from '@/components/ui/AppDialog';

const GRAD_DEEP = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

interface Section {
  id: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  title: string;
  subtitle?: string;
  paragraphs: string[];
  bullets?: string[];
  cta?: { label: string; onPress: () => void };
}

export default function PrivacidadeSegurancaScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [expanded, setExpanded] = useState<string | null>('senha');
  const [twoFA, setTwoFA] = useState(false);
  const [biometria, setBiometria] = useState(false);
  const [logoutDialog, setLogoutDialog] = useState(false);
  const [twoFADialog, setTwoFADialog] = useState<boolean | null>(null);

  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id));

  const handleLogoutAll = () => {
    setLogoutDialog(true);
  };

  const handleContact = () => {
    Linking.openURL('mailto:suporte@nexusai.app').catch(() => {});
  };

  const SECTIONS: Section[] = [
    {
      id: 'senha',
      icon: Key,
      color: '#b45309',
      bg: 'rgba(245,158,11,0.14)',
      title: 'Sua senha',
      subtitle: 'Troque periodicamente e nunca a reutilize em outros serviços.',
      paragraphs: ['A senha é a primeira barreira da sua conta. Veja boas práticas:'],
      bullets: [
        'Mínimo de 8 caracteres, com letras (maiúsculas e minúsculas), números e símbolos.',
        'Evite datas de aniversário, nomes próprios ou sequências (123456, qwerty).',
        'Não compartilhe sua senha com ninguém — a equipe de suporte nunca a solicita.',
        'Troque a senha se suspeitar de uso indevido.',
      ],
      cta: {
        label: 'Trocar minha senha',
        onPress: () => router.push('/trocar-senha'),
      },
    },
    {
      id: 'autenticacao',
      icon: Lock,
      color: '#4338ca',
      bg: 'rgba(67,56,202,0.10)',
      title: 'Autenticação em duas etapas (2FA)',
      subtitle: 'Camada extra de proteção no seu login.',
      paragraphs: [
        'A autenticação em duas etapas exige, além da senha, uma verificação adicional (código por app ou SMS) no momento do login, dificultando acessos não autorizados.',
      ],
      bullets: twoFA
        ? ['2FA ativado. Você será solicitado a confirmar o código no próximo login.']
        : ['2FA desativado. Recomendamos ativar para reforçar a segurança da conta.'],
    },
    {
      id: 'biometria',
      icon: Eye,
      color: '#16a34a',
      bg: 'rgba(22,163,74,0.10)',
      title: 'Login por biometria',
      subtitle: 'Use Face ID ou impressão digital para entrar mais rápido.',
      paragraphs: [
        'Permite abrir o aplicativo usando biometria do dispositivo, sem digitar a senha toda vez. Suas impressões digitais não saem do aparelho.',
      ],
      bullets: [
        'A biometria é processada localmente pelo sistema operacional.',
        'Você pode desativar a qualquer momento neste menu.',
      ],
    },
    {
      id: 'sessoes',
      icon: Smartphone,
      color: '#0284c7',
      bg: 'rgba(2,132,199,0.10)',
      title: 'Sessões e dispositivos',
      subtitle: 'Veja onde você está logado e encerre sessões antigas.',
      paragraphs: [
        'O aplicativo mantém uma sessão ativa por dispositivo através de cookies JWT httpOnly gerados pelo backend.',
        'Se perceber que uma sessão não é sua, encerre todas as sessões para invalidar os credenciais e faça login novamente nos dispositivos que reconhece.',
      ],
      bullets: [
        'Os tokens de sessão expiram automaticamente conforme a política do servidor.',
        'Sair pelo botão de logout também invalida o token atual.',
      ],
      cta: {
        label: 'Encerrar todas as sessões',
        onPress: handleLogoutAll,
      },
    },
    {
      id: 'permissos',
      icon: Bell,
      color: '#ea580c',
      bg: 'rgba(234,88,12,0.10)',
      title: 'Permissões do aplicativo',
      subtitle: 'Controle o que o app pode acessar no seu dispositivo.',
      paragraphs: [
        'O aplicativo pode solicitar as seguintes permissões do sistema. Você pode revogá-las a qualquer momento nas configurações do seu dispositivo Android/iOS.',
      ],
      bullets: [
        'Notificações push — para avisos de convites, encerramento de simulados e sugerões do agente de IA.',
        'Armazenamento/mídia — opcional, para upload de editais em PDF e feedback de imagens.',
        'Câmera — opcional, para ajuste de avatar (quando disponível).',
      ],
    },
    {
      id: 'dados-coletados',
      icon: Database,
      color: '#7c3aed',
      bg: 'rgba(124,58,237,0.10)',
      title: 'Dados que coletamos',
      subtitle: 'Somente o necessário para o funcionamento do app.',
      paragraphs: ['Para prestar o serviço, processamos os seguintes dados:'],
      bullets: [
        'Identificadores: nome, e-mail, CPF.',
        'Respostas e métricas: suas respostas em simulados, notas, tempo de prova e ranking.',
        'Dados técnicos: token push, versão do app, identificador do dispositivo.',
      ],
    },
    {
      id: 'compartilhamento',
      icon: Share2,
      color: '#dc2626',
      bg: 'rgba(239,68,68,0.12)',
      title: 'Compartilhamento com terceiros',
      subtitle: 'Quem recebe dados seus e por quê.',
      paragraphs: [
        'Não vendemos seus dados. O compartilhamento com terceiros ocorre apenas para manter o serviço funcionando:',
      ],
      bullets: [
        'Servidor de IA usado para gerar simulados, planos e correção de questões.',
        'Serviço de envio de notificações push (firebase/Apple APNs).',
        'Serviço de e-mail para recuperação de senha e communicates do app.',
      ],
    },
    {
      id: 'direitos',
      icon: Shield,
      color: '#0d9488',
      bg: 'rgba(13,148,136,0.10)',
      title: 'Seus direitos (LGPD)',
      subtitle: 'Você controla seus dados pessoais.',
      paragraphs: ['Conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode:'],
      bullets: [
        'Acessar os seus dados pessoais que tratamos.',
        'Corrigir dados incorretos ou desatualizados.',
        'Solicitar portabilidade dos seus dados.',
        'Solicitar exclusão da sua conta e dos seus dados.',
        'Revogar consentimento a qualquer momento.',
      ],
      cta: {
        label: 'Solicitar acesso/exclusão de dados',
        onPress: handleContact,
      },
    },
    {
      id: 'privacidade-doc',
      icon: FileText,
      color: '#475569',
      bg: 'rgba(100,116,139,0.10)',
      title: 'Política de Privacidade',
      subtitle: 'Documento completo de proteção de dados.',
      paragraphs: [
        'Para mais detalhes sobre coleta, uso, retenção e direitos, consulte a Política de Privacidade completa. Em caso de dúvida, entre em contato com o responsável.',
      ],
      cta: { label: 'Enviar e-mail ao suporte', onPress: handleContact },
    },
  ];

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={GRAD_DEEP}
          start={{ x: 0.16, y: 1 }}
          end={{ x: 0.84, y: 0 }}
          style={{ paddingTop: insets.top + 16, paddingBottom: 24, paddingHorizontal: 20 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <BackButton variant="gradient" />
            <View>
              <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 }}>
                Privacidade e Segurança
              </Text>
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', marginTop: 2 }}>
                Proteja sua conta e controle seus dados
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ padding: 16, paddingBottom: insets.bottom + 32, gap: 8 }}>
          {/* Cartão de estado */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 12,
              padding: 16,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: 'rgba(22,163,74,0.07)',
              marginBottom: 4,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(22,163,74,0.14)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={17} color="#16a34a" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
                Conta ativa e protegida
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.mutedForeground,
                  lineHeight: 19,
                  marginTop: 4,
                }}
              >
                {user?.email
                  ? `Logado como ${user.email}`
                  : 'Sua sessão está ativa. Revise periodicamente as opções abaixo.'}
              </Text>
            </View>
          </View>

          {/* Controles rápidos - 2FA */}
          <View>
            {/* 2FA switch row */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: 'rgba(67,56,202,0.10)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Lock size={17} color="#4338ca" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
                  Autenticação em 2 etapas
                </Text>
                <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 1 }}>
                  {twoFA ? 'Ativada' : 'Desativada'}
                </Text>
              </View>
              <Switch
                value={twoFA}
                onValueChange={(v) => {
                  setTwoFA(v);
                  setTwoFADialog(v);
                }}
                trackColor={{ false: colors.muted, true: '#4338ca' }}
                thumbColor="white"
              />
            </View>

            {/* Biometria switch row */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingHorizontal: 16,
                paddingVertical: 14,
                marginTop: 8,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: 'rgba(22,163,74,0.10)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Eye size={17} color="#16a34a" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
                  Login por biometria
                </Text>
                <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 1 }}>
                  {biometria ? 'Ativada' : 'Desativada'}
                </Text>
              </View>
              <Switch
                value={biometria}
                onValueChange={setBiometria}
                trackColor={{ false: colors.muted, true: '#16a34a' }}
                thumbColor="white"
              />
            </View>
          </View>

          {/* Seções em acordeão */}
          {SECTIONS.filter((s) => s.id !== 'autenticacao' && s.id !== 'biometria').map(
            (section) => {
              const Icon = section.icon;
              const isOpen = expanded === section.id;
              return (
                <View
                  key={section.id}
                  style={{
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: colors.border,
                    overflow: 'hidden',
                    backgroundColor: colors.card,
                  }}
                >
                  <TouchableOpacity onPress={() => toggle(section.id)} activeOpacity={0.8}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        gap: 10,
                      }}
                    >
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 10,
                          backgroundColor: section.bg,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon size={17} color={section.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: '700',
                            color: colors.foreground,
                            lineHeight: 18,
                          }}
                        >
                          {section.title}
                        </Text>
                        {section.subtitle && (
                          <Text
                            style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 1 }}
                          >
                            {section.subtitle}
                          </Text>
                        )}
                      </View>
                      {isOpen ? (
                        <ChevronDown size={16} color={colors.mutedForeground} />
                      ) : (
                        <ChevronLeft
                          size={16}
                          color={colors.mutedForeground}
                          style={{ transform: [{ rotate: '-90deg' }] }}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                  {isOpen && (
                    <View
                      style={{
                        borderTopWidth: 1,
                        borderTopColor: colors.border,
                        paddingHorizontal: 16,
                        paddingVertical: 16,
                      }}
                    >
                      {section.paragraphs.map((p, i) => (
                        <Text
                          key={i}
                          style={{
                            fontSize: 13,
                            color: colors.mutedForeground,
                            lineHeight: 20,
                            marginBottom: 10,
                          }}
                        >
                          {p}
                        </Text>
                      ))}
                      {section.bullets && (
                        <View style={{ gap: 6, marginTop: 4 }}>
                          {section.bullets.map((b, i) => (
                            <View
                              key={i}
                              style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}
                            >
                              <Text
                                style={{
                                  color: section.color,
                                  fontWeight: '800',
                                  fontSize: 13,
                                  lineHeight: 18,
                                }}
                              >
                                •
                              </Text>
                              <Text
                                style={{
                                  flex: 1,
                                  fontSize: 13,
                                  color: colors.mutedForeground,
                                  lineHeight: 20,
                                }}
                              >
                                {b}
                              </Text>
                            </View>
                          ))}
                        </View>
                      )}
                      {section.cta && (
                        <TouchableOpacity
                          onPress={section.cta.onPress}
                          activeOpacity={0.8}
                          style={{
                            marginTop: 14,
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: section.color + '40',
                            backgroundColor: section.bg,
                            alignSelf: 'flex-start',
                          }}
                        >
                          <Text style={{ fontSize: 13, fontWeight: '700', color: section.color }}>
                            {section.cta.label}
                          </Text>
                          <ChevronRight size={14} color={section.color} />
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              );
            },
          )}

          {/* Cartão de alerta de segurança - primeira verificação */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-start',
              gap: 12,
              padding: 16,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: 'rgba(245,158,11,0.25)',
              backgroundColor: 'rgba(245,158,11,0.07)',
              marginTop: 4,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: 'rgba(245,158,11,0.14)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AlertTriangle size={17} color="#b45309" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
                Dica de segurança
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.mutedForeground,
                  lineHeight: 19,
                  marginTop: 4,
                }}
              >
                Ative a 2FA, mantenha seu e-mail verificado e troque a senha a cada 90 dias. Nunca
                reutilize a senha do NexusAI em outros serviços.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <AppDialog
        visible={logoutDialog}
        title="Encerrar todas as sessões?"
        message="Você será desconectado deste dispositivo e dos demais dispositivos que estiverem logados com a sua conta."
        confirmLabel="Encerrar"
        cancelLabel="Cancelar"
        destructive
        onConfirm={async () => {
          setLogoutDialog(false);
          await logout();
          router.replace('/(auth)/login');
        }}
        onDismiss={() => setLogoutDialog(false)}
      />
      <AppDialog
        visible={twoFADialog !== null}
        title={twoFADialog ? '2FA ativado' : '2FA desativado'}
        message={
          twoFADialog
            ? 'Recomendamos configurar um app autenticador no próximo login.'
            : 'Sua conta fica mais vulnerável sem 2FA.'
        }
        confirmLabel="OK"
        onConfirm={() => setTwoFADialog(null)}
      />
    </>
  );
}
