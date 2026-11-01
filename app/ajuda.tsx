import { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  HelpCircle,
  Brain,
  Play,
  UserPlus,
  Sparkles,
  BarChart2,
  Bell,
  ChevronDown,
  ChevronLeft,
  Search,
  FileText,
  Lightbulb,
  AlertTriangle,
  XCircle,
  Trophy,
  Mail,
  FileQuestion,
  Layers,
  Megaphone,
  MessageSquareMore,
  Send,
  CheckCircle2,
  ShieldCheck,
  Info,
  User,
  Plus,
} from 'lucide-react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAuth } from '@/hooks/useAuth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from '@/components/layout/BackButton';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Section {
  id: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  badge?: string;
  title: string;
  steps: { title: string; desc: string }[];
}

interface AdminGuide {
  id: string;
  category: string;
  icon: React.ElementType;
  title: string;
  href?: string | null;
  hrefLabel?: string | null;
  steps: { label: string; note: string | null }[];
}

// ── Data ──────────────────────────────────────────────────────────────────────
const PARTICIPANT_SECTIONS: Section[] = [
  {
    id: 'participar',
    icon: Play,
    color: '#4338ca',
    bg: 'rgba(67,56,202,0.10)',
    title: 'Participar de um simulado',
    steps: [
      {
        title: 'Acesse "Simulados"',
        desc: 'Na barra inferior toque em "Simulados" para ver todos os simulados disponíveis para você.',
      },
      {
        title: 'Escolha um simulado',
        desc: 'Toque em um card para ver detalhes: número de questões, disciplinas, tempo limite e datas.',
      },
      {
        title: 'Toque em "Participar"',
        desc: 'Uma confirmação será exibida com as regras do simulado. Leia com atenção antes de começar.',
      },
      {
        title: 'Responda as questões',
        desc: 'Navegue entre as questões com os botões Anterior/Próxima. Suas respostas são salvas automaticamente.',
      },
      {
        title: 'Finalize e veja o gabarito',
        desc: 'Ao terminar, toque em "Finalizar". Em seguida você pode acessar o gabarito com o resultado detalhado.',
      },
    ],
  },
  {
    id: 'criar',
    icon: Brain,
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.10)',
    title: 'Criar um simulado',
    steps: [
      {
        title: 'Vá para "Simulados"',
        desc: 'Na barra inferior toque em "Simulados". Lá estão os simulados que você criou e gerencia.',
      },
      {
        title: 'Toque em "Criar Manual"',
        desc: 'Preencha título, descrição, natureza, datas de início/fim e tempo limite.',
      },
      {
        title: 'Adicione disciplinas e questões',
        desc: 'Selecione as disciplinas, defina quantas questões de cada e escolha do banco de questões.',
      },
      {
        title: 'Configure visibilidade',
        desc: 'Defina se o simulado é público (qualquer um pode ver) ou privado (somente convidados).',
      },
      {
        title: 'Publique',
        desc: 'Mude o status para "Publicado" para que os participantes possam acessar e responder.',
      },
    ],
  },
  {
    id: 'convidar',
    icon: UserPlus,
    color: '#16a34a',
    bg: 'rgba(22,163,74,0.10)',
    title: 'Convidar participantes',
    steps: [
      {
        title: 'Abra o simulado',
        desc: 'Acesse o simulado que você criou e vá para a aba "Convites" ou "Informações".',
      },
      {
        title: 'Digite o e-mail',
        desc: 'Informe o e-mail do participante no campo de busca. Ele já deve ter uma conta no sistema.',
      },
      {
        title: 'Envie o convite',
        desc: 'Toque em "Convidar". O participante receberá uma notificação e poderá aceitar ou recusar.',
      },
      {
        title: 'Acompanhe os convites',
        desc: 'Na aba de convites você vê quem aceitou, recusou ou ainda não respondeu.',
      },
      {
        title: 'Convites expiram',
        desc: 'Convites têm validade. Se o participante não responder a tempo, o convite expira automaticamente.',
      },
    ],
  },
  {
    id: 'ia',
    icon: Sparkles,
    color: '#ca8a04',
    bg: 'rgba(202,138,4,0.10)',
    badge: 'IA',
    title: 'Usar a Inteligência Artificial',
    steps: [
      {
        title: 'Gerar simulado com IA',
        desc: 'Em "Simulados", toque em "Criar IA". Faça upload do edital em PDF e a IA gera o simulado completo automaticamente.',
      },
      {
        title: 'Escolha cargo e configurações',
        desc: 'A IA extrai cargos, cotas e localidades do edital. Escolha visibilidade, duração, tentativas e tempo limite.',
      },
      {
        title: 'Revisão antes de publicar',
        desc: 'O simulado criado fica em rascunho. Revise questões e configurações antes de publicar.',
      },
      {
        title: 'Chat de feedback',
        desc: 'Na tela de gabarito, acesse o chat para conversar com a IA sobre seus erros e acertos.',
      },
      {
        title: 'Agente de desempenho',
        desc: 'Após participar de simulados, o agente de IA analisa seu desempenho e envia sugestões personalizadas.',
      },
    ],
  },
  {
    id: 'desempenho',
    icon: BarChart2,
    color: '#7c3aed',
    bg: 'rgba(124,58,237,0.10)',
    title: 'Ver desempenho e gabarito',
    steps: [
      {
        title: 'Veja sua última nota',
        desc: 'Cada card de simulado mostra sua nota da última tentativa em porcentagem.',
      },
      {
        title: 'Acesse o gabarito',
        desc: 'Após participar, toque em "Gabarito" para ver cada questão com a opção correta e a sua resposta.',
      },
      {
        title: 'Ranking',
        desc: 'Acesse o ranking do simulado para ver sua posição em relação aos outros participantes.',
      },
      {
        title: 'Chat de IA',
        desc: 'Após ver o gabarito, use o chat de IA para tirar dúvidas sobre as questões que errou.',
      },
      {
        title: 'Histórico',
        desc: 'O app guarda todas as suas participações. Acesse "Simulados" e filtre por "Participando" para ver seus histórico.',
      },
    ],
  },
  {
    id: 'plano',
    icon: FileText,
    color: '#0284c7',
    bg: 'rgba(2,132,199,0.10)',
    title: 'Plano de Estudos com IA',
    steps: [
      {
        title: 'Acesse "Planos" no menu',
        desc: 'Na barra inferior toque no ícone de Planos para abrir seus planos de estudos.',
      },
      {
        title: 'Crie um plano',
        desc: 'Toque em "Novo Plano" e faça upload do edital em PDF. A IA gera um plano de estudos personalizado.',
      },
      {
        title: 'Explore as disciplinas',
        desc: 'O plano é organizado por disciplinas e tópicos. Toque em uma disciplina para ver os subtópicos.',
      },
      {
        title: 'Marque tópicos concluídos',
        desc: 'Toque no checkbox ao lado de cada tópico para marcá-lo como estudado.',
      },
      {
        title: 'Gere a partir de um simulado',
        desc: 'No menu de ações (⋮) de um simulado, toque em "Plano de Estudos" para gerar um plano baseado no edital daquele concurso.',
      },
    ],
  },
  {
    id: 'notificacoes',
    icon: Bell,
    color: '#ea580c',
    bg: 'rgba(234,88,12,0.10)',
    title: 'Notificações e convites',
    steps: [
      {
        title: 'Sino no menu',
        desc: 'O ícone de sino na barra inferior mostra quantas notificações não lidas você tem.',
      },
      {
        title: 'Tipos de notificação',
        desc: 'Você pode receber: convites para simulados, avisos de encerramento, queda no ranking e sugestões do agente de IA.',
      },
      {
        title: 'Responder convites',
        desc: 'Convites recebidos aparecem em "Convites" na barra inferior. Aceite ou recuse direto na tela.',
      },
      {
        title: 'Marcar como lida',
        desc: 'Toque na notificação para vê-la. Ela será marcada como lida automaticamente.',
      },
      {
        title: 'Push notifications',
        desc: 'Permita notificações push nas configurações do app para receber alertas mesmo com o app fechado.',
      },
    ],
  },
];

const ADMIN_GUIDES: AdminGuide[] = [
  {
    id: 'criar-simulado',
    category: 'Simulados',
    icon: Plus,
    title: 'Como criar um simulado',
    href: '/simulados/criar',
    hrefLabel: 'Ir para Criar Simulado',
    steps: [
      { label: 'Acesse o menu "Simulados" → botão "Criar Simulado".', note: null },
      { label: 'Preencha o título e a descrição do simulado.', note: null },
      {
        label: 'Selecione as disciplinas e defina a quantidade de questões por disciplina.',
        note: 'O sistema sorteará automaticamente do banco de questões ativas.',
      },
      { label: 'Configure visibilidade: "Público" ou "Privado" (somente convidados).', note: null },
      {
        label: 'Defina tempo limite (em minutos) e número de tentativas, se necessário.',
        note: 'Deixe em branco para sem limite.',
      },
      { label: 'Clique em "Salvar". O simulado é criado com status "Rascunho".', note: null },
      { label: 'Quando estiver pronto, altere o status para "Publicado".', note: null },
    ],
  },
  {
    id: 'convidar-participantes',
    category: 'Simulados',
    icon: Mail,
    title: 'Como convidar participantes',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Abra o simulado na lista.', note: null },
      { label: 'Toque em "Convites" no menu de ações.', note: null },
      {
        label: 'Digite o e-mail do participante e toque em "Enviar Convite".',
        note: 'O participante receberá uma notificação no sistema.',
      },
      { label: 'O participante aceita o convite na página "Convites" e ganha acesso.', note: null },
    ],
  },
  {
    id: 'ver-ranking',
    category: 'Simulados',
    icon: Trophy,
    title: 'Como ver o ranking e resultados',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Abra o simulado → "Ver Ranking".', note: null },
      {
        label: 'Classificação exibida em tempo real com pontuação, percentual de acerto e tempo.',
        note: null,
      },
      { label: 'Após encerrar, o ranking é fixado e consultável permanentemente.', note: null },
    ],
  },
  {
    id: 'criar-questao',
    category: 'Questoes',
    icon: FileQuestion,
    title: 'Como criar uma questão manualmente',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Acesse "Questões" no painel admin (web).', note: null },
      { label: 'Clique em "Nova Questão".', note: null },
      { label: 'Escolha o tipo: "Múltipla Escolha" ou "Verdadeiro / Falso".', note: null },
      { label: 'Digite o enunciado, preencha as alternativas e marque a correta.', note: null },
      { label: 'Selecione Disciplina, Natureza e adicione Tags opcionais.', note: null },
      { label: 'Salve. A questão fica disponível em qualquer simulado.', note: null },
    ],
  },
  {
    id: 'importar-ia',
    category: 'Questoes',
    icon: Sparkles,
    title: 'Como importar questões com IA',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Acesse "Questões" e toque em "Importar com IA".', note: null },
      { label: 'Faça upload do arquivo. Formatos aceitos: PDF, DOCX, XLSX.', note: null },
      {
        label: 'Aguarde o processamento: a IA extrai e estrutura as questões automaticamente.',
        note: null,
      },
      {
        label: 'Revise enunciados, alternativas e gabaritos antes de confirmar.',
        note: 'Nunca confirme sem revisar. A IA pode cometer erros.',
      },
      { label: 'Selecione as questões desejadas e confirme a importação.', note: null },
    ],
  },
  {
    id: 'criar-usuario',
    category: 'Usuarios',
    icon: User,
    title: 'Como criar e gerenciar usuários',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Acesse "Usuários" no painel admin (web).', note: null },
      { label: 'Clique em "Novo Usuário" e preencha nome, e-mail, CPF e senha.', note: null },
      { label: 'Defina o papel: "Participante" ou "Admin".', note: null },
      {
        label: 'Para inativar: edite o usuário e altere o status para "Inativo".',
        note: 'Contas inativas não conseguem fazer login, mas o histórico é preservado.',
      },
    ],
  },
  {
    id: 'catalogo',
    category: 'Catalogo',
    icon: Layers,
    title: 'Como configurar o catálogo',
    href: null,
    hrefLabel: null,
    steps: [
      {
        label: 'Comece pelas Disciplinas: crie as categorias de conhecimento usadas nas questões.',
        note: 'Ex: Matemática, Português, Legislação.',
      },
      { label: 'Crie os Tipos/Naturezas: categorias com cor para agrupar questões.', note: null },
      { label: 'Adicione Tags para labels livres de filtragem avançada.', note: 'Opcional.' },
      {
        label: 'Para inativar um item: use inativar, não excluir, para itens já usados.',
        note: 'Isso preserva os dados históricos.',
      },
    ],
  },
  {
    id: 'avisos',
    category: 'Comunicacao',
    icon: Megaphone,
    title: 'Como criar avisos na plataforma',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Acesse "Comunicação" no painel admin (web) e clique em "Avisos".', note: null },
      {
        label: 'Clique em "Novo Aviso" e preencha título, mensagem e nível de urgência.',
        note: 'Urgência "Alta" exibe o aviso em destaque para todos os usuários.',
      },
      {
        label:
          'Defina a data de expiração (opcional). Avisos sem data ficam ativos até serem removidos.',
        note: null,
      },
      {
        label: 'Salve. O aviso aparece automaticamente para os usuários ao entrarem na plataforma.',
        note: null,
      },
    ],
  },
  {
    id: 'templates-whatsapp',
    category: 'Comunicacao',
    icon: MessageSquareMore,
    title: 'Como gerenciar templates de WhatsApp',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Na aba "WhatsApp", clique em "Gerenciar Templates".', note: null },
      {
        label: 'Clique em "Novo Template" e dê um nome e o conteúdo da mensagem.',
        note: 'Use variáveis como {nome} para personalização automática.',
      },
      {
        label: 'Salve o template. Ele ficará disponível no seletor ao compor mensagens.',
        note: null,
      },
    ],
  },
  {
    id: 'enviar-whatsapp',
    category: 'Comunicacao',
    icon: Send,
    title: 'Como enviar mensagem pelo WhatsApp',
    href: null,
    hrefLabel: null,
    steps: [
      { label: 'Acesse "Comunicação" → aba "WhatsApp".', note: null },
      { label: 'Selecione os destinatários: todos, grupo ou usuário individual.', note: null },
      { label: 'Escolha um template ou digite manualmente a mensagem.', note: null },
      { label: 'Opcional: insira um link ou faça upload de imagem/vídeo.', note: null },
      {
        label: 'Clique em "Enviar". O preview ao lado mostra como a mensagem será recebida.',
        note: null,
      },
    ],
  },
];

const ADMIN_FAQS = [
  {
    q: 'Posso reutilizar questões em vários simulados?',
    a: 'Sim. O banco é compartilhado. Uma questão pode ser usada em quantos simulados precisar.',
  },
  {
    q: 'O que acontece se eu inativar uma disciplina em uso?',
    a: 'Ela some das seleções para novos simulados, mas os já criados continuam funcionando normalmente.',
  },
  {
    q: 'Como o sistema sorteia as questões?',
    a: 'Ao publicar, o sistema sorteia aleatoriamente do banco ativo de cada disciplina configurada, respeitando a quantidade definida.',
  },
  {
    q: 'Posso recuperar dados excluídos?',
    a: 'Não. Exclusões são definitivas. Prefira sempre inativar, pois preserva o histórico e permite reativação.',
  },
  {
    q: 'Simulado público aparece para todos?',
    a: 'Sim, para qualquer usuário autenticado. Simulados privados só aparecem para quem recebeu e aceitou um convite.',
  },
  {
    q: 'Como encerrar um simulado?',
    a: 'Abra o simulado → "Informações" → altere o status para "Encerrado". Isso bloqueia novas participações e libera o Ranking final.',
  },
  {
    q: 'Posso enviar imagens e vídeos pelo WhatsApp?',
    a: 'Sim. Ao compor uma mensagem na aba WhatsApp, use o campo de upload para anexar uma imagem (JPG/PNG) ou vídeo (MP4).',
  },
  {
    q: 'Qual a diferença entre Avisos e mensagens WhatsApp?',
    a: 'Avisos são notificações internas da plataforma, visíveis a todos ao entrar no sistema. Mensagens WhatsApp são enviadas diretamente para o celular dos destinatários.',
  },
  {
    q: 'Os avisos expiram automaticamente?',
    a: 'Somente se você definir uma data de expiração ao criar o aviso. Sem data, ele fica ativo até ser removido manualmente.',
  },
];

const ADMIN_TIPS = [
  {
    icon: Lightbulb,
    text: 'Monte o catálogo (disciplinas e tipos) antes de criar questões para economizar retrabalho.',
  },
  {
    icon: CheckCircle2,
    text: 'Revise sempre as questões importadas pela IA antes de confirmar. Gabaritos podem precisar de ajuste.',
  },
  {
    icon: AlertTriangle,
    text: 'Encerre o simulado antes de divulgar o gabarito para evitar consultas durante a realização.',
  },
  {
    icon: Info,
    text: 'Use inativar em vez de excluir para qualquer item já vinculado a questões ou simulados.',
  },
  {
    icon: ShieldCheck,
    text: 'Mantenha pelo menos dois administradores ativos para garantir continuidade de acesso.',
  },
  {
    icon: MessageSquareMore,
    text: 'Use templates de WhatsApp para padronizar comunicados frequentes e agilizar o envio em massa.',
  },
  {
    icon: Megaphone,
    text: 'Avisos de urgência alta são exibidos em destaque para todos. Use com moderação.',
  },
];

const ERROS_COMUNS = [
  {
    bad: 'Excluir disciplinas em uso',
    good: 'Prefira inativar: preserva o histórico sem quebrar dados.',
  },
  {
    bad: 'Confirmar questões da IA sem revisar',
    good: 'Sempre leia gabarito e alternativas antes de confirmar.',
  },
  {
    bad: 'Publicar simulado sem questões suficientes',
    good: 'Verifique se o banco tem questões ativas suficientes para cada disciplina.',
  },
  {
    bad: 'Excluir usuário para suspender acesso',
    good: 'Use "Inativar conta": mantém o histórico de participações.',
  },
  {
    bad: 'Enviar mensagem WhatsApp sem preview',
    good: 'Confira o preview antes de enviar. Ele mostra exatamente o que o destinatário verá.',
  },
  {
    bad: 'Criar aviso urgente para cada comunicado',
    good: 'Reserve urgência alta para situações críticas; avisos normais não interrompem o fluxo.',
  },
];

const CATEGORY_META: Record<string, { color: string; bg: string; label: string }> = {
  Simulados: { color: '#2563eb', bg: 'rgba(37,99,235,0.10)', label: 'Simulados' },
  Questoes: { color: '#7c3aed', bg: 'rgba(124,58,237,0.10)', label: 'Questões' },
  Usuarios: { color: '#16a34a', bg: 'rgba(22,163,74,0.10)', label: 'Usuários' },
  Catalogo: { color: '#ea580c', bg: 'rgba(234,88,12,0.10)', label: 'Catálogo' },
  Comunicacao: { color: '#0d9488', bg: 'rgba(13,148,136,0.10)', label: 'Comunicação' },
};

const GRAD_DEEP = [
  'hsl(252,72%,30%)',
  'hsl(272,68%,40%)',
  'hsl(300,74%,48%)',
  'hsl(322,82%,56%)',
] as const;

type AdminTab = 'guias' | 'faq' | 'praticas';

// ── Collapsible Item ──────────────────────────────────────────────────────────
function AccordionItem({
  id,
  expanded,
  onToggle,
  trigger,
  children,
  colors,
}: {
  id: string;
  expanded: boolean;
  onToggle: () => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  colors: any;
}) {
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
          <View style={{ flex: 1 }}>{trigger}</View>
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
          {children}
        </View>
      )}
    </View>
  );
}

// ── Participant section steps ─────────────────────────────────────────────────
function StepList({ steps, color, bg }: { steps: Section['steps']; color: string; bg: string }) {
  return (
    <View style={{ gap: 14 }}>
      {steps.map((step, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: bg,
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: '800', color }}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0f172a', lineHeight: 18 }}>
              {step.title}
            </Text>
            <Text style={{ fontSize: 13, color: '#64748b', lineHeight: 19, marginTop: 2 }}>
              {step.desc}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

// ── Admin guide steps ─────────────────────────────────────────────────────────
function AdminStepList({
  steps,
  color,
  bg,
}: {
  steps: AdminGuide['steps'];
  color: string;
  bg: string;
}) {
  return (
    <View style={{ gap: 12 }}>
      {steps.map((step, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: bg,
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: '800', color }}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, lineHeight: 19, color: '#0f172a' }}>{step.label}</Text>
            {step.note && (
              <View
                style={{
                  marginTop: 6,
                  backgroundColor: 'rgba(100,116,139,0.08)',
                  borderRadius: 8,
                  padding: 10,
                  borderWidth: 1,
                  borderColor: 'rgba(100,116,139,0.15)',
                }}
              >
                <Text style={{ fontSize: 12, color: '#64748b', lineHeight: 18 }}>
                  💡 {step.note}
                </Text>
              </View>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

// ── Participant Help ──────────────────────────────────────────────────────────
function ParticipantHelp({ colors }: { colors: any }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id));

  return (
    <View style={{ gap: 8 }}>
      {PARTICIPANT_SECTIONS.map((section) => {
        const Icon = section.icon;
        return (
          <AccordionItem
            key={section.id}
            id={section.id}
            expanded={expanded === section.id}
            onToggle={() => toggle(section.id)}
            colors={colors}
            trigger={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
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
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
                      {section.title}
                    </Text>
                    {section.badge && (
                      <View
                        style={{
                          backgroundColor: 'rgba(202,138,4,0.15)',
                          borderRadius: 6,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                        }}
                      >
                        <Text style={{ fontSize: 9, fontWeight: '800', color: '#ca8a04' }}>
                          {section.badge}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 1 }}>
                    {section.steps.length} passos
                  </Text>
                </View>
              </View>
            }
          >
            <StepList steps={section.steps} color={section.color} bg={section.bg} />
          </AccordionItem>
        );
      })}

      {/* Contact card */}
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
          marginTop: 4,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: `${colors.primary}18`,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <HelpCircle size={17} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
            Precisa de mais ajuda?
          </Text>
          <Text
            style={{ fontSize: 13, color: colors.mutedForeground, marginTop: 2, lineHeight: 18 }}
          >
            Entre em contato com o administrador da plataforma para suporte adicional.
          </Text>
        </View>
      </View>
    </View>
  );
}

// ── Admin Guide List ──────────────────────────────────────────────────────────
function AdminGuideList({ guides, colors }: { guides: AdminGuide[]; colors: any }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const toggle = (id: string) => setExpanded((prev) => (prev === id ? null : id));

  return (
    <View style={{ gap: 8 }}>
      {guides.map((guide) => {
        const Icon = guide.icon;
        const meta = CATEGORY_META[guide.category] ?? {
          color: colors.primary,
          bg: `${colors.primary}18`,
          label: guide.category,
        };
        return (
          <AccordionItem
            key={guide.id}
            id={guide.id}
            expanded={expanded === guide.id}
            onToggle={() => toggle(guide.id)}
            colors={colors}
            trigger={
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: meta.bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={17} color={meta.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.foreground }}>
                    {guide.title}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.mutedForeground, marginTop: 1 }}>
                    {guide.steps.length} passos
                  </Text>
                </View>
              </View>
            }
          >
            <AdminStepList steps={guide.steps} color={meta.color} bg={meta.bg} />
            {guide.href && (
              <TouchableOpacity
                onPress={() => router.push(guide.href as any)}
                activeOpacity={0.8}
                style={{
                  marginTop: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.muted,
                  alignSelf: 'flex-start',
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: meta.color }}>
                  {guide.hrefLabel}
                </Text>
              </TouchableOpacity>
            )}
          </AccordionItem>
        );
      })}
    </View>
  );
}

// ── FAQ list ──────────────────────────────────────────────────────────────────
function FaqList({
  faqs,
  expanded,
  onToggle,
  colors,
}: {
  faqs: typeof ADMIN_FAQS;
  expanded: number | null;
  onToggle: (i: number) => void;
  colors: any;
}) {
  return (
    <View style={{ gap: 8 }}>
      {faqs.map((f, i) => (
        <AccordionItem
          key={i}
          id={String(i)}
          expanded={expanded === i}
          onToggle={() => onToggle(i)}
          colors={colors}
          trigger={
            <Text
              style={{ fontSize: 14, fontWeight: '600', color: colors.foreground, lineHeight: 20 }}
            >
              {f.q}
            </Text>
          }
        >
          <Text style={{ fontSize: 13, color: colors.mutedForeground, lineHeight: 20 }}>{f.a}</Text>
        </AccordionItem>
      ))}
    </View>
  );
}

// ── Admin Help ────────────────────────────────────────────────────────────────
function AdminHelp({ colors }: { colors: any }) {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<AdminTab>('guias');
  const q = search.toLowerCase().trim();

  const filteredGuides = useMemo(
    () =>
      ADMIN_GUIDES.filter(
        (g) =>
          !q ||
          g.title.toLowerCase().includes(q) ||
          CATEGORY_META[g.category]?.label.toLowerCase().includes(q) ||
          g.steps.some((s) => s.label.toLowerCase().includes(q)),
      ),
    [q],
  );

  const filteredFaqs = useMemo(
    () =>
      ADMIN_FAQS.filter(
        (f) => !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q),
      ),
    [q],
  );

  const hasResults = filteredGuides.length > 0 || filteredFaqs.length > 0;

  const [faqExpanded, setFaqExpanded] = useState<number | null>(null);
  const toggleFaq = (i: number) => setFaqExpanded((prev) => (prev === i ? null : i));

  const PRIMARY = colors.primary ?? '#4338ca';

  return (
    <View style={{ gap: 16 }}>
      {/* Search */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 12,
          paddingHorizontal: 14,
          height: 46,
        }}
      >
        <Search size={16} color={colors.mutedForeground} />
        <TextInput
          placeholder="Buscar guias e perguntas…"
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
          style={{ flex: 1, color: colors.foreground, fontSize: 14, padding: 0 }}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
            <XCircle size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search results */}
      {q ? (
        !hasResults ? (
          <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
            <Search size={40} color={colors.mutedForeground} style={{ opacity: 0.3 }} />
            <Text style={{ fontSize: 14, color: colors.mutedForeground }}>
              Nenhum resultado para &quot;{search}&quot;
            </Text>
          </View>
        ) : (
          <View style={{ gap: 20 }}>
            {filteredGuides.length > 0 && (
              <View style={{ gap: 8 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: colors.mutedForeground,
                    textTransform: 'uppercase',
                    letterSpacing: 0.8,
                  }}
                >
                  Guias ({filteredGuides.length})
                </Text>
                <AdminGuideList guides={filteredGuides} colors={colors} />
              </View>
            )}
            {filteredFaqs.length > 0 && (
              <View style={{ gap: 8 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: colors.mutedForeground,
                    textTransform: 'uppercase',
                    letterSpacing: 0.8,
                  }}
                >
                  FAQ ({filteredFaqs.length})
                </Text>
                <FaqList
                  faqs={filteredFaqs}
                  expanded={faqExpanded}
                  onToggle={toggleFaq}
                  colors={colors}
                />
              </View>
            )}
          </View>
        )
      ) : (
        <View style={{ gap: 16 }}>
          {/* Tab switcher */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: colors.muted,
              borderRadius: 10,
              padding: 3,
              gap: 2,
            }}
          >
            {(
              [
                { key: 'guias', label: 'Guias' },
                { key: 'faq', label: 'FAQ' },
                { key: 'praticas', label: 'Boas Práticas' },
              ] as { key: AdminTab; label: string }[]
            ).map((t) => (
              <TouchableOpacity
                key={t.key}
                onPress={() => setTab(t.key)}
                activeOpacity={0.8}
                style={{
                  flex: 1,
                  paddingVertical: 7,
                  borderRadius: 8,
                  alignItems: 'center',
                  backgroundColor: tab === t.key ? colors.card : 'transparent',
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: tab === t.key ? colors.foreground : colors.mutedForeground,
                  }}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Guias tab */}
          {tab === 'guias' && (
            <View style={{ gap: 24 }}>
              {(['Simulados', 'Questoes', 'Usuarios', 'Catalogo', 'Comunicacao'] as const).map(
                (cat) => {
                  const guides = ADMIN_GUIDES.filter((g) => g.category === cat);
                  if (!guides.length) return null;
                  const meta = CATEGORY_META[cat];
                  return (
                    <View key={cat} style={{ gap: 10 }}>
                      {/* Category header */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '800',
                            color: meta.color,
                            textTransform: 'uppercase',
                            letterSpacing: 0.8,
                          }}
                        >
                          {meta.label}
                        </Text>
                        <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
                        <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
                          {guides.length} guias
                        </Text>
                      </View>
                      <AdminGuideList guides={guides} colors={colors} />
                    </View>
                  );
                },
              )}
            </View>
          )}

          {/* FAQ tab */}
          {tab === 'faq' && (
            <FaqList
              faqs={ADMIN_FAQS}
              expanded={faqExpanded}
              onToggle={toggleFaq}
              colors={colors}
            />
          )}

          {/* Boas Práticas tab */}
          {tab === 'praticas' && (
            <View style={{ gap: 20 }}>
              {/* Tips grid */}
              <View style={{ gap: 8 }}>
                {ADMIN_TIPS.map(({ icon: Icon, text }, i) => (
                  <View
                    key={i}
                    style={{
                      flexDirection: 'row',
                      gap: 12,
                      padding: 14,
                      borderRadius: 12,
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
                        backgroundColor: `${PRIMARY}14`,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={17} color={PRIMARY} />
                    </View>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 13,
                        color: colors.mutedForeground,
                        lineHeight: 19,
                      }}
                    >
                      {text}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Erros comuns */}
              <View style={{ gap: 8 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: colors.mutedForeground,
                    textTransform: 'uppercase',
                    letterSpacing: 0.8,
                  }}
                >
                  Erros comuns a evitar
                </Text>
                {ERROS_COMUNS.map(({ bad, good }, i) => (
                  <View key={i} style={{ gap: 6 }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: 10,
                        padding: 12,
                        borderRadius: 10,
                        backgroundColor: 'rgba(239,68,68,0.06)',
                        borderWidth: 1,
                        borderColor: 'rgba(239,68,68,0.15)',
                      }}
                    >
                      <XCircle size={15} color="#dc2626" style={{ marginTop: 1, flexShrink: 0 }} />
                      <Text style={{ flex: 1, fontSize: 13, color: '#dc2626' }}>{bad}</Text>
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: 10,
                        padding: 12,
                        borderRadius: 10,
                        backgroundColor: 'rgba(22,163,74,0.06)',
                        borderWidth: 1,
                        borderColor: 'rgba(22,163,74,0.15)',
                      }}
                    >
                      <CheckCircle2
                        size={15}
                        color="#16a34a"
                        style={{ marginTop: 1, flexShrink: 0 }}
                      />
                      <Text style={{ flex: 1, fontSize: 13, color: '#16a34a' }}>{good}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function AjudaScreen() {
  const { colors } = useColorScheme();
  const { isAdmin } = useAuth();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header gradient */}
      <LinearGradient
        colors={GRAD_DEEP}
        start={{ x: 0.16, y: 1 }}
        end={{ x: 0.84, y: 0 }}
        style={{ paddingTop: insets.top + 16, paddingBottom: 24, paddingHorizontal: 20 }}
      >
        {/* Header row: voltar + título */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <BackButton variant="gradient" />

          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 }}>
              Central de Ajuda
            </Text>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.72)', marginTop: 2 }}>
              {isAdmin
                ? 'Guias e boas práticas para administradores'
                : 'Tutoriais para aproveitar ao máximo a plataforma'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Content */}
      <View style={{ padding: 16, paddingBottom: insets.bottom + 32 }}>
        {isAdmin ? <AdminHelp colors={colors} /> : <ParticipantHelp colors={colors} />}
      </View>
    </ScrollView>
  );
}
