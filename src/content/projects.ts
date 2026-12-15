export const work = ['congenia', 'biovant', 'sim', 'crm', 'mcp', 'ngtv'] as const
export const publicCode = ['peek', 'timer', 'shop'] as const
export type ProjectId = (typeof work)[number] | (typeof publicCode)[number]

export type ProjectsCopy = Record<
  ProjectId,
  {
    title: string
    tag: string
    intro: string
    sections: [string, string][]
  }
>

export const projectInfo: Record<ProjectId, { stack: string[]; repo?: string }> = {
  congenia: { stack: ['AWS', 'Node.js', 'FHIR', 'Redis', 'IaC'] },
  biovant: { stack: ['Chatwoot', 'WhatsApp Business API'] },
  sim: { stack: ['TM Forum Open APIs'] },
  crm: { stack: ['Node.js', 'REST'] },
  mcp: { stack: ['MCP', 'APIs', 'IVR'] },
  ngtv: { stack: ['App', 'Backend'] },
  peek: { stack: ['TypeScript', 'MCP'], repo: 'https://github.com/Gxrco/Screen-peek' },
  timer: { stack: ['Swift', 'iOS'], repo: 'https://github.com/NexLabs-Tech/TimerApp' },
  shop: { stack: ['Kotlin', 'Jetpack Compose', 'Firebase'], repo: 'https://github.com/Gxrco/UVSHop' },
}
