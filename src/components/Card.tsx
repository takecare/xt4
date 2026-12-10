import type { ReactNode } from 'react';

export function Card({
  id,
  children,
  className = '',
  as: Tag = 'section',
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  as?: 'section' | 'article' | 'div';
}) {
  return (
    <Tag id={id} className={`scroll-mt-20 rounded-2xl border border-line bg-surface p-4 ${className}`}>
      {children}
    </Tag>
  );
}

export function SectionTitle({ children, id, lead }: { children: ReactNode; id?: string; lead?: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-20 px-1 pt-4 pb-2">
      <h2 className="text-lg font-semibold">{children}</h2>
      {lead && <p className="mt-1 text-sm text-muted">{lead}</p>}
    </div>
  );
}

/** Camera menu path, displayed so it can be matched against the camera screen. */
export function MenuPath({ path }: { path: string }) {
  const parts = path.split(' > ');
  return (
    <p className="menu-path text-muted" aria-label={`Menu path: ${parts.join(', then ')}`}>
      {parts.map((p, i) => (
        <span key={i}>
          {i > 0 && <span className="px-1 text-accent">›</span>}
          {p}
        </span>
      ))}
    </p>
  );
}

export function Flag({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 flex gap-2 rounded-lg border border-dashed border-warn/60 px-2 py-1.5 text-xs text-warn">
      <span aria-hidden="true">⚑</span>
      <span>
        <strong>Not confirmed in the manual:</strong> {children}
      </span>
    </p>
  );
}

export function Pill({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={`inline-block rounded-md border px-1.5 py-0.5 text-xs ${active ? 'border-accent text-accent' : 'border-line text-muted'}`}
    >
      {children}
    </span>
  );
}
