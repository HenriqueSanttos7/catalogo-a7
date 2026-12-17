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

/** Conta fixa de desenvolvimento; o backend substituirá este cadastro. */
export const ADMIN_DEMO_ID = 'admin-demo'
export const ADMIN_DEMO_EMAIL = 'admin@catalogoa7.com'

export const adminDemo: Usuario = {
    id: ADMIN_DEMO_ID,
    nome: 'Administrador (teste)',
    email: ADMIN_DEMO_EMAIL,
    perfil: 'administrador',
    ativo: true,
    criadoEm: new Date().toISOString(),
}
