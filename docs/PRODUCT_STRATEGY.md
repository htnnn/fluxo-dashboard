# Fluxo Dashboard - Product Strategy
## Sistema de Métricas com Integração Facebook & Pixel de Rastreamento

---

## 1. Visão do Produto

### Declaração de Visão
Ser a plataforma unificada de analytics para negócios digitais que permite rastrear, atribuir e otimizar cada real investido em marketing - do primeiro clique até a venda final.

### Proposta de Valor
- **Para**: Infoprodutores, agências e gestores de tráfego
- **Que precisam de**: Visibilidade completa do funil de vendas e ROI real
- **O Fluxo Dashboard é**: Uma plataforma de métricas unificadas
- **Que oferece**: Rastreamento próprio (pixel), integração com Meta Ads e atribuição de conversões
- **Diferente de**: Soluções como Google Analytics ou Meta Business Suite
- **Porque**: Oferece rastreamento server-side, atribuição multi-touch e dashboard unificado

---

## 2. OKRs - Objetivos e Resultados-Chave

### Objetivo 1: Implementar Sistema de Rastreamento (Pixel Próprio)
| KR | Descrição | Meta | Métrica |
|----|-----------|------|---------|
| 1.1 | Taxa de eventos capturados com sucesso | 99.5% | Events tracked / Events fired |
| 1.2 | Latência média de processamento de eventos | < 100ms | P95 latency |
| 1.3 | Cobertura de páginas rastreadas por cliente | 100% | Pages tracked / Total pages |

### Objetivo 2: Integrar com Meta Ads (Facebook)
| KR | Descrição | Meta | Métrica |
|----|-----------|------|---------|
| 2.1 | Sincronização de campanhas ativas | 100% | Campaigns synced / Total campaigns |
| 2.2 | Precisão de custos importados | 99.9% | Matched spend / Meta reported spend |
| 2.3 | Tempo de atualização de métricas | < 15min | Sync frequency |

### Objetivo 3: Entregar Dashboard de Métricas Unificado
| KR | Descrição | Meta | Métrica |
|----|-----------|------|---------|
| 3.1 | Adoção do dashboard pelos usuários | 80% DAU | Daily active users / Total users |
| 3.2 | Tempo para primeiro insight | < 5min | Time to first insight |
| 3.3 | NPS do módulo de métricas | > 50 | Net Promoter Score |

---

## 3. Arquitetura do Sistema

### 3.1 Pixel de Rastreamento (Fluxo Pixel)

```
┌─────────────────────────────────────────────────────────────────────┐
│                         WEBSITE DO CLIENTE                          │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  <script src="https://pixel.fluxo.app/fp.js?id=FP-XXX">    │   │
│  └─────────────────────────────────────────────────────────────┘   │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     FLUXO PIXEL COLLECTOR                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ Edge Worker  │→ │ Event Queue  │→ │ Event Processor (Redis)  │  │
│  │ (Cloudflare) │  │ (Kafka/SQS)  │  │                          │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    FLUXO BACKEND (NestJS)                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │ Event Ingest │→ │ Attribution  │→ │ Lead/Event Storage       │  │
│  │ Service      │  │ Engine       │  │ (PostgreSQL)             │  │
│  └──────────────┘  └──────────────┘  └──────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.2 Integração Meta Ads (Facebook)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    META ADS INTEGRATION                             │
│                                                                     │
│  ┌──────────────────────┐        ┌─────────────────────────────┐   │
│  │ OAuth Flow           │        │ Conversions API (CAPI)      │   │
│  │ - Login with Facebook│        │ - Server-to-Server Events   │   │
│  │ - Scope: ads_read    │        │ - Match Keys (email, phone) │   │
│  └──────────────────────┘        └─────────────────────────────┘   │
│                                                                     │
│  ┌──────────────────────┐        ┌─────────────────────────────┐   │
│  │ Marketing API        │        │ Webhooks                    │   │
│  │ - Campaigns          │        │ - Real-time updates         │   │
│  │ - Ad Sets            │        │ - Lead forms                │   │
│  │ - Ads                │        │                             │   │
│  │ - Insights (metrics) │        │                             │   │
│  └──────────────────────┘        └─────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 4. Métricas-Chave (KPIs)

### Métricas de Aquisição (do Meta Ads)
| Métrica | Descrição | Fórmula |
|---------|-----------|---------|
| Impressões | Total de exibições dos anúncios | Sum(impressions) |
| Alcance | Pessoas únicas alcançadas | Sum(reach) |
| CTR | Taxa de cliques | Clicks / Impressions × 100 |
| CPC | Custo por clique | Spend / Clicks |
| CPM | Custo por mil impressões | (Spend / Impressions) × 1000 |

### Métricas de Engajamento (do Pixel)
| Métrica | Descrição | Fórmula |
|---------|-----------|---------|
| Page Views | Visualizações de página | Count(PAGE_VIEW events) |
| Session Duration | Tempo médio de sessão | Avg(session_end - session_start) |
| Bounce Rate | Taxa de rejeição | Single page sessions / Total sessions |
| Scroll Depth | Profundidade de rolagem | Avg(max_scroll_percentage) |

### Métricas de Conversão (Atribuídas)
| Métrica | Descrição | Fórmula |
|---------|-----------|---------|
| Leads | Total de leads gerados | Count(LEAD events) |
| CPL | Custo por lead | Spend / Leads |
| Conversões | Total de vendas | Count(PURCHASE events) |
| CPA | Custo por aquisição | Spend / Conversions |
| ROAS | Retorno sobre gasto | Revenue / Spend |
| LTV | Valor do tempo de vida | Sum(revenue) / Unique customers |

---

## 5. Eventos do Pixel

### Eventos Padrão
```javascript
// Visualização de página
fluxoPixel.track('PageView', {
  page_title: document.title,
  page_url: window.location.href
});

// Lead capturado
fluxoPixel.track('Lead', {
  email: 'user@email.com',
  source: 'landing_page',
  form_id: 'newsletter'
});

// Início de checkout
fluxoPixel.track('InitiateCheckout', {
  value: 997.00,
  currency: 'BRL',
  product_id: 'curso-xyz'
});

// Compra realizada
fluxoPixel.track('Purchase', {
  value: 997.00,
  currency: 'BRL',
  transaction_id: 'TXN-123',
  product_id: 'curso-xyz'
});

// Webinar
fluxoPixel.track('WebinarJoin', {
  webinar_id: 'webinar-abc',
  email: 'user@email.com'
});
```

### Eventos Customizados
```javascript
// Qualquer evento customizado
fluxoPixel.track('CustomEvent', {
  event_name: 'video_watched',
  video_id: 'video-123',
  watch_percentage: 75
});
```

---

## 6. Análise Competitiva

| Feature | Fluxo | Google Analytics | Hotmart Analytics | Meta Business |
|---------|-------|------------------|-------------------|---------------|
| Pixel próprio | ✅ | ❌ (GA) | ❌ | ❌ (FB Pixel) |
| Server-side tracking | ✅ | ✅ (GA4) | ❌ | ✅ (CAPI) |
| Atribuição multi-touch | ✅ | ✅ | ❌ | ✅ |
| Dashboard unificado | ✅ | ❌ | ❌ | ❌ |
| Integração Hotmart | ✅ | ❌ | ✅ | ❌ |
| Custo real de ads | ✅ | ❌ | ❌ | ✅ |
| ROAS real | ✅ | ❌ | Parcial | Parcial |

---

## 7. Riscos e Mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Mudanças na API do Meta | Alto | Média | Versionar API, monitorar changelog |
| Bloqueadores de anúncios | Médio | Alta | Server-side tracking, first-party domain |
| LGPD/GDPR compliance | Alto | Baixa | Consent management, data anonymization |
| Rate limits do Meta | Médio | Média | Caching, request batching |
| Perda de dados de eventos | Alto | Baixa | Event queue com retry, deduplication |

---

## 8. Cronograma Sugerido

### Fase 1: Fundação (Sprints 1-2)
- Setup da infraestrutura de eventos
- Implementação básica do pixel
- Modelo de dados para eventos

### Fase 2: Pixel Completo (Sprints 3-4)
- SDK JavaScript do pixel
- API de ingestão de eventos
- Identificação de usuários/sessões

### Fase 3: Integração Meta (Sprints 5-6)
- OAuth com Facebook
- Importação de campanhas e métricas
- Sincronização automática

### Fase 4: Dashboard (Sprints 7-8)
- Visualização de métricas unificadas
- Atribuição de conversões
- Relatórios e exports

### Fase 5: Conversions API (Sprint 9-10)
- Envio server-to-server para Meta
- Match de eventos com campanhas
- Otimização de campanhas

---

*Documento gerado em: 2026-02-02*
*Product Owner: Fluxo Dashboard Team*
