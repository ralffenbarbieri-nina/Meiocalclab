import { BiosafetyCard } from '../types';

export interface PreBenchItem {
  id: string;
  label: string;
  detail: string;
}

export const PRE_BENCH_CHECKLIST: PreBenchItem[] = [
  {
    id: 'luvas',
    label: 'Luvas sem pó',
    detail: 'Nitrila ou látex sem amido higienizadas com álcool 70%.',
  },
  {
    id: 'alcool',
    label: 'Álcool 70%',
    detail: 'Superfície interna do fluxo e todos os frascos borrifados/limpos antes de entrar.',
  },
  {
    id: 'grades',
    label: 'Grades livres',
    detail: 'Nenhuma caixa, frasco ou papel obstruindo a tomada de ar frontal ou traseira.',
  },
  {
    id: 'ponteiras',
    label: 'Caixa de ponteiras fechada',
    detail: 'Manter fechada sempre que não estiver acoplando ponteira.',
  },
  {
    id: 'hipoclorito',
    label: 'Descarte com hipoclorito 2%',
    detail: 'Béquer ou frasco de descarte líquido abastecido e identificado dentro ou ao lado da área de trabalho.',
  },
  {
    id: 'celular',
    label: 'Celular guardado',
    detail: 'Fora da bancada e do fluxo laminar — alta carga microbiana de contato.',
  },
];

export const BIOSAFETY_CARDS: BiosafetyCard[] = [
  {
    id: 'luvas-po',
    category: 'EPIs e Luvas',
    title: 'Não usar luvas com pó (talco/amido)',
    ref: 'POP 26',
    critical: true,
    evitar: 'Entrar no fluxo laminar ou manipular linhagens e PBMCs/linfócitos usando luvas com pó.',
    comoFazer: 'Utilizar exclusivamente luvas de nitrila ou látex sem pó e higienizá-las com álcool 70% antes e durante o procedimento.',
    porQue: 'Partículas de pó/amido são imunogênicas: ativam monócitos e alteram respostas celulares (especialmente em culturas de linfócitos do POP 26), além de introduzirem particulados e contaminantes no meio.',
  },
  {
    id: 'ponteiras-contato',
    category: 'Ponteiras e Pipetas',
    title: 'Nunca encostar ou reutilizar ponteiras',
    evitar: 'Tocar a ponteira na borda do frasco, no gargalo, no meio de cultura alheio ou reutilizar a mesma ponteira entre soluções e linhagens diferentes.',
    comoFazer: 'Descartar a ponteira imediatamente após o uso ou a qualquer suspeita de contato. Manter a caixa fechada entre cada aspiração.',
    porQue: 'Um único toque transfere bactérias ou células de outra linhagem para o frasco estoque inteiro, gerando contaminação biológica ou cruzada irreversível.',
  },
  {
    id: 'bolhas-aerossois',
    category: 'Ponteiras e Pipetas',
    title: 'Evitar bolhas e aerossóis ao pipetar',
    evitar: 'Soltar o líquido rapidamente, soprar o segundo estágio dentro da solução ou homogeneizar com vigor excessivo.',
    comoFazer: 'Pipetar devagar encostando a ponteira na parede interna do poço ou frasco; inclinar levemente o tubo e respeitar o limite do primeiro estágio quando possível.',
    porQue: 'Bolhas e aerossóis carregam gotículas contaminantes para dentro da pipeta e para o ambiente do fluxo, além de causar estresse mecânico e morte celular.',
  },
  {
    id: 'grades-fluxo',
    category: 'Fluxo Laminar',
    title: 'Manter as grades do fluxo laminar livres',
    evitar: 'Apoiar caixas de ponteiras, frascos de álcool, tampas ou cadernos sobre as grades frontal e traseira de ventilação.',
    comoFazer: 'Organizar todos os materiais na zona central e lateral de trabalho, deixando no mínimo a faixa das grades completamente desobstruída.',
    porQue: 'Bloquear a grade quebra a cortina de ar estéril laminar, permitindo entrada de ar não filtrado da sala diretamente sobre as culturas abertas.',
  },
  {
    id: 'bracos-frascos',
    category: 'Fluxo Laminar',
    title: 'Não passar braços sobre frascos ou placas abertas',
    evitar: 'Alcançar materiais atrás de placas destampadas ou deixar tampas apoiadas para cima no fluxo.',
    comoFazer: 'Planejar o layout antes de abrir os frascos (sujos/descarte de um lado, estéreis do outro). Posicionar mãos lateralmente e tampar frascos logo após o uso.',
    porQue: 'O deslocamento dos braços desloca partículas e microrganismos da pele/jaleco diretamente para dentro do frasco aberto, rompendo a assepsia vertical.',
  },
  {
    id: 'banho-maria',
    category: 'Fontes de Contaminação',
    title: 'Cuidados com o banho-maria a 37 °C',
    evitar: 'Mergulhar a tampa do frasco na água do banho-maria ou levar o frasco molhado diretamente para o fluxo laminar.',
    comoFazer: 'Manter o nível de água abaixo do gargalo/tampa (usar flutuadores ou copos de apoio). Secar bem o frasco com papel e higienizar com álcool 70% antes de entrar no fluxo.',
    porQue: 'Água morna a 37 °C é um excelente meio de crescimento para bactérias e fungos, sendo uma das fontes mais comuns de contaminação em cultura celular.',
  },
  {
    id: 'gotas-gargalo',
    category: 'Fontes de Contaminação',
    title: 'Atenção a gotas no gargalo dos frascos',
    evitar: 'Entornar o meio rapidamente ou deixar gotículas escorrendo na rosca interna/externa do frasco e da tampa.',
    comoFazer: 'Preferir pipeta sorológica em vez de verter. Caso caia gota no gargalo, umedecer gaze estéril com álcool 70% e limpar a área externa (nunca dentro do meio).',
    porQue: 'A rosca externa acumula contaminantes da sala; uma gota de meio cria uma ponte líquida que conduz bactérias e fungos para o interior do frasco na estufa.',
  },
  {
    id: 'estufa-co2',
    category: 'Fontes de Contaminação',
    title: 'Cuidados com a estufa de CO₂',
    evitar: 'Deixar a porta aberta por longos períodos, apoiar placas diretamente na bandeja de água ou esquecer de repor água estéril.',
    comoFazer: 'Manter a bandeja inferior com água estéril/deionizada (trocar periodicamente conforme rotina do laboratório). Abrir a porta apenas o tempo necessário e organizar prateleiras.',
    porQue: 'A combinação de 37 °C e alta umidade favorece mofos e bactérias; oscilações de CO₂ também alteram rapidamente o pH tamponado pelo NaHCO₃.',
  },
  {
    id: 'vials-nitrogenio',
    category: 'Fontes de Contaminação',
    title: 'Vials retirados do nitrogênio líquido',
    evitar: 'Manusear criotubos sem EPI criogênico ou deixar o vial submerso na água do banho-maria acima da rosca durante o descongelamento.',
    comoFazer: 'Usar luvas criogênicas e proteção facial ao retirar do tanque. Descongelar segurando a tampa acima da água, secar e desinfetar com álcool 70% antes de abrir no fluxo.',
    porQue: 'Nitrogênio líquido infiltrado em vials mal vedados pode causar explosão térmica; além disso, tanques podem abrigar microrganismos viáveis na superfície externa do criotubo.',
  },
  {
    id: 'teste-lb',
    category: 'Fontes de Contaminação',
    title: 'Teste de esterilidade em meio LB (72 h)',
    evitar: 'Usar lotes recém-preparados de DMEM, RPMI ou PBS sem registrar ou testar contaminação.',
    comoFazer: 'Separar uma alíquota estéril do lote filtrado em tubo com meio LB (ou alíquota dedicada em estufa a 37 °C) e observar por 72 h quanto à turbidez antes de liberar para linhagens críticas.',
    porQue: 'Permite detectar falhas de filtração (membrana 0,22 µm rompida) ou contaminação de preparo antes que todo o estoque celular do laboratório seja comprometido.',
  },
  {
    id: 'contaminacao-cruzada',
    category: 'Fontes de Contaminação',
    title: 'Prevenção de contaminação cruzada',
    evitar: 'Manipular duas linhagens celulares diferentes ao mesmo tempo dentro do fluxo laminar ou usar a mesma alíquota de meio/tripsina/PBS para ambas.',
    comoFazer: 'Trabalhar uma linhagem por vez, fazer limpeza completa com álcool 70% entre trocas e manter alíquotas individuais rotuladas por linhagem e usuário.',
    porQue: 'Células de crescimento mais rápido (ex.: linhagens tumorais agressivas) substituem silenciosamente a cultura original, invalidando meses de experimentos sem mudar a cor do meio.',
  },
  {
    id: 'hipoclorito-2',
    category: 'Descarte e Químicos',
    title: 'Descarte líquido em hipoclorito 2%',
    evitar: 'Descartar sobrenadante de cultura, PBS lavado ou células vivas diretamente na pia ou em lixo comum.',
    comoFazer: 'Aspirar ou verter resíduos líquidos em frasco contendo hipoclorito de sódio a 2% (concentração final). Aguardar tempo de contato mínimo (≥ 30 min) antes do descarte apropriado e lavar ponteiras/frascos contaminados conforme plano de resíduos.',
    porQue: 'Inativa agentes biológicos e células viáveis antes da destinação final, reduzindo risco ocupacional e ambiental.',
  },
  {
    id: 'paraformaldeido',
    category: 'Descarte e Químicos',
    title: 'Paraformaldeído (PFA) em capela de exaustão',
    critical: true,
    evitar: 'Pesar, dissolver, aquecer ou pipetar paraformaldeído no fluxo laminar ou na bancada aberta.',
    comoFazer: 'Manipular PFA exclusivamente dentro da capela de exaustão química com luvas, óculos e jaleco. Descartar resíduos em frasco de resíduo químico apropriado (nunca em hipoclorito ou pia).',
    porQue: 'O PFA é tóxico, irritante e potencialmente carcinogênico por inalação. O fluxo laminar recircula o ar para a sala ou para o operador, não oferecendo proteção contra vapores químicos.',
  },
];

export interface ContaminationRow {
  type: string;
  mediumLook: string;
  microscopy: string;
  speed: string;
  action: string;
}

export const CONTAMINATION_TABLE: ContaminationRow[] = [
  {
    type: 'Bactérias',
    mediumLook: 'Fica turvo, opaco e frequentemente amarelo (queda brusca de pH). Pode formar película ou odor forte.',
    microscopy: 'Pontos ou bastonetes muito pequenos em movimento browniano ou deslocamento ativo entre as células.',
    speed: 'Muito rápida (12–48 h).',
    action: 'Não tentar "salvar" com antibiótico. Inativar em hipoclorito 2%, descartar frasco e investigar banho-maria, meio e alíquotas.',
  },
  {
    type: 'Fungos e Leveduras',
    mediumLook: 'Meio pode permanecer claro no início; colônias brancas/esverdeadas flutuantes (fungos filamentosos) ou leve turbidez rosada/amarelada com pH pouco alterado ou levemente ácido (leveduras).',
    microscopy: 'Leveduras: ovais/arredondadas com brotamentos. Fungos: hifas/filamentos longos e ramificados formando redes.',
    speed: 'Moderada a rápida (2–7 dias).',
    action: 'Fechar o frasco imediatamente sem agitar (esporos se dispersam!). Descartar em saco de risco biológico/hipoclorito e higienizar a estufa.',
  },
  {
    type: 'Contaminação Cruzada',
    mediumLook: 'Aparência normal (sem turbidez nem cheiro). Mudança inesperada na velocidade de acidificação do meio.',
    microscopy: 'Morfologia mista ou súbita alteração de forma, aderência e tempo de duplicação em relação à linhagem original.',
    speed: 'Silenciosa e progressiva (1–3 passagens).',
    action: 'Suspender experimentos com o frasco, descartar a cultura suspeita e retomar a partir de vial criopreservado autenticado e de alíquotas limpas.',
  },
];
