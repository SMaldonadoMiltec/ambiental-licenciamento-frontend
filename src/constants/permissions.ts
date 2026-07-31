export const PERM = {
  DASHBOARD: "dashboard",
  EMPREENDIMENTOS: "empreendimentos",
  SOLICITACAO_PROCESSOS: "solicitacao_de_processos",
  CONSULTA_PUBLICA: "consulta_publica",
  NOTIFICACOES: "notificacoes",
  PRE_PROCESSOS: "pre_processos",
  MINHA_PAUTA: "minha_pauta",
  PAUTA_GERAL: "pauta_geral",
  PROCESSOS_DEFERIDOS: "processos_deferidos",
  ASSINATURA_DIGITAL: "assinatura_digital",
  ATIVIDADES: "atividades",
  TIPO_LICENCA: "tipo_licenca",
  TIPO_PROCESSO: "tipo_processo",
  ACTIVITY_GROUP: "grupo_atividades",
  DETERMINANTES: "determinantes",
  PORTE_EMPREENDIMENTO: "porte_empreendimento",
  POTENCIAL_POLUIDOR: "potencial_poluidor",
  UNIDADE_MEDIDA: "unidade_medida",
  CONFIG_SISTEMA: "config_sistema",
  CONFIG_COBRANCA: "config_cobranca",
  DOCUMENTACAO: "documentacao",
  TIPO_ESTUDO: "tipo_estudo",
} as const;

export const ACTIONS = {
  VIEW: "view",
  INSERT: "insert",
  UPDATE: "update",
  DELETE: "delete",
  RETIFICARPROCESSO: "retificarprocesso"
} as const;

export type PermModule = (typeof PERM)[keyof typeof PERM];

