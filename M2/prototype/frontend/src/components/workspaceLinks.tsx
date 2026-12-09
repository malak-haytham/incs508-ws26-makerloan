export const WORKSPACE_LINKS = [
  { to: '/', label: 'Overview', icon: 'overview', end: true },
  { to: '/availability', description: 'Find equipment and manage your reservations.', label: 'Availability & reservations', icon: 'calendar' },
  { to: '/desk', description: 'Issue equipment and record returns.', label: 'Check-out & check-in', icon: 'desk' },
  { to: '/tracking', description: 'See who holds an item and where it belongs.', label: 'Item tracking', icon: 'tracking' },
  { to: '/safety', description: 'Review certifications and log completed briefings.', label: 'Safety briefings', icon: 'shield' },
  { to: '/catalog', description: 'Add, update and retire equipment.', label: 'Equipment catalog', icon: 'catalog' },
];

export function WorkspaceIcon({ name }: { name: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, strokeWidth: 1.8 };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" {...common}>
      {name === 'overview' && <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>}
      {name === 'calendar' && <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h2M14 13h2M8 16.5h2" /></>}
      {name === 'desk' && <><path d="M4 7h13M14 4l3 3-3 3M20 17H7m3-3-3 3 3 3" /></>}
      {name === 'tracking' && <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" /></>}
      {name === 'shield' && <><path d="M12 21s7-3.6 7-9V5l-7-2-7 2v7c0 5.4 7 9 7 9Z" /><path d="m9 12 2 2 4-4" /></>}
      {name === 'catalog' && <><path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z" /><path d="M3.5 12 12 16.5 20.5 12M3.5 16.5 12 21l8.5-4.5" /></>}
    </svg>
  );
}
