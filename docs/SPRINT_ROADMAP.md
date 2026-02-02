# Fluxo Dashboard - Sprint Roadmap
## Sistema de Métricas com Pixel & Integração Meta Ads

---

## Visão Geral do Roadmap

```
FASE 1: PIXEL              FASE 2: META ADS           FASE 3: DASHBOARD
(Sprints 1-3)              (Sprints 4-6)              (Sprints 7-10)
━━━━━━━━━━━━━━━━━━━        ━━━━━━━━━━━━━━━━━━━        ━━━━━━━━━━━━━━━━━━━

┌─────────────────┐        ┌─────────────────┐        ┌─────────────────┐
│ ✅ Pixel SDK    │        │ 🔄 OAuth Flow   │        │ 📊 Métricas     │
│ ✅ Event API    │   →    │ 🔄 Import Data  │   →    │ 📊 Funil        │
│ ✅ Sessions     │        │ 🔄 CAPI         │        │ 📊 Atribuição   │
└─────────────────┘        └─────────────────┘        └─────────────────┘

MVP: Sprint 5 (Pixel + Import básico)
V1.0: Sprint 8 (Dashboard completo)
```

---

## Sprint 1: Fundação do Pixel
**Duração:** 2 semanas
**Goal:** Ter um pixel funcional gerando código instalável

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-001 | Geração de Pixel por Tenant | 5 | Backend |
| US-002 | SDK JavaScript do Pixel (início) | 8 | Frontend |

### Entregáveis
- [ ] Tabela `pixel_configs` no banco de dados
- [ ] Endpoint de geração de pixel
- [ ] Projeto `fluxo-pixel-sdk` criado
- [ ] SDK básico funcionando (track, identify)

### Definition of Done
- Código do pixel pode ser copiado do dashboard
- SDK envia eventos para console (mock)
- Testes unitários passando

---

## Sprint 2: API de Eventos
**Duração:** 2 semanas
**Goal:** Receber e persistir eventos do pixel

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-002 | SDK JavaScript do Pixel (conclusão) | - | Frontend |
| US-003 | API de Ingestão de Eventos | 8 | Backend |
| US-004 | Processamento e Persistência | 5 | Backend |

### Entregáveis
- [ ] Endpoint `POST /events/track` funcionando
- [ ] Fila Redis/BullMQ configurada
- [ ] Worker processando eventos
- [ ] Eventos salvos no PostgreSQL
- [ ] SDK enviando para API real

### Definition of Done
- Instalar pixel em página de teste
- Ver eventos chegando no banco
- Latência < 200ms

---

## Sprint 3: Sessões e Verificação
**Duração:** 2 semanas
**Goal:** Identificar usuários e verificar instalação

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-005 | Identificação de Sessões | 5 | Full-stack |
| US-006 | Verificação de Instalação | 3 | Full-stack |

### Entregáveis
- [ ] Cookie `_fp_id` implementado
- [ ] Session tracking funcionando
- [ ] Merge de identidades
- [ ] UI de verificação de pixel
- [ ] Debug view de eventos

### Definition of Done
- Sessões são criadas corretamente
- Usuário identificado após fornecer email
- Botão "Verificar" mostra status real

---

## Sprint 4: OAuth Meta Ads
**Duração:** 2 semanas
**Goal:** Conectar contas do Facebook

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-007 | OAuth com Facebook Business | 8 | Backend |
| US-008 | Seleção de Contas de Anúncios | 5 | Full-stack |
| US-018 | Página de Integrações | 5 | Frontend |

### Entregáveis
- [ ] App criado no Meta for Developers
- [ ] OAuth flow completo
- [ ] Lista de ad accounts do usuário
- [ ] Página de integrações no dashboard
- [ ] Tokens armazenados com segurança

### Definition of Done
- Usuário consegue conectar conta do Facebook
- Contas de anúncio são listadas
- Token é renovado automaticamente

---

## Sprint 5: Importação de Dados Meta
**Duração:** 2 semanas
**Goal:** Trazer campanhas e métricas do Facebook

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-009 | Importação de Campanhas | 8 | Backend |
| US-010 | Importação de Métricas | 8 | Backend |

### Entregáveis
- [ ] Campanhas importadas com estrutura completa
- [ ] Métricas diárias importadas
- [ ] Jobs de sincronização automática
- [ ] Histórico de 90 dias

### Definition of Done
- Campanhas aparecem no banco de dados
- Métricas de gasto/cliques/impressões corretas
- Sync roda a cada 15 minutos

### 🎯 MVP CHECKPOINT
Ao final da Sprint 5 temos o MVP:
- ✅ Pixel de rastreamento próprio
- ✅ Eventos sendo coletados
- ✅ Dados do Meta Ads importados
- ⏳ Dashboard básico (próximas sprints)

---

## Sprint 6: Conversions API
**Duração:** 2 semanas
**Goal:** Enviar conversões de volta para o Meta

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-011 | Envio de Conversões (CAPI) | 8 | Backend |

### Entregáveis
- [ ] Integração com Conversions API
- [ ] Eventos de Purchase/Lead enviados
- [ ] Match de usuários funcionando
- [ ] Relatório de match rate

### Definition of Done
- Conversões aparecem no Meta Events Manager
- Match rate > 50%
- Deduplicação funcionando

---

## Sprint 7: Dashboard Básico
**Duração:** 2 semanas
**Goal:** Visualizar métricas unificadas

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-012 | Visão Geral de Performance | 5 | Full-stack |
| US-013 | Tabela de Campanhas | 5 | Full-stack |
| US-014 | Gráfico de Tendência | 5 | Full-stack |

### Entregáveis
- [ ] Cards de KPI atualizados com dados reais
- [ ] Tabela de campanhas com métricas
- [ ] Gráfico de evolução temporal
- [ ] Filtros funcionando

### Definition of Done
- Dashboard mostra dados reais do Meta
- Filtros de período funcionam
- Performance adequada (< 2s load)

---

## Sprint 8: Funil e Atribuição
**Duração:** 2 semanas
**Goal:** Correlacionar ads com conversões

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-015 | Funil de Conversão | 5 | Full-stack |
| US-016 | Atribuição de Conversões | 8 | Backend |
| US-017 | Relatório de Eventos | 5 | Full-stack |

### Entregáveis
- [ ] Visualização de funil
- [ ] Atribuição último clique
- [ ] Lista de eventos do pixel
- [ ] Export para CSV

### Definition of Done
- Funil mostra dados do Meta + Pixel
- Conversões atribuídas a campanhas
- Usuário consegue debugar eventos

### 🎯 V1.0 CHECKPOINT
Ao final da Sprint 8 temos a V1.0:
- ✅ Sistema de pixel completo
- ✅ Integração Meta Ads completa
- ✅ Dashboard com métricas unificadas
- ✅ Atribuição de conversões

---

## Sprint 9: Configurações do Pixel
**Duração:** 2 semanas
**Goal:** Customização do rastreamento

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-019 | Configurações do Pixel | 5 | Full-stack |

### Entregáveis
- [ ] Página de configurações do pixel
- [ ] Eventos automáticos configuráveis
- [ ] Modo de consentimento LGPD

---

## Sprint 10: Gestão de Equipe
**Duração:** 2 semanas
**Goal:** Colaboração em equipe

### User Stories
| ID | Título | SP | Responsável |
|----|--------|----| ------------|
| US-020 | Gestão de Usuários | 8 | Full-stack |

### Entregáveis
- [ ] Convite de usuários por email
- [ ] Sistema de roles
- [ ] Permissões por role

---

## Dependências Técnicas

```
┌──────────────┐
│   SPRINT 1   │
│   Pixel SDK  │
└──────┬───────┘
       │
       ▼
┌──────────────┐     ┌──────────────┐
│   SPRINT 2   │     │   SPRINT 4   │
│  Event API   │     │  OAuth Meta  │
└──────┬───────┘     └──────┬───────┘
       │                    │
       ▼                    ▼
┌──────────────┐     ┌──────────────┐
│   SPRINT 3   │     │   SPRINT 5   │
│   Sessions   │     │ Import Data  │
└──────┬───────┘     └──────┬───────┘
       │                    │
       └────────┬───────────┘
                │
                ▼
         ┌──────────────┐
         │   SPRINT 7   │
         │  Dashboard   │
         └──────┬───────┘
                │
                ▼
         ┌──────────────┐
         │   SPRINT 8   │
         │  Atribuição  │
         └──────────────┘
```

---

## Requisitos de Infraestrutura

### Para Sprint 1-2
- [ ] Subdomínio para CDN do pixel (ex: `pixel.fluxo.app`)
- [ ] Configuração de CORS no backend
- [ ] Redis em produção (já tem Docker)

### Para Sprint 4-6
- [ ] App no Meta for Developers (Business verification)
- [ ] Domínio verificado no Facebook
- [ ] Configuração de webhooks do Meta

### Para Sprint 7+
- [ ] Monitoramento de performance (APM)
- [ ] Cache layer para queries pesadas
- [ ] CDN para assets estáticos

---

## Métricas de Sucesso por Fase

### Fase 1 (Sprints 1-3)
- [ ] Pixel instalável em < 5 minutos
- [ ] 99% eventos capturados com sucesso
- [ ] Latência P95 < 200ms

### Fase 2 (Sprints 4-6)
- [ ] OAuth success rate > 95%
- [ ] Sync de dados em < 15 minutos
- [ ] Match rate CAPI > 50%

### Fase 3 (Sprints 7-10)
- [ ] Dashboard load time < 2s
- [ ] 80% usuários usando dashboard diariamente
- [ ] NPS > 50

---

*Roadmap criado em: 2026-02-02*
*Product Owner: Fluxo Dashboard Team*