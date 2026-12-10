import { useState } from 'react';
import { anchorId, href } from '../../app/router';
import { COMPOSITION, type CompositionCard } from '../../content/composition';
import { Card, MenuPath, SectionTitle } from '../../components/Card';
import { SamplePhoto } from '../../components/SampleScene';
import { Overlay } from './Overlays';

export default function Composition() {
  const streetArch = COMPOSITION.filter((c) => c.priority === 'street-arch');
  const general = COMPOSITION.filter((c) => c.priority === 'general');
  return (
    <div className="space-y-3">
      <nav aria-label="Composition topics" className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
        {COMPOSITION.map((c) => (
          <a
            key={c.id}
            href={href('composition', c.id)}
            className="flex min-h-11 shrink-0 items-center rounded-full border border-line bg-surface px-3 text-sm whitespace-nowrap"
          >
            {c.title}
          </a>
        ))}
      </nav>
      <SectionTitle lead="First, what matters most for street and architecture.">Street and architecture</SectionTitle>
      {streetArch.map((c) => (
        <CompositionView key={c.id} c={c} />
      ))}
      <SectionTitle>Classic techniques</SectionTitle>
      {general.map((c) => (
        <CompositionView key={c.id} c={c} />
      ))}
      <Card>
        <h3 className="font-semibold">Where the X-T4 helps</h3>
        <ul className="mt-2 space-y-2 text-sm">
          <li>
            Grids: GRID 9, GRID 24 or HD FRAMING
            <MenuPath path="SET UP > SCREEN SET-UP > FRAMING GUIDELINE" />
            <span className="text-muted">Then tick FRAMING GUIDELINE in DISP. CUSTOM SETTING.</span>
          </li>
          <li>
            Electronic level
            <MenuPath path="SET UP > SCREEN SET-UP > DISP. CUSTOM SETTING > ELECTRONIC LEVEL" />
          </li>
        </ul>
      </Card>
    </div>
  );
}

function CompositionView({ c }: { c: CompositionCard }) {
  const [show, setShow] = useState(true);
  return (
    <Card id={anchorId('composition', c.id)} as="article">
      <h3 className="font-semibold">{c.title}</h3>
      <p className="mt-1 rounded-lg bg-surface-2 px-3 py-2 text-sm">
        <span className="text-muted">Do this: </span>
        {c.doThis}
      </p>
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-pressed={show}
          aria-label={`${show ? 'Hide' : 'Show'} ${c.title} overlay`}
          className="block w-full"
        >
          <SamplePhoto scene={c.scene} label={`Sample frame for ${c.title}${show ? ' with overlay' : ''}`}>
            {show && <Overlay id={c.overlay} />}
          </SamplePhoto>
        </button>
        <p className="mt-1 text-center text-xs text-muted">Tap the frame to {show ? 'hide' : 'show'} the overlay</p>
      </div>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {c.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      {c.camera && (
        <div className="mt-2">
          <MenuPath path={c.camera} />
        </div>
      )}
    </Card>
  );
}
