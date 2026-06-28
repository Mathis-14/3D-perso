import type { ProjectTeam } from './projectTeam'

interface ProjectTeamCreditProps {
  team: ProjectTeam
  className?: string
  labelClassName?: string
}

export function ProjectTeamCredit({ team, className, labelClassName }: ProjectTeamCreditProps) {
  const label = team.label ?? 'Team'

  return (
    <p className={className}>
      <span className={labelClassName}>{label}</span>
      {' · '}
      {team.members.map((member, index) => (
        <span key={member.github}>
          {index > 0 && ', '}
          <a href={member.github} target="_blank" rel="noreferrer">
            {member.name}
          </a>
        </span>
      ))}
    </p>
  )
}
