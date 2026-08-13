import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ChevronLeft,
  ChevronDown,
  FileText,
  Shield,
  User,
  Brain,
  Bell,
  AlertTriangle,
  Mail,
} from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from '@/components/layout/BackButton';

const GRAD_DEEP = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

interface TermSection {
  id: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  title: string;
  updatedAt?: string;
  paragraphs: string[];
  bullets?: string[];
}

const SECTIONS: TermSection[] = [
  {
    id: 'aceitacao',
    icon: FileText,
    color: '#4338ca',
    bg: 'rgba(67,56,202,0.10)',
    title: '1. Aceitação dos Termos',
    paragraphs: [
      'Estes Termos de Uso ("Termos") regulam o acesso e a utilização do aplicativo NexusAI ("Aplicativo"), fornecido pela equipe responsável ("nós", "Equipe").',
      'Ao criar uma conta, acessar ou utilizar o Aplicativo, você ("Usuário") concorda integralmente com estes Termos. Caso discorde de qualquer cláusula, não utilize o Aplicativo.',
      'O uso por menores de 18 anos exige autorização dos responsáveis legais.',
    ],
  },
  {
    id: 'cadastro',
    icon: User,
    color: '#16a34a',
    bg: 'rgba(22,163,74,0.10)',
    title: '2. Cadastro e Conta de Usuário',
    paragraphs: [
      'Para utilizar os recursos do Aplicativo é necessário criar uma conta informando nome, e-mail, CPF e senha válidos.',
      'Você se responsabiliza pela veracidade dos dados cadastrais e pela guarda da sua senha. Qualquer atividade realizada com sua conta será considerada de sua autoria.',
      'É proibido ceder, emprestar ou transferir sua conta a terceiros.',
    ],
    bullets: [
      'Mantenha seus dados atualizados.',
      'Comunique imediatamente o uso indevido da sua conta.',
      'A Equipe poderá inativar contas com dados inconsistentes.',
    ],
  },
  {
    id: 'uso',
    icon: Brain,
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.10)',
    title: '3. Uso Permitido',
    paragraphs: [
      'O Aplicativo destina-se a estudos, criação e participação em simulados, planos de estudo e interação com a inteligência artificial voltada a concursos.',
      'Você se compromete a não utilizar o Aplicativo para fins ilícitos, fraudulentos, discriminatórios ou que violem direitos de terceiros.',
    ],
    bullets: [
      'Não tentar burlar tempo limite das provas.',
      'Não reproduzir ou distribuir questões protegidas por direitos autorais.',
      'Não utilizar robôs, scripts ou automatizações não autorizadas.',
      'Não coletar dados de outros Usuários sem consentimento.',
    ],
  },
  {
    id: 'ia',
    icon: Brain,
    color: '#ca8a04',
    bg: 'rgba(202,138,4,0.10)',
    title: '4. Uso da Inteligência Artificial',
    paragraphs: [
      'O Aplicativo oferece geração de simulados, planos de estudo e correção automática via IA. Os resultados são sugestões geradas por um modelo estatístico e podem conter erros.',
      'A IA não substitui a revisão humana. Sempre confira gabaritos, enunciados e conteúdos antes de confiar nas respostas.',
      'O conteúdo gerado pela IA deve ser revisto por você ou por um administrador antes de ser publicado ou utilizado em decisões de estudo.',
    ],
  },
  {
    id: 'conteudo',
    icon: Shield,
    color: '#dc2626',
    bg: 'rgba(239,68,68,0.12)',
    title: '5. Conteúdo e Propriedade',
    paragraphs: [
      'Os simulados, questões, planos e materiais produzidos pela Equipe são protegidos por estes Termos e pela legislação aplicável.',
      'Conteúdo produzido por você (simulados, planos) permanece seu, mas você concede à Equipe uma licença não exclusiva para hospedar, exibir e processar esse conteúdo dentro do Aplicativo.',
      'É proibido copiar, vender ou utilizar o conteúdo do Aplicativo fora dele sem autorização prévia.',
    ],
  },
  {
    id: 'privacidade',
    icon: Shield,
    color: '#0284c7',
    bg: 'rgba(2,132,199,0.10)',
    title: '6. Privacidade e Dados',
    paragraphs: [
      'O tratamento dos seus dados pessoais é regido pela Política de Privacidade do Aplicativo, que integra estes Termos por referência.',
      'Coletamos apenas os dados necessários ao funcionamento do Aplicativo, incluindo nome, e-mail, CPF, respostas e métricas de desempenho.',
      'Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento, conforme a LGPD (Lei nº 13.709/2018).',
    ],
  },
  {
    id: 'notificacoes',
    icon: Bell,
    color: '#ea580c',
    bg: 'rgba(234,88,12,0.10)',
    title: '7. Notificações e Comunicação',
    paragraphs: [
      'O Aplicativo envia notificações internas (sino) e, mediante autorização, notificações push no dispositivo.',
      'Você pode gerenciar as preferências de notificação nas configurações do sistema operacional e do próprio Aplicativo.',
      'Mensagens veiculadas por canais externos (como WhatsApp) seguem as regras da plataforma de origem e da Política de Privacidade.',
    ],
  },
  {
    id: 'responsabilidade',
    icon: AlertTriangle,
    color: '#b45309',
    bg: 'rgba(245,158,11,0.14)',
    title: '8. Limitação de Responsabilidade',
    paragraphs: [
      'O Aplicativo é fornecido "no estado em que se encontra". Não garantimos disponibilidade contínua, ausência de erros ou resultados específicos de aprovação em concursos.',
      'A Equipe não se responsabiliza por decisões tomadas com base em simulados, planos ou respostas geradas pela IA.',
      'Não nos responsabilizamos por eventuais indisponibilidades decorrentes de falhas de internet, dispositivo ou serviços de terceiros.',
    ],
  },
  {
    id: 'suspensao',
    icon: AlertTriangle,
    color: '#dc2626',
    bg: 'rgba(239,68,68,0.12)',
    title: '9. Suspensão e Encerramento',
    paragraphs: [
      'A Equpe poderá, a qualquer tempo, suspender ou encerrar contas que violem estes Termos, a Política de Privacidade ou a legislação aplicável.',
      'O histórico de participação é preservado para fins de auditoria mesmo após a inativação da conta.',
      'Você pode solicitar a exclusão da sua conta a qualquer momento, conforme a Política de Privacidade.',
    ],
  },
  {
    id: 'alteracoes',
    icon: FileText,
    color: '#475569',
    bg: 'rgba(100,116,139,0.10)',
    title: '10. Alterações destes Termos',
    paragraphs: [
      'Estes Termos podem ser revisados a qualquer momento. Novas versões serão publicadas dentro do Aplicativo, e a data de atualização será indicada no topo de cada seção.',
      'O uso continuado do Aplicativo após a publicação de alterações implica na aceitação tácita da nova versão.',
      'Em caso de mudanças substanciais, podemos notificá-lo dentro do Aplicativo ou por e-mail cadastrado.',
    ],
  },
  {
    id: 'contato',
    icon: Mail,
    color: '#0d9488',
    bg: 'rgba(13,148,136,0.10)',
    title: '11. Contato',
    paragraphs: [
      'Dúvidas sobre estes Termos podem ser enviadas para o e-mail de suporte do Aplicativo ou pelo canal de Ajuda no menu.',
    ],
  },
];

function Accordion({
  section,
  expanded,
  onToggle,
  colors,
}: {
  section: TermSection;
  expanded: boolean;
  onToggle: () => void;
  colors: any;
}) {
  const Icon = section.icon;
  return (
    <View
      style={{
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        backgroundColor: colors.card,
      }}
    >
      <TouchableOpacity onPress={onToggle} activeOpacity={0.8}>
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
              style={{ fontSize: 14, fontWeight: '700', color: colors.foreground, lineHeight: 18 }}
            >
              {section.title}
            </Text>
            {section.updatedAt && (
              <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 1 }}>
                Atualizado em {section.updatedAt}
              </Text>
            )}
          </View>
          {expanded ? (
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
      {expanded && (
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
                <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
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
                    style={{ flex: 1, fontSize: 13, color: colors.mutedForeground, lineHeight: 20 }}
                  >
                    {b}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export default function TermosDeUsoScreen() {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [expanded, setExpanded] = useState<string | null>('aceitacao');

  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id));

  const openEmail = () => {
    Linking.openURL('mailto:suporte@nexusai.app').catch(() => {});
  };

  return (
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
        <View style={{ marginBottom: 16 }}>
          <BackButton variant="gradient" />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View
            style={{
              width: 50,
              height: 50,
              borderRadius: 16,
              backgroundColor: 'rgba(255,255,255,0.18)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FileText size={26} color="#fff" />
          </View>
          <View>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 }}>
              Termos de Uso
            </Text>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', marginTop: 2 }}>
              Última atualização: 18 de julho de 2026
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View style={{ padding: 16, paddingBottom: insets.bottom + 32, gap: 8 }}>
        {/* Resumo */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 12,
            padding: 16,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.muted,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: 'rgba(67,56,202,0.12)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Shield size={17} color={colors.primary ?? '#4338ca'} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
              Resumo
            </Text>
            <Text
              style={{ fontSize: 13, color: colors.mutedForeground, lineHeight: 19, marginTop: 4 }}
            >
              Ao usar o NexusAI você concorda com estes Termos, com a Política de Privacidade e com
              o uso responsável dos simulados, planos de estudo e da inteligência artificial.
            </Text>
          </View>
        </View>

        {SECTIONS.map((section) => (
          <Accordion
            key={section.id}
            section={section}
            expanded={expanded === section.id}
            onToggle={() => toggle(section.id)}
            colors={colors}
          />
        ))}

        {/* Contato card */}
        <TouchableOpacity
          onPress={openEmail}
          activeOpacity={0.8}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            padding: 16,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            marginTop: 4,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: 'rgba(13,148,136,0.12)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Mail size={17} color="#0d9488" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
              Dúvidas sobre os Termos?
            </Text>
            <Text style={{ fontSize: 13, color: colors.mutedForeground, marginTop: 2 }}>
              Toque para enviar um e-mail à equipe de suporte.
            </Text>
          </View>
          <ChevronLeft
            size={16}
            color={colors.mutedForeground}
            style={{ transform: [{ rotate: '180deg' }] }}
          />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
