import katex from 'katex';
import { Fragment, useMemo } from 'react';

export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(() => katex.renderToString(tex, { displayMode: display, throwOnError: false }), [tex, display]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Renders text with **bold** and inline $math$. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('$') ? <Tex key={i} tex={p.slice(1, -1)} />
          : p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong>
            : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}
