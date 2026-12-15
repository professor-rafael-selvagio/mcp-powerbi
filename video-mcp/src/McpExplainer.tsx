import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const VIDEO_FPS = 30;
export const TOTAL_DURATION_FRAMES = 1650; // 55 segundos @ 30fps

const THEME = {
  bg: '#090f1e',
  surface: '#111a2e',
  surfaceLight: '#18243e',
  border: '#273654',
  text: '#f8fafc',
  muted: '#94a3b8',
  amber: '#f59e0b',
  amberSoft: 'rgba(245, 158, 11, 0.16)',
  blue: '#38bdf8',
  blueSoft: 'rgba(56, 189, 248, 0.14)',
  green: '#22c55e',
  greenSoft: 'rgba(34, 197, 94, 0.15)',
  red: '#ef4444',
  redSoft: 'rgba(239, 68, 68, 0.14)',
};

const FONT_SANS =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

const SceneWrapper: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
        padding: '72px 96px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
        color: THEME.text,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Badge: React.FC<{ text: string; color?: string; bg?: string }> = ({
  text,
  color = THEME.amber,
  bg = THEME.amberSoft,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignSelf: 'flex-start',
      padding: '8px 18px',
      borderRadius: 999,
      backgroundColor: bg,
      color,
      fontSize: 22,
      fontWeight: 700,
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      marginBottom: 22,
    }}
  >
    {text}
  </div>
);

/* CENA 1: O Problema (0s - 6s | 180 frames) */
const SceneProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleY = interpolate(
    spring({ frame, fps, config: { damping: 200 } }),
    [0, 1],
    [28, 0]
  );
  const titleOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const leftScale = spring({ frame: frame - 15, fps, config: { damping: 20 } });
  const rightScale = spring({ frame: frame - 30, fps, config: { damping: 20 } });
  const lockPulse = interpolate(Math.sin((frame / fps) * 4), [-1, 1], [0.92, 1.06]);

  const tools = ['Power BI', 'VS Code', 'Arquivos', 'Banco de Dados'];

  return (
    <SceneWrapper durationInFrames={345}>
      <div style={{ transform: `translateY(${titleY}px)`, opacity: titleOpacity }}>
        <Badge text="O desafio" color={THEME.red} bg={THEME.redSoft} />
        <h1 style={{ fontSize: 64, fontWeight: 800, margin: '0 0 18px', lineHeight: 1.12 }}>
          Por que a IA não mexe direto
          <br />
          nas suas ferramentas?
        </h1>
        <p style={{ fontSize: 30, color: THEME.muted, margin: '0 0 54px' }}>
          Sem um padrão, a IA fica presa no chat e você precisa copiar e colar tudo na mão.
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 36,
        }}
      >
        <div
          style={{
            flex: 1,
            transform: `scale(${leftScale})`,
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.border}`,
            borderRadius: 24,
            padding: '40px 36px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 54, marginBottom: 12 }}>🤖</div>
          <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 8 }}>
            IA (Chat / Copilot)
          </div>
          <div style={{ fontSize: 24, color: THEME.muted }}>
            Responde só com texto
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            transform: `scale(${lockPulse})`,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 999,
              backgroundColor: THEME.redSoft,
              border: `2px solid ${THEME.red}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 42,
            }}
          >
            🔒
          </div>
          <span style={{ fontSize: 22, fontWeight: 700, color: THEME.red }}>
            Sem conexão
          </span>
        </div>

        <div
          style={{
            flex: 1.1,
            transform: `scale(${rightScale})`,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 18,
          }}
        >
          {tools.map((tool) => (
            <div
              key={tool}
              style={{
                backgroundColor: THEME.surface,
                border: `2px solid ${THEME.border}`,
                borderRadius: 18,
                padding: '26px 20px',
                fontSize: 26,
                fontWeight: 700,
                textAlign: 'center',
                color: THEME.muted,
              }}
            >
              {tool}
            </div>
          ))}
        </div>
      </div>
    </SceneWrapper>
  );
};

/* CENA 2: O que é MCP? (6s - 16s | 300 frames) */
const SceneWhatIsMcp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const hubScale = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 160 } });
  const pulsePos = interpolate(frame % 45, [0, 45], [0, 100]);

  const targets = [
    { name: 'Power BI', icon: '📊' },
    { name: 'VS Code', icon: '💻' },
    { name: 'Bancos SQL', icon: '🗄️' },
    { name: 'APIs e Arquivos', icon: '📁' },
  ];

  return (
    <SceneWrapper durationInFrames={390}>
      <div style={{ opacity: headerOpacity }}>
        <Badge text="A solução" color={THEME.amber} bg={THEME.amberSoft} />
        <h1 style={{ fontSize: 64, fontWeight: 800, margin: '0 0 12px', lineHeight: 1.1 }}>
          MCP = <span style={{ color: THEME.amber }}>Model Context Protocol</span>
        </h1>
        <p style={{ fontSize: 32, color: THEME.muted, margin: '0 0 56px' }}>
          Pense no MCP como o <strong style={{ color: THEME.text }}>“USB-C da Inteligência Artificial”</strong>: um único padrão para conectar a IA a qualquer ferramenta.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 0.7fr 1.1fr 0.7fr 1.2fr',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.blue}`,
            borderRadius: 22,
            padding: '38px 24px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 52, marginBottom: 10 }}>🤖</div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Qualquer IA</div>
          <div style={{ fontSize: 20, color: THEME.muted, marginTop: 6 }}>
            Copilot, Claude, etc.
          </div>
        </div>

        {/* Cabo 1 */}
        <div style={{ position: 'relative', height: 8, backgroundColor: THEME.border, borderRadius: 99 }}>
          <div
            style={{
              position: 'absolute',
              top: -5,
              left: `${pulsePos}%`,
              width: 18,
              height: 18,
              borderRadius: 99,
              backgroundColor: THEME.amber,
              boxShadow: `0 0 16px ${THEME.amber}`,
            }}
          />
        </div>

        {/* Hub MCP */}
        <div
          style={{
            transform: `scale(${hubScale})`,
            backgroundColor: THEME.amberSoft,
            border: `3px solid ${THEME.amber}`,
            borderRadius: 26,
            padding: '44px 28px',
            textAlign: 'center',
            boxShadow: '0 0 40px rgba(245, 158, 11, 0.2)',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 8 }}>🔌</div>
          <div style={{ fontSize: 42, fontWeight: 800, color: THEME.amber }}>MCP</div>
          <div style={{ fontSize: 22, color: THEME.text, marginTop: 8 }}>
            Padrão universal de conexão
          </div>
        </div>

        {/* Cabo 2 */}
        <div style={{ position: 'relative', height: 8, backgroundColor: THEME.border, borderRadius: 99 }}>
          <div
            style={{
              position: 'absolute',
              top: -5,
              left: `${pulsePos}%`,
              width: 18,
              height: 18,
              borderRadius: 99,
              backgroundColor: THEME.green,
              boxShadow: `0 0 16px ${THEME.green}`,
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {targets.map((t, i) => {
            const cardPop = spring({
              frame: frame - (35 + i * 10),
              fps,
              config: { damping: 20 },
            });
            return (
              <div
                key={t.name}
                style={{
                  transform: `scale(${cardPop})`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  backgroundColor: THEME.surface,
                  border: `2px solid ${THEME.border}`,
                  borderRadius: 16,
                  padding: '16px 22px',
                  fontSize: 26,
                  fontWeight: 700,
                }}
              >
                <span style={{ fontSize: 30 }}>{t.icon}</span>
                <span>{t.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </SceneWrapper>
  );
};

/* CENA 3: Na prática — Power BI + VS Code (16s - 28s | 360 frames) */
const ScenePractical: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const step1 = spring({ frame: frame - 10, fps, config: { damping: 20 } });
  const step2 = spring({ frame: frame - 65, fps, config: { damping: 20 } });
  const step3 = spring({ frame: frame - 125, fps, config: { damping: 20 } });

  const bars = [
    { label: 'Sul', value: 65 },
    { label: 'Sudeste', value: 95 },
    { label: 'Nordeste', value: 78 },
    { label: 'Norte', value: 52 },
  ];

  return (
    <SceneWrapper durationInFrames={390}>
      <Badge text="Na prática" color={THEME.blue} bg={THEME.blueSoft} />
      <h1 style={{ fontSize: 58, fontWeight: 800, margin: '0 0 14px' }}>
        Como funciona no <span style={{ color: THEME.amber }}>Power BI + VS Code</span>
      </h1>
      <p style={{ fontSize: 28, color: THEME.muted, margin: '0 0 44px' }}>
        Você pede em português e o servidor MCP executa direto no seu projeto <code>.pbip</code>.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1.15fr',
          gap: 28,
          alignItems: 'stretch',
        }}
      >
        {/* Bloco 1 */}
        <div
          style={{
            transform: `scale(${step1})`,
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.blue}`,
            borderRadius: 22,
            padding: 30,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, color: THEME.blue }}>
            1. Você pede no VS Code
          </div>
          <div
            style={{
              backgroundColor: THEME.surfaceLight,
              borderRadius: 14,
              padding: 20,
              fontSize: 24,
              lineHeight: 1.45,
              color: THEME.text,
            }}
          >
            “Crie um gráfico de barras na página Vendas com o faturamento por região.”
          </div>
        </div>

        {/* Bloco 2 */}
        <div
          style={{
            transform: `scale(${step2})`,
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.amber}`,
            borderRadius: 22,
            padding: 30,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, color: THEME.amber }}>
            2. Servidor MCP traduz
          </div>
          <div
            style={{
              backgroundColor: '#020617',
              borderRadius: 14,
              padding: 20,
              fontFamily: FONT_MONO,
              fontSize: 20,
              color: THEME.green,
              lineHeight: 1.5,
            }}
          >
            &gt; powerbi-authoring-local
            <br />
            ✓ create_visual(barChart)
            <br />✓ bind_measure(Faturamento)
          </div>
        </div>

        {/* Bloco 3 */}
        <div
          style={{
            transform: `scale(${step3})`,
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.green}`,
            borderRadius: 22,
            padding: 30,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, color: THEME.green, marginBottom: 14 }}>
            3. Gráfico pronto no Power BI
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-around',
              height: 190,
              padding: '16px 12px 0',
              backgroundColor: THEME.surfaceLight,
              borderRadius: 14,
            }}
          >
            {bars.map((bar, idx) => {
              const grow = spring({
                frame: frame - (145 + idx * 10),
                fps,
                config: { damping: 18 },
              });
              return (
                <div
                  key={bar.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 8,
                    width: 72,
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: `${bar.value * 1.45 * grow}px`,
                      backgroundColor: THEME.amber,
                      borderRadius: '8px 8px 0 0',
                    }}
                  />
                  <span style={{ fontSize: 16, color: THEME.muted, fontWeight: 600 }}>
                    {bar.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SceneWrapper>
  );
};

/* CENA 4: Benefícios (28s - 38s | 300 frames) */
const SceneBenefits: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = [
    {
      icon: '🔌',
      title: 'Padrão único',
      desc: 'Mesma forma de conectar a IA em diferentes programas e dados.',
    },
    {
      icon: '🛡️',
      title: 'Controle local',
      desc: 'Você liga o servidor quando quiser e aprova as alterações no Power BI.',
    },
    {
      icon: '⚡',
      title: 'Mais produtividade',
      desc: 'Menos cliques repetitivos e mais foco na análise dos resultados.',
    },
  ];

  return (
    <SceneWrapper durationInFrames={300}>
      <Badge text="Por que usar?" color={THEME.green} bg={THEME.greenSoft} />
      <h1 style={{ fontSize: 62, fontWeight: 800, margin: '0 0 48px' }}>
        3 motivos para adotar o MCP
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
        {cards.map((c, i) => {
          const s = spring({ frame: frame - (15 + i * 22), fps, config: { damping: 20 } });
          return (
            <div
              key={c.title}
              style={{
                transform: `translateY(${interpolate(s, [0, 1], [30, 0])}px)`,
                opacity: s,
                backgroundColor: THEME.surface,
                border: `2px solid ${THEME.border}`,
                borderRadius: 24,
                padding: '38px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div style={{ fontSize: 52 }}>{c.icon}</div>
              <div style={{ fontSize: 34, fontWeight: 800 }}>{c.title}</div>
              <div style={{ fontSize: 25, color: THEME.muted, lineHeight: 1.45 }}>
                {c.desc}
              </div>
            </div>
          );
        })}
      </div>
    </SceneWrapper>
  );
};

/* CENA 5: Encerramento (38s - 45s | 210 frames) */
const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 18 } });

  return (
    <SceneWrapper durationInFrames={225}>
      <div
        style={{
          transform: `scale(${pop})`,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
        }}
      >
        <div
          style={{
            padding: '10px 22px',
            borderRadius: 999,
            backgroundColor: THEME.amberSoft,
            color: THEME.amber,
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          Manual Interativo Completo
        </div>
        <h1 style={{ fontSize: 72, fontWeight: 800, margin: 0 }}>
          Power BI + IA via <span style={{ color: THEME.amber }}>MCP</span>
        </h1>
        <p style={{ fontSize: 32, color: THEME.muted, margin: 0 }}>
          Siga o passo a passo completo direto no navegador:
        </p>
        <div
          style={{
            padding: '18px 36px',
            borderRadius: 16,
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.amber}`,
            fontFamily: FONT_MONO,
            fontSize: 30,
            color: THEME.text,
            fontWeight: 700,
          }}
        >
          professor-rafael-selvagio.github.io/mcp-powerbi
        </div>
        <div style={{ marginTop: 18, fontSize: 24, color: THEME.muted }}>
          Desenvolvido por <strong style={{ color: THEME.text }}>Prof. Esp. Rafael de Sena Selvagio</strong>
        </div>
      </div>
    </SceneWrapper>
  );
};

export const McpExplainer: React.FC = () => {
  const frame = useCurrentFrame();
  const progressPct = (frame / TOTAL_DURATION_FRAMES) * 100;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg }}>
      <Sequence from={0} durationInFrames={345}>
        <SceneProblem />
        <Sequence from={10}>
          <Audio src={staticFile('audio/scene1.mp3')} />
        </Sequence>
      </Sequence>
      <Sequence from={345} durationInFrames={390}>
        <SceneWhatIsMcp />
        <Sequence from={10}>
          <Audio src={staticFile('audio/scene2.mp3')} />
        </Sequence>
      </Sequence>
      <Sequence from={735} durationInFrames={390}>
        <ScenePractical />
        <Sequence from={10}>
          <Audio src={staticFile('audio/scene3.mp3')} />
        </Sequence>
      </Sequence>
      <Sequence from={1125} durationInFrames={300}>
        <SceneBenefits />
        <Sequence from={10}>
          <Audio src={staticFile('audio/scene4.mp3')} />
        </Sequence>
      </Sequence>
      <Sequence from={1425} durationInFrames={225}>
        <SceneOutro />
        <Sequence from={10}>
          <Audio src={staticFile('audio/scene5.mp3')} />
        </Sequence>
      </Sequence>

      {/* Barra discreta de progresso do vídeo */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 8,
          backgroundColor: THEME.surface,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: THEME.amber,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
