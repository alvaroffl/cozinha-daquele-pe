/**
 * Filtro que funde formas vizinhas numa massa só, como geleia: borra tudo e
 * depois endurece a borda. As manchas e a cortina de pingos são feitas de
 * círculos e barras simples e apontam para ele com url(#geleia).
 * Fica uma vez só na página, no layout.
 */
export function FiltroGeleia() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        <filter id="geleia" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="borrado" />
          <feColorMatrix in="borrado" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
        </filter>
      </defs>
    </svg>
  );
}
