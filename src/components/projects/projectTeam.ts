// Shared team credit data for multi-author project case studies.

export interface ProjectTeamMember {
  name: string
  github: string
}

export interface ProjectTeam {
  /** Display label before the member list (default: "Team"). */
  label?: string
  members: ProjectTeamMember[]
}
