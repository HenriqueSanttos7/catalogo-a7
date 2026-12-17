export type PerfilUsuario =
    | 'administrador'
    | 'gerente'
    | 'operador'
    | 'visualizador'

export interface Usuario {
    id: string
    nome: string
    email: string
    perfil: PerfilUsuario
    ativo: boolean
    criadoEm: string
}

export const perfisUsuario: Record<PerfilUsuario, string> = {
    administrador: 'Administrador',
    gerente: 'Gerente',
    operador: 'Operador',
    visualizador: 'Visualizador',
}