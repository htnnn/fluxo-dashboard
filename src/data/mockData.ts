export const dashboardData = {
    dateRange: { start: '2026-01-01', end: '2026-02-01' },

    trafego: {
        timeline: Array.from({ length: 30 }, (_, i) => ({
            data: `${i + 1}/02`,
            cpm: 40 + Math.random() * 10,
            cpc: 2.5 + Math.random() * 1.5,
            meta: 45 // Linha de meta
        })),
        heatmap: Array.from({ length: 168 }, (_, i) => {
            const hora = i % 24;
            // Simula pico entre 18h e 21h
            const weight = (hora >= 18 && hora <= 21) ? 0.8 : 0.2;
            return {
                dia: ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'][Math.floor(i / 24)],
                hora,
                intensidade: Math.random() * weight + 0.1,
                conversoes: Math.floor(Math.random() * 10 * weight)
            };
        })
    },

    receita: {
        mix: [
            { servico: 'Lançamentos', valor: 450000, percentual: 45 },
            { servico: 'Mentorias', valor: 280000, percentual: 28 },
            { servico: 'B2B', valor: 180000, percentual: 18 },
            { servico: 'Outros', valor: 90000, percentual: 9 }
        ]
    },

    funil: {
        etapas: [
            { nome: 'Tráfego', custo: 15000, leads: 5000, custoUnitario: 3, custoAcumulado: 15 },
            { nome: 'Lead', custo: 8000, leads: 2000, custoUnitario: 4, custoAcumulado: 23 },
            { nome: 'Inscrito', custo: 12000, leads: 800, custoUnitario: 15, custoAcumulado: 35 },
            { nome: 'Presente', custo: 5000, leads: 240, custoUnitario: 20.8, custoAcumulado: 40 },
            { nome: 'Venda', custo: 0, leads: 12, custoUnitario: 3333, custoAcumulado: 40 }
        ]
    },

    social: {
        radar: [
            { metrica: 'Alcance', instagram: 85, linkedin: 62 },
            { metrica: 'Engajamento', instagram: 72, linkedin: 78 },
            { metrica: 'Crescimento', instagram: 90, linkedin: 45 },
            { metrica: 'Conversão', instagram: 35, linkedin: 68 },
            { metrica: 'Salvamentos', instagram: 88, linkedin: 30 }
        ]
    },

    ltv: [
        { servico: 'Mentoria Recorrente', valor: 45000 },
        { servico: 'B2B Anual', valor: 38000 },
        { servico: 'Lançamento Premium', valor: 28000 },
        { servico: 'Consultoria Pontual', valor: 12000 }
    ],

    sparklines: {
        roas: [1, 2, 2.5, 2, 3, 4, 4.2],
        nps: [8, 8.5, 8, 9, 9.2, 9.2]
    }
}
