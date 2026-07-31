import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import MainLayout from '@layouts/MainLayout'
import { ProtectedRoute } from '@components/ProtectedRoute'
import { ROUTES } from '@constants/routes'
import { PERM, ACTIONS } from '@constants/permissions'

export const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    lazy: async () => ({ Component: (await import('@pages/Login/index')).default }),
  },
  {
    path: '/mapa/:fileId',
    lazy: async () => ({ Component: (await import('@pages/Mapa/index')).default }),
  },
  {
    path: ROUTES.NOT_FOUND,
    lazy: async () => ({ Component: (await import('@pages/NotFound/index')).default }),
  },
  {
    path: ROUTES.UNAUTHORIZED,
    lazy: async () => ({ Component: (await import('@pages/Unauthorized/index')).default }),
  },
  {
    path: '/',
    element: <ProtectedRoute><MainLayout /></ProtectedRoute>,
    children: [
      {
        index: true,
        element: <Navigate to={ROUTES.DASHBOARD} replace />,
      },
      {
        element: <ProtectedRoute module={PERM.DASHBOARD}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.DASHBOARD,
          lazy: async () => ({ Component: (await import('@pages/Dashboard/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.SOLICITACAO_PROCESSOS}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.SOLICITACAO_PROCESSOS.LIST,
          lazy: async () => ({ Component: (await import('@pages/SolicitacaoProcessos/search')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.SOLICITACAO_PROCESSOS} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.SOLICITACAO_PROCESSOS.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/SolicitacaoProcessos/detail/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.SOLICITACAO_PROCESSOS} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.SOLICITACAO_PROCESSOS.CREATE,
          lazy: async () => ({ Component: (await import('@pages/SolicitacaoProcessos/createUpdate/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.SOLICITACAO_PROCESSOS} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [
          {
            path: ROUTES.SOLICITACAO_PROCESSOS.EDIT(':id'),
            lazy: async () => ({ Component: (await import('@pages/SolicitacaoProcessos/createUpdate/index')).default }),
          },
          {
            path: ROUTES.SOLICITACAO_PROCESSOS.RETIFICAR(':id'),
            lazy: async () => ({ Component: (await import('@pages/SolicitacaoProcessos/retificar/index')).default }),
          },
        ],
      },
      {
        element: <ProtectedRoute module={PERM.ATIVIDADES}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.ATIVIDADES.LIST,
          lazy: async () => ({ Component: (await import('@pages/Atividade/search')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.ATIVIDADES} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.ATIVIDADES.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/Atividade/detail')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.ATIVIDADES} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.ATIVIDADES.CREATE,
          lazy: async () => ({ Component: (await import('@pages/Atividade/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.ATIVIDADES} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.ATIVIDADES.EDIT(':id'),
          lazy: async () => ({ Component: (await import('@pages/Atividade/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.DETERMINANTES}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.DETERMINANTES.LIST,
          lazy: async () => ({ Component: (await import('@pages/Determinante/search')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.DETERMINANTES} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.DETERMINANTES.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/Determinante/detail')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.DETERMINANTES} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.DETERMINANTES.CREATE,
          lazy: async () => ({ Component: (await import('@pages/Determinante/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.DETERMINANTES} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.DETERMINANTES.EDIT(':id'),
          lazy: async () => ({ Component: (await import('@pages/Determinante/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.ACTIVITY_GROUP}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.LIST,
          lazy: async () => ({ Component: (await import('@pages/ActivityGroup/search')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.ACTIVITY_GROUP} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/ActivityGroup/detail')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.ACTIVITY_GROUP} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.CREATE,
          lazy: async () => ({ Component: (await import('@pages/ActivityGroup/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.ACTIVITY_GROUP} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.EDIT(':id'),
          lazy: async () => ({ Component: (await import('@pages/ActivityGroup/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.TIPO_PROCESSO}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.TIPO_PROCESSO.LIST,
          lazy: async () => ({ Component: (await import('@pages/TipoProcesso/search')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.TIPO_PROCESSO} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.TIPO_PROCESSO.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/TipoProcesso/detail')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.TIPO_PROCESSO} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.TIPO_PROCESSO.CREATE,
          lazy: async () => ({ Component: (await import('@pages/TipoProcesso/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.TIPO_PROCESSO} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.TIPO_PROCESSO.EDIT(':id'),
          lazy: async () => ({ Component: (await import('@pages/TipoProcesso/createUpdate')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.PORTE_EMPREENDIMENTO}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.LIST,
          lazy: async () => ({ Component: (await import('@pages/PorteEmpreendimento/search/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.PORTE_EMPREENDIMENTO} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/PorteEmpreendimento/detail/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.PORTE_EMPREENDIMENTO} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.CREATE,
          lazy: async () => ({ Component: (await import('@pages/PorteEmpreendimento/createUpdate/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.PORTE_EMPREENDIMENTO} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.EDIT(':id'),
          lazy: async () => ({ Component: (await import('@pages/PorteEmpreendimento/createUpdate/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.POTENCIAL_POLUIDOR}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.LIST,
          lazy: async () => ({ Component: (await import('@pages/PotencialPoluidor/search/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.POTENCIAL_POLUIDOR} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/PotencialPoluidor/detail/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.POTENCIAL_POLUIDOR} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.CREATE,
          lazy: async () => ({ Component: (await import('@pages/PotencialPoluidor/createUpdate/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.POTENCIAL_POLUIDOR} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [
          {
            path: ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.EDIT(':id'),
            lazy: async () => ({ Component: (await import('@pages/PotencialPoluidor/createUpdate/index')).default }),
          },
          {
            path: ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.REORDER,
            lazy: async () => ({ Component: (await import('@pages/PotencialPoluidor/reorder/index')).default }),
          },
        ],
      },
      {
        element: <ProtectedRoute module={PERM.UNIDADE_MEDIDA}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.LIST,
          lazy: async () => ({ Component: (await import('@pages/UnidadeMedida/search/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.UNIDADE_MEDIDA} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/UnidadeMedida/detail/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.UNIDADE_MEDIDA} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.CREATE,
          lazy: async () => ({ Component: (await import('@pages/UnidadeMedida/createUpdate/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.UNIDADE_MEDIDA} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.EDIT(':id'),
          lazy: async () => ({ Component: (await import('@pages/UnidadeMedida/createUpdate/index')).default }),
        }],
      },
      {
        path: ROUTES.ADMINISTRACAO.REGRA_CALCULO_TAXAS.LIST,
        lazy: async () => ({ Component: (await import('@pages/RegraCalculoTaxa/index')).default }),
      },
      {
        element: <ProtectedRoute module={PERM.MINHA_PAUTA}><Outlet /></ProtectedRoute>,
        children: [
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.LIST,
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/MinhaPauta/search')).default }),
          },
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.DETAIL(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/MinhaPauta/detail/index')).default }),
          },
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.TRAMITAR(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/Tramitar/index')).default }),
          },
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.ANALISAR(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/AnalisarProcesso/index')).default }),
          },
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.CONDICIONANTES(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/Condicionantes/index')).default }),
          },
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.PARECERES(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/Pareceres/index')).default }),
          },
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.PARECERES_NOVO(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/Pareceres/createUpdate/index')).default }),
          },
          {
            path: ROUTES.ANALISE.MINHA_PAUTA.PARECERES_EDITAR(':id', ':parecerId'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/Pareceres/createUpdate/index')).default }),
          },
        ],
      },
      {
        element: <ProtectedRoute module={PERM.PAUTA_GERAL}><Outlet /></ProtectedRoute>,
        children: [
          {
            path: ROUTES.ANALISE.PAUTA_GERAL.LIST,
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/PautaGeral/search')).default }),
          },
          {
            path: ROUTES.ANALISE.PAUTA_GERAL.DETAIL(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/PautaGeral/detail/index')).default }),
          },
          {
            path: ROUTES.ANALISE.PAUTA_GERAL.TRAMITAR(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/Tramitar/index')).default }),
          },
        ],
      },
      {
        element: <ProtectedRoute module={PERM.PRE_PROCESSOS}><Outlet /></ProtectedRoute>,
        children: [
          {
            path: ROUTES.ANALISE.PRE_PROCESSOS.LIST,
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/PreProcessos/search')).default }),
          },
          {
            path: ROUTES.ANALISE.PRE_PROCESSOS.DETAIL(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/PreProcessos/detail/index')).default }),
          },
          {
            path: ROUTES.ANALISE.PRE_PROCESSOS.FORMAR(':id'),
            lazy: async () => ({ Component: (await import('@pages/AnaliseTecnica/PreProcessos/formar/index')).default }),
          },
        ],
      },
      {
        element: <ProtectedRoute module={PERM.EMPREENDIMENTOS}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.LIST,
          lazy: async () => ({ Component: (await import('@pages/Enterprise/search/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.EMPREENDIMENTOS} action={ACTIONS.INSERT}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.CREATE,
          lazy: async () => ({ Component: (await import('@pages/Enterprise/createUpdate/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.EMPREENDIMENTOS} action={ACTIONS.UPDATE}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.EDIT(':id'),
          lazy: async () => ({ Component: (await import('@pages/Enterprise/createUpdate/index')).default }),
        }],
      },
      {
        element: <ProtectedRoute module={PERM.EMPREENDIMENTOS} action={ACTIONS.VIEW}><Outlet /></ProtectedRoute>,
        children: [{
          path: ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.DETAIL(':id'),
          lazy: async () => ({ Component: (await import('@pages/Enterprise/detail/index')).default }),
        }],
      },
      {
        path: '*',
        lazy: async () => ({ Component: (await import('@pages/NotFound/index')).default }),
      },
    ],
  },
], {
  basename: import.meta.env.BASE_URL,
})
