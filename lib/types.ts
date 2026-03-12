export interface Lead {
  id: string
  wa_id: string
  nome: string | null
  telefone: string | null
  status: 'lead' | 'qualificado' | 'frio'
  cidade: string | null
  idades: string | null
  num_pessoas: string | null
  cnpj_ou_pf: string | null
  hospital: string | null
  operadora: string | null
  obs: string | null
  criado_em: string
  atualizado_em: string
  corretor_id: string | null
  corretor_nome: string | null
  corretor_foto: string | null
}

export interface Message {
  id: string
  role: 'user' | 'agent' | 'system'
  content: string
  criado_em?: string
}
