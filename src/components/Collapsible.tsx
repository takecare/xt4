import type { ReactNode } from 'react';
import { Icon } from './Icon';

/** Theory goes in these, under the "do this" answer. Native details = accessible, no JS. */
export function Collapsible({
  title,
  children,
  id,
  defaultOpen,
}: {
  title: ReactNode;
  children: ReactNode;
  id?: string;
  defaultOpen?: boolean;
}) {
  return (
    <details id={id} open={defaultOpen} className="group scroll-mt-20 rounded-xl border border-line bg-surface">
      <summary className="flex min-h-11 items-center gap-2 px-4 py-2.5 font-medium">
        <Icon name="chevron" className="chev h-4 w-4 shrink-0 text-muted transition-transform" />
        <span className="flex-1">{title}</span>
      </summary>
      <div className="border-t border-line px-4 py-3 text-sm leading-relaxed">{children}</div>
    </details>
  );
}
