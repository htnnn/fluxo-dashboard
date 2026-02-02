# Fluxo Dashboard - Product Backlog
## Sistema de Métricas com Integração Facebook & Pixel de Rastreamento

---

## Legenda de Prioridade
- 🔴 **MUST** - Crítico para MVP
- 🟠 **SHOULD** - Importante
- 🟡 **COULD** - Desejável
- ⚪ **WON'T** - Não nesta versão

## Estimativa de Story Points
| SP | Descrição |
|----|-----------|
| 1 | Trivial (< 2h) |
| 2 | Pequeno (2-4h) |
| 3 | Médio (4-8h) |
| 5 | Grande (1-2 dias) |
| 8 | Muito grande (2-3 dias) |
| 13 | Épico (precisa quebrar) |

---

# EPIC 1: Sistema de Pixel de Rastreamento

## US-001: Geração de Pixel por Tenant 🔴
**Como** administrador do tenant
**Quero** gerar um código de pixel único
**Para** rastrear eventos no meu site

### Critérios de Aceitação
- [ ] Sistema gera um ID único por tenant (formato: FP-XXXXXX)
- [ ] Código JavaScript do pixel é gerado automaticamente
- [ ] Código inclui instruções de instalação
- [ ] Pixel é associado ao tenant no banco de dados
- [ ] Dashboard mostra status de instalação do pixel

### Tasks Técnicas
- [ ] Criar tabela `pixel_configs` no schema Prisma
- [ ] Criar endpoint `POST /pixels` para gerar pixel
- [ ] Criar endpoint `GET /pixels/:tenantId/code` para obter código
- [ ] Criar componente de UI para exibir/copiar código

**Story Points:** 5
**Sprint:** 1

---

## US-002: SDK JavaScript do Pixel 🔴
**Como** desenvolvedor do cliente
**Quero** um SDK JavaScript simples de integrar
**Para** enviar eventos de rastreamento facilmente

### Critérios de Aceitação
- [ ] SDK carrega de forma assíncrona (não bloqueia página)
- [ ] Tamanho do bundle < 5KB gzipped
- [ ] Método `fluxoPixel.track(eventName, properties)` disponível
- [ ] Auto-captura de PageView ao carregar
- [ ] Identificação automática de sessão (cookie first-party)
- [ ] Queue de eventos offline (localStorage)
- [ ] Retry automático em caso de falha

### Eventos Padrão Suportados
```javascript
fluxoPixel.track('PageView');
fluxoPixel.track('Lead', { email, phone, name });
fluxoPixel.track('InitiateCheckout', { value, currency, product_id });
fluxoPixel.track('Purchase', { value, currency, transaction_id });
fluxoPixel.track('WebinarJoin', { webinar_id });
```

### Tasks Técnicas
- [ ] Criar projeto `fluxo-pixel-sdk` em TypeScript
- [ ] Implementar core do SDK com queue e retry
- [ ] Configurar build com Rollup/esbuild
- [ ] Criar CDN para servir SDK (ex: pixel.fluxo.app)
- [ ] Escrever testes unitários

**Story Points:** 8
**Sprint:** 1-2

---

## US-003: API de Ingestão de Eventos 🔴
**Como** SDK do pixel
**Quero** enviar eventos para uma API de alta performance
**Para** garantir que nenhum evento seja perdido

### Critérios de Aceitação
- [ ] Endpoint `POST /events/track` aceita batch de eventos
- [ ] Latência P95 < 100ms
- [ ] Suporta CORS para qualquer origem
- [ ] Validação de pixel_id contra tenant
- [ ] Rate limiting por pixel_id (1000 req/min)
- [ ] Resposta 202 Accepted (processamento async)
- [ ] Eventos são enfileirados no Redis/BullMQ

### Payload de Evento
```json
{
  "pixel_id": "FP-ABC123",
  "events": [
    {
      "event_id": "uuid-v4",
      "event_name": "PageView",
      "event_time": 1706889600,
      "event_url": "https://site.com/page",
      "user_data": {
        "client_id": "cookie-id",
        "user_agent": "...",
        "ip_address": "hashed"
      },
      "custom_data": {}
    }
  ]
}
```

### Tasks Técnicas
- [ ] Criar módulo `events` no NestJS
- [ ] Implementar EventsController com endpoint de tracking
- [ ] Configurar BullMQ para fila de eventos
- [ ] Criar EventsProcessor para processar fila
- [ ] Implementar rate limiting com Redis
- [ ] Adicionar métricas de latência

**Story Points:** 8
**Sprint:** 2

---

## US-004: Processamento e Persistência de Eventos 🔴
**Como** sistema
**Quero** processar eventos da fila e persistir no banco
**Para** disponibilizar dados para análise

### Critérios de Aceitação
- [ ] Worker processa eventos da fila Redis
- [ ] Eventos são salvos na tabela `Event`
- [ ] Deduplicação por event_id
- [ ] Enriquecimento com geolocalização (opcional)
- [ ] Associação com Lead quando email/phone presente
- [ ] Criação automática de Lead se não existir

### Tasks Técnicas
- [ ] Criar EventProcessor service
- [ ] Implementar lógica de deduplicação
- [ ] Criar/atualizar Lead automaticamente
- [ ] Adicionar índices para performance
- [ ] Implementar dead letter queue para falhas

**Story Points:** 5
**Sprint:** 2

---

## US-005: Identificação de Sessões e Usuários 🔴
**Como** sistema de rastreamento
**Quero** identificar sessões e usuários únicos
**Para** calcular métricas de engajamento corretamente

### Critérios de Aceitação
- [ ] Cookie first-party `_fp_id` com duração de 1 ano
- [ ] Session ID com timeout de 30 minutos
- [ ] Merge de sessões quando usuário se identifica (email)
- [ ] Fingerprinting básico como fallback (user-agent + screen)
- [ ] Contagem de usuários únicos precisa

### Tasks Técnicas
- [ ] Implementar lógica de sessão no SDK
- [ ] Criar tabela `sessions` no schema
- [ ] Implementar merge de identidades no backend
- [ ] Adicionar campo `anonymous_id` e `identified_id` em Lead

**Story Points:** 5
**Sprint:** 3

---

## US-006: Verificação de Instalação do Pixel 🟠
**Como** usuário do dashboard
**Quero** verificar se meu pixel está instalado corretamente
**Para** ter certeza que os dados estão sendo coletados

### Critérios de Aceitação
- [ ] Botão "Verificar Instalação" no dashboard
- [ ] Sistema verifica se eventos foram recebidos nas últimas 24h
- [ ] Mostra status: "Ativo", "Inativo", "Nunca instalado"
- [ ] Lista últimos 5 eventos recebidos para debug
- [ ] Mostra páginas onde o pixel foi detectado

### Tasks Técnicas
- [ ] Criar endpoint `GET /pixels/:id/status`
- [ ] Criar componente de verificação no frontend
- [ ] Implementar query de últimos eventos

**Story Points:** 3
**Sprint:** 3

---

# EPIC 2: Integração com Meta Ads (Facebook)

## US-007: OAuth com Facebook Business 🔴
**Como** usuário do dashboard
**Quero** conectar minha conta do Meta Business
**Para** importar dados das minhas campanhas

### Critérios de Aceitação
- [ ] Botão "Conectar Facebook" na página de integrações
- [ ] Fluxo OAuth 2.0 com Facebook
- [ ] Solicitação de permissões: `ads_read`, `ads_management`, `business_management`
- [ ] Token armazenado de forma segura (criptografado)
- [ ] Refresh automático do token antes de expirar
- [ ] Possibilidade de desconectar conta

### Tasks Técnicas
- [ ] Criar app no Meta for Developers
- [ ] Implementar OAuth flow no backend (callback, token exchange)
- [ ] Criar tabela `meta_connections` ou usar `Integration`
- [ ] Implementar refresh token job
- [ ] Criar UI de conexão no frontend

**Story Points:** 8
**Sprint:** 4

---

## US-008: Seleção de Contas de Anúncios 🔴
**Como** usuário conectado ao Facebook
**Quero** selecionar quais contas de anúncios importar
**Para** ver apenas os dados relevantes para mim

### Critérios de Aceitação
- [ ] Lista todas as contas de anúncios disponíveis
- [ ] Mostra nome, ID e status de cada conta
- [ ] Permite selecionar múltiplas contas
- [ ] Salva seleção por tenant
- [ ] Possibilidade de alterar seleção depois

### Tasks Técnicas
- [ ] Integrar com Meta Marketing API `/me/adaccounts`
- [ ] Criar tabela `ad_accounts` no schema
- [ ] Criar endpoint `GET /meta/ad-accounts`
- [ ] Criar endpoint `POST /meta/ad-accounts/select`
- [ ] Criar UI de seleção de contas

**Story Points:** 5
**Sprint:** 4

---

## US-009: Importação de Campanhas 🔴
**Como** sistema
**Quero** importar campanhas das contas selecionadas
**Para** associar gastos com conversões

### Critérios de Aceitação
- [ ] Importa todas as campanhas das contas selecionadas
- [ ] Dados importados: id, nome, status, objetivo, datas
- [ ] Importa estrutura: Campaign → Ad Set → Ad
- [ ] Sincronização inicial ao conectar conta
- [ ] Atualização incremental a cada 15 minutos

### Campos da Campanha
```
- campaign_id
- campaign_name
- status (ACTIVE, PAUSED, DELETED)
- objective (CONVERSIONS, TRAFFIC, LEAD_GENERATION...)
- daily_budget / lifetime_budget
- start_time / stop_time
```

### Tasks Técnicas
- [ ] Integrar com Meta API `/campaigns`
- [ ] Criar/atualizar tabelas de campanha no Prisma
- [ ] Implementar sync job com BullMQ
- [ ] Criar endpoint `GET /campaigns` com filtros
- [ ] Implementar paginação para APIs do Meta

**Story Points:** 8
**Sprint:** 5

---

## US-010: Importação de Métricas de Ads 🔴
**Como** sistema
**Quero** importar métricas de performance dos anúncios
**Para** calcular ROI e otimizar campanhas

### Critérios de Aceitação
- [ ] Importa métricas diárias por campanha/adset/ad
- [ ] Métricas: spend, impressions, reach, clicks, cpc, cpm, ctr
- [ ] Importa conversões reportadas pelo Meta (leads, purchases)
- [ ] Histórico de até 90 dias na primeira sync
- [ ] Atualização diária para dados do dia anterior

### Tasks Técnicas
- [ ] Integrar com Meta Insights API
- [ ] Atualizar tabela `AdMetric` no schema
- [ ] Implementar agregação por período
- [ ] Criar job de sync de métricas
- [ ] Implementar cache para queries frequentes

**Story Points:** 8
**Sprint:** 5

---

## US-011: Envio de Conversões (Conversions API) 🟠
**Como** sistema
**Quero** enviar eventos de conversão para o Meta via CAPI
**Para** melhorar a otimização das campanhas

### Critérios de Aceitação
- [ ] Eventos de Purchase, Lead, InitiateCheckout enviados
- [ ] Match de usuário via email, phone, fbclid, fbc cookie
- [ ] Deduplicação com eventos do Pixel do Facebook
- [ ] Event ID único para evitar duplicação
- [ ] Relatório de eventos enviados e match rate

### Payload CAPI
```json
{
  "event_name": "Purchase",
  "event_time": 1706889600,
  "user_data": {
    "em": "hashed_email",
    "ph": "hashed_phone",
    "fbc": "fb.1.123.456",
    "fbp": "fb.1.789.012"
  },
  "custom_data": {
    "value": 997.00,
    "currency": "BRL"
  },
  "event_source_url": "https://site.com/thankyou",
  "action_source": "website"
}
```

### Tasks Técnicas
- [ ] Integrar com Meta Conversions API
- [ ] Capturar fbclid e cookies fb no pixel
- [ ] Implementar hash SHA256 de PII
- [ ] Criar job de envio de eventos
- [ ] Implementar retry e logging

**Story Points:** 8
**Sprint:** 6

---

# EPIC 3: Dashboard de Métricas Unificado

## US-012: Visão Geral de Performance 🔴
**Como** gestor de tráfego
**Quero** ver métricas consolidadas de todas as campanhas
**Para** entender rapidamente a performance geral

### Critérios de Aceitação
- [ ] Cards com KPIs principais: Investido, Resultado, CPR, ROAS
- [ ] Comparação com período anterior (% variação)
- [ ] Filtro por período (hoje, 7d, 30d, custom)
- [ ] Filtro por conta de anúncios
- [ ] Filtro por campanha
- [ ] Dados atualizados em tempo real

### Tasks Técnicas
- [ ] Criar endpoint `GET /metrics/overview`
- [ ] Implementar agregação de métricas no backend
- [ ] Atualizar componente SummaryKpiCard
- [ ] Implementar cálculo de variação percentual

**Story Points:** 5
**Sprint:** 7

---

## US-013: Tabela de Campanhas com Métricas 🔴
**Como** gestor de tráfego
**Quero** ver todas as campanhas em uma tabela com métricas
**Para** comparar performance entre campanhas

### Critérios de Aceitação
- [ ] Tabela com colunas: Campanha, Status, Gasto, Resultado, CPR, ROAS
- [ ] Ordenação por qualquer coluna
- [ ] Filtro por status (ativa, pausada, todas)
- [ ] Busca por nome de campanha
- [ ] Paginação ou scroll infinito
- [ ] Drill-down para Ad Sets ao clicar

### Tasks Técnicas
- [ ] Criar endpoint `GET /campaigns/metrics`
- [ ] Criar componente CampaignsTable
- [ ] Implementar sorting e filtering
- [ ] Implementar drill-down para hierarquia

**Story Points:** 5
**Sprint:** 7

---

## US-014: Gráfico de Tendência de Gastos e Resultados 🔴
**Como** gestor de tráfego
**Quero** ver a evolução de gastos e resultados ao longo do tempo
**Para** identificar tendências e anomalias

### Critérios de Aceitação
- [ ] Gráfico de linhas com eixo duplo (gasto + resultado)
- [ ] Granularidade automática (hora/dia/semana/mês)
- [ ] Hover mostra valores detalhados
- [ ] Possibilidade de selecionar métricas a exibir
- [ ] Comparação com período anterior (linha pontilhada)

### Tasks Técnicas
- [ ] Criar endpoint `GET /metrics/timeseries`
- [ ] Implementar agregação por período
- [ ] Adaptar ComboChart existente
- [ ] Adicionar seletor de métricas

**Story Points:** 5
**Sprint:** 7

---

## US-015: Funil de Conversão 🔴
**Como** gestor de tráfego
**Quero** ver um funil visual das conversões
**Para** identificar onde estou perdendo leads

### Critérios de Aceitação
- [ ] Funil: Impressões → Cliques → PageViews → Leads → Sales
- [ ] Taxa de conversão entre cada etapa
- [ ] Valores absolutos e percentuais
- [ ] Filtro por campanha/período
- [ ] Comparação visual com benchmark

### Tasks Técnicas
- [ ] Criar endpoint `GET /metrics/funnel`
- [ ] Correlacionar dados do Meta com eventos do Pixel
- [ ] Adaptar WaterfallFunnelChart existente
- [ ] Calcular taxas de conversão

**Story Points:** 5
**Sprint:** 8

---

## US-016: Atribuição de Conversões 🟠
**Como** gestor de tráfego
**Quero** ver qual campanha gerou cada conversão
**Para** saber onde investir mais

### Critérios de Aceitação
- [ ] Lista de conversões com campanha atribuída
- [ ] Modelo de atribuição: último clique (MVP)
- [ ] Janela de atribuição configurável (7d, 28d)
- [ ] Mostra receita atribuída por campanha
- [ ] Exportação para CSV

### Tasks Técnicas
- [ ] Criar tabela `attributions` no schema
- [ ] Implementar lógica de atribuição último clique
- [ ] Criar endpoint `GET /attributions`
- [ ] Criar componente de visualização
- [ ] Implementar export CSV

**Story Points:** 8
**Sprint:** 8

---

## US-017: Relatório de Eventos do Pixel 🟠
**Como** usuário do dashboard
**Quero** ver todos os eventos capturados pelo pixel
**Para** debugar e validar o rastreamento

### Critérios de Aceitação
- [ ] Lista de eventos em tempo real
- [ ] Filtro por tipo de evento
- [ ] Filtro por período
- [ ] Detalhes do evento ao clicar (URL, user data, custom data)
- [ ] Contagem por tipo de evento

### Tasks Técnicas
- [ ] Criar endpoint `GET /events` com filtros
- [ ] Criar componente EventsTable
- [ ] Implementar real-time updates (polling ou WebSocket)
- [ ] Criar drawer de detalhes do evento

**Story Points:** 5
**Sprint:** 8

---

# EPIC 4: Configurações e Integrações

## US-018: Página de Integrações 🔴
**Como** administrador
**Quero** uma página central para gerenciar integrações
**Para** conectar todas as minhas fontes de dados

### Critérios de Aceitação
- [ ] Lista de integrações disponíveis (Meta Ads, Hotmart, etc)
- [ ] Status de conexão de cada integração
- [ ] Botão para conectar/desconectar
- [ ] Data da última sincronização
- [ ] Logs de erros de sincronização

### Tasks Técnicas
- [ ] Criar página `/settings/integrations`
- [ ] Criar componente IntegrationCard
- [ ] Implementar endpoints de status
- [ ] Criar sistema de logs de integração

**Story Points:** 5
**Sprint:** 4

---

## US-019: Configurações do Pixel 🟠
**Como** administrador
**Quero** configurar comportamentos do pixel
**Para** customizar o rastreamento para meu negócio

### Critérios de Aceitação
- [ ] Configurar eventos automáticos (PageView, scroll, cliques)
- [ ] Lista de domínios permitidos
- [ ] Modo de consentimento (LGPD)
- [ ] Configurar timeout de sessão
- [ ] Eventos customizados (mapeamento de seletores CSS)

### Tasks Técnicas
- [ ] Criar página `/settings/pixel`
- [ ] Criar endpoint PATCH /pixels/:id/config
- [ ] Implementar validação de domínios
- [ ] Adicionar configurações no SDK

**Story Points:** 5
**Sprint:** 9

---

## US-020: Gestão de Usuários do Tenant 🟡
**Como** administrador
**Quero** convidar outros usuários para meu workspace
**Para** que minha equipe possa acessar o dashboard

### Critérios de Aceitação
- [ ] Convidar usuário por email
- [ ] Definir role: Admin, Manager, Viewer
- [ ] Listar usuários do tenant
- [ ] Remover usuário do tenant
- [ ] Viewer não pode alterar configurações

### Tasks Técnicas
- [ ] Criar página `/settings/team`
- [ ] Criar endpoint POST /invites
- [ ] Implementar email de convite
- [ ] Aplicar guards de permissão

**Story Points:** 8
**Sprint:** 10

---

# Resumo do Backlog

## Por Prioridade

| Prioridade | Quantidade | Story Points |
|------------|------------|--------------|
| 🔴 MUST    | 14         | 88           |
| 🟠 SHOULD  | 5          | 29           |
| 🟡 COULD   | 1          | 8            |
| **Total**  | **20**     | **125**      |

## Por Sprint (Sugestão)

| Sprint | User Stories | Story Points | Foco |
|--------|--------------|--------------|------|
| 1 | US-001, US-002 | 13 | Fundação do Pixel |
| 2 | US-003, US-004 | 13 | API de Eventos |
| 3 | US-005, US-006 | 8 | Sessões e Verificação |
| 4 | US-007, US-008, US-018 | 18 | OAuth Meta |
| 5 | US-009, US-010 | 16 | Importação Meta |
| 6 | US-011 | 8 | Conversions API |
| 7 | US-012, US-013, US-014 | 15 | Dashboard Básico |
| 8 | US-015, US-016, US-017 | 18 | Funil e Atribuição |
| 9 | US-019 | 5 | Config Pixel |
| 10 | US-020 | 8 | Gestão de Equipe |

---

*Última atualização: 2026-02-02*
*Product Owner: Fluxo Dashboard Team*