import type { ReactNode } from 'react';
import { CHECKLIST, LAYOUT_NOTES, MANUAL_URL, REFERENCE_GROUPS, SETTINGS } from '../../content/settings';
import type { SettingCard } from '../../content/types';
import { useStored } from '../../app/storage';
import { anchorId, href } from '../../app/router';
import { Card, Flag, MenuPath, SectionTitle } from '../../components/Card';
import { Collapsible } from '../../components/Collapsible';
import { Icon } from '../../components/Icon';

export function Reference() {
  const [favs, setFavs] = useStored<string[]>('favourites', []);
  const toggle = (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const favCards = favs.map((id) => SETTINGS.find((s) => s.id === id)).filter((s): s is SettingCard => !!s);

  return (
    <div className="space-y-3">
      <nav aria-label="Jump to group" className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
        {favCards.length > 0 && <Chip to="#favourites">★ Favourites</Chip>}
        {REFERENCE_GROUPS.map((g) => (
          <Chip key={g.id} to={`#group-${g.id}`}>
            {g.title}
          </Chip>
        ))}
        <Chip to="#checklist">Checklist</Chip>
      </nav>

      {favCards.length > 0 && (
        <section aria-labelledby="favourites">
          <SectionTitle id="favourites">★ Favourites</SectionTitle>
          <div className="space-y-3">
            {favCards.map((s) => (
              <SettingView key={s.id} s={s} starred onStar={() => toggle(s.id)} idPrefix="fav-" />
            ))}
          </div>
        </section>
      )}

      <Collapsible title="How the X-T4 is laid out" id="reference-layout">
        <ul className="space-y-2">
          {LAYOUT_NOTES.map((n) => (
            <li key={n.title}>
              <strong>{n.title}:</strong> {n.text}
            </li>
          ))}
        </ul>
      </Collapsible>

      {REFERENCE_GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`group-${g.id}`}>
          <SectionTitle id={`group-${g.id}`} lead={g.lead}>
            {g.title}
          </SectionTitle>
          <div className="space-y-3">
            {SETTINGS.filter((s) => s.group === g.id).map((s) => (
              <SettingView key={s.id} s={s} starred={favs.includes(s.id)} onStar={() => toggle(s.id)} />
            ))}
          </div>
        </section>
      ))}

      <Checklist />

      <p className="px-1 pt-2 text-xs text-muted">
        Menu names checked against{' '}
        <a className="underline" href={MANUAL_URL} target="_blank" rel="noreferrer">
          Fujifilm’s online X-T4 manual
        </a>
        . Items marked ⚑ could not be confirmed there.
      </p>
    </div>
  );
}

function Chip({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        e.preventDefault();
        document.getElementById(to.slice(1))?.scrollIntoView({ block: 'start' });
      }}
      className="flex min-h-11 shrink-0 items-center rounded-full border border-line bg-surface px-3 text-sm whitespace-nowrap"
    >
      {children}
    </a>
  );
}

function SettingView({
  s,
  starred,
  onStar,
  idPrefix = '',
}: {
  s: SettingCard;
  starred: boolean;
  onStar: () => void;
  idPrefix?: string;
}) {
  const id = idPrefix ? `${idPrefix}${s.id}` : anchorId('reference', s.id);
  return (
    <Card id={id} as="article">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{s.name}</h3>
          <MenuPath path={s.path} />
        </div>
        <a
          href={href('reference', s.id)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted active:bg-surface-2"
          aria-label={`Link to ${s.name}`}
        >
          <Icon name="link" width={18} height={18} />
        </a>
        <button
          type="button"
          onClick={onStar}
          aria-pressed={starred}
          aria-label={starred ? `Remove ${s.name} from favourites` : `Add ${s.name} to favourites`}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:bg-surface-2 ${starred ? 'text-accent' : 'text-muted'}`}
        >
          <Icon name="star" filled={starred} />
        </button>
      </div>
      <p className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-sm">
        <span className="text-muted">Start with </span>
        <strong>{s.start}</strong>
      </p>
      <p className="mt-2 text-sm">{s.what}</p>
      <p className="mt-1 text-sm text-muted">
        <span className="font-medium text-fg">Why: </span>
        {s.why}
      </p>
      {(s.options || s.detail) && (
        <details className="mt-2">
          <summary className="flex min-h-11 items-center gap-1 text-sm text-accent">
            <Icon name="chevron" className="chev h-4 w-4 transition-transform" />
            {s.options ? 'Options and details' : 'Details'}
          </summary>
          {s.options && (
            <ul className="mt-1 flex flex-wrap gap-1.5" aria-label="Options">
              {s.options.map((o) => (
                <li key={o} className="menu-path rounded-md border border-line px-1.5 py-0.5">
                  {o}
                </li>
              ))}
            </ul>
          )}
          {s.detail && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {s.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </details>
      )}
      {s.unconfirmed && <Flag>{s.unconfirmed}</Flag>}
    </Card>
  );
}

function Checklist() {
  const [done, setDone] = useStored<string[]>('checklist', []);
  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  return (
    <section aria-labelledby="checklist">
      <SectionTitle id="checklist" lead="Work through these once and the camera is ready for everyday shooting.">
        Quick-start checklist
      </SectionTitle>
      <Card id={anchorId('reference', 'checklist')}>
        <p className="mb-2 text-sm text-muted" aria-live="polite">
          {done.length} of {CHECKLIST.length} done
        </p>
        <ul className="divide-y divide-line">
          {CHECKLIST.map((c) => {
            const on = done.includes(c.id);
            return (
              <li key={c.id} className="flex items-center gap-1">
                <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 py-1.5">
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(c.id)}
                    className="h-6 w-6 shrink-0 accent-[var(--accent)]"
                  />
                  <span className={`text-sm ${on ? 'text-muted line-through' : ''}`}>{c.text}</span>
                </label>
                {c.card && (
                  <a
                    href={href('reference', c.card)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center text-muted"
                    aria-label="Show the setting"
                  >
                    <Icon name="chevron" width={18} height={18} />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          onClick={() => setDone([])}
          disabled={done.length === 0}
          className="mt-3 min-h-11 w-full rounded-xl border border-line text-sm font-medium disabled:opacity-40"
        >
          Reset checklist
        </button>
      </Card>
    </section>
  );
}
