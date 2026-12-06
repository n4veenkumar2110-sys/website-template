import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAtelier } from '../../context/AtelierContext';
import { TeamMember } from '../../types/atelier';

const ROLES: TeamMember['permissionRole'][] = ['Principal', 'Design Lead', 'Developer', 'Editor'];

export function TeamRolesView() {
  const { db, updateDb, pushToast } = useAtelier();
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [perm, setPerm] = useState<TeamMember['permissionRole']>('Editor');

  const addMember = () => {
    if (!name.trim()) return;
    const parts = name.trim().split(' ');
    const initials = (parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '');
    updateDb((prev) => ({
      ...prev,
      team: [
        ...prev.team,
        {
          id: `tm-${Date.now()}`,
          name: name.trim(),
          role: roleTitle.trim() || 'Collaborator',
          permissionRole: perm,
          bio: 'Added via Studio Desk Team & Roles.',
          email: `${name.trim().toLowerCase().replace(/\s+/g, '.')}@northfield.studio`,
          initials: initials.toUpperCase(),
          accentHue: '#1f3fd6',
          active: true,
        },
      ],
    }));
    setName('');
    setRoleTitle('');
    pushToast('Team member added', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono-label text-[var(--mute)] block mb-1">
          Access Control & Roster
        </span>
        <h1 className="font-display text-3xl sm:text-4xl">Team & Roles</h1>
      </div>

      <div className="p-4 border border-[var(--rule)] bg-[var(--surface)] grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name..."
          className="px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
        />
        <input
          type="text"
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          placeholder="Discipline title..."
          className="px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
        />
        <select
          value={perm}
          onChange={(e) => setPerm(e.target.value as TeamMember['permissionRole'])}
          aria-label="Permission role"
          className="px-3 py-2 text-sm bg-[var(--paper)] border border-[var(--rule)]"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={addMember}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold bg-[var(--accent)] text-[var(--accent-ink)]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Invite Member</span>
        </button>
      </div>

      <div className="border border-[var(--rule)] bg-[var(--surface)] divide-y divide-[var(--rule)]">
        {db.team.map((member) => (
          <div key={member.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 border border-[var(--rule-strong)] bg-[var(--paper-2)] flex items-center justify-center font-display text-lg shrink-0">
                {member.initials}
              </div>
              <div>
                <div className="font-bold">{member.name}</div>
                <div className="text-xs text-[var(--mute)]">
                  {member.role} · {member.email}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={member.permissionRole}
                onChange={(e) =>
                  updateDb((prev) => ({
                    ...prev,
                    team: prev.team.map((m) =>
                      m.id === member.id
                        ? { ...m, permissionRole: e.target.value as TeamMember['permissionRole'] }
                        : m
                    ),
                  }))
                }
                aria-label={`Permission role for ${member.name}`}
                className="px-3 py-1.5 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)]"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() =>
                  updateDb((prev) => ({
                    ...prev,
                    team: prev.team.filter((m) => m.id !== member.id),
                  }))
                }
                className="p-2 text-[var(--mute)] hover:text-[var(--hot)]"
                aria-label={`Remove ${member.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
