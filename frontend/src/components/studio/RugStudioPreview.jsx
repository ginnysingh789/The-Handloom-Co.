import { memo, useEffect, useRef } from 'react';
import {
  renderRugFlatlay,
  renderWeaveMacro,
  renderPatternThumbnail,
  renderYarnSwatch,
} from './rugCanvasRenderer';

/**
 * Memoized Studio Flatlay canvas — updates only when rug configuration changes.
 */
export const RugFlatlayCanvas = memo(function RugFlatlayCanvas({
  shapeId,
  patternId,
  c1,
  c2,
  materialId,
  borderStyle,
  rugWidth,
  rugHeight,
  widthLabel,
  lengthLabel,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      renderRugFlatlay(canvasRef.current, {
        shapeId,
        patternId,
        c1,
        c2,
        materialId,
        borderStyle,
        rugWidth,
        rugHeight,
      });
    });
    return () => cancelAnimationFrame(id);
  }, [shapeId, patternId, c1, c2, materialId, borderStyle, rugWidth, rugHeight]);

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Width dimension callout */}
      <div className="flex items-center gap-3 mb-2 text-xs font-medium tracking-wider text-[#6E6259]">
        <span className="w-8 h-px bg-[#C7BEB2]" />
        <span>{widthLabel}</span>
        <span className="w-8 h-px bg-[#C7BEB2]" />
      </div>

      <div className="flex items-center justify-center gap-3 sm:gap-5 max-w-full">
        <canvas
          ref={canvasRef}
          className="block max-w-full h-auto"
          aria-label={`Studio flatlay preview of ${patternId} rug in ${materialId}`}
        />

        {/* Length dimension callout */}
        <div className="hidden sm:flex flex-col items-center gap-2 text-xs font-medium tracking-wider text-[#6E6259] shrink-0">
          <span className="h-8 w-px bg-[#C7BEB2]" />
          <span className="[writing-mode:vertical-rl] rotate-180">{lengthLabel}</span>
          <span className="h-8 w-px bg-[#C7BEB2]" />
        </div>
      </div>
    </div>
  );
});

/**
 * Memoized In Room visualization — composites the live Canvas-rendered rug
 * in true floor-plane perspective onto the sunlit living-room photograph,
 * with proportional scaling, sofa-edge ambient occlusion, and window sunlight.
 */
export const RugRoomCanvas = memo(function RugRoomCanvas({
  shapeId,
  patternId,
  c1,
  c2,
  materialId,
  borderStyle,
  dimsFt,
  sizeSummaryText,
  materialLabel,
}) {
  const canvasRef = useRef(null);

  // Compute proportional rug dimensions in the room (sofa ≈ 8 ft wide ≈ 37% of photo width)
  const roomLongFt = Math.max(dimsFt.w, dimsFt.h);
  const roomShortFt = Math.min(dimsFt.w, dimsFt.h);
  const isSymmetric = ['square', 'round', 'octagon'].includes(shapeId);
  const isRunner = shapeId === 'runner';

  // Render landscape-oriented rug for living room placement in front of sofa
  const canvasW = isSymmetric ? 290 : isRunner ? 380 : Math.round(Math.min(400, Math.max(220, roomLongFt * 34)));
  const canvasH = isSymmetric ? 290 : isRunner ? 120 : Math.round(Math.min(280, Math.max(150, roomShortFt * 30)));

  // Percentage width of the room container so 4×6 looks compact and 9×12 fills generously
  const scaleFactor = isRunner
    ? 0.56
    : Math.min(0.68, Math.max(0.36, (roomLongFt / 12) * 0.64));

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      renderRugFlatlay(canvasRef.current, {
        shapeId,
        patternId,
        c1,
        c2,
        materialId,
        borderStyle,
        rugWidth: canvasW,
        rugHeight: canvasH,
        transparentBg: true,
        fluid: true,
      });
    });
    return () => cancelAnimationFrame(id);
  }, [shapeId, patternId, c1, c2, materialId, borderStyle, canvasW, canvasH]);

  return (
    <div className="relative w-full aspect-[16/10] sm:aspect-[16/9.6] overflow-hidden bg-[#E9E2D8] select-none">
      {/* Real sunlit living-room interior photograph */}
      <img
        src="/studio-room.jpg"
        alt="Sunlit luxury living room with bare oak floor"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Perspective-projected live rug plane resting flat on the oak floor */}
      <div
        className="absolute inset-x-0 flex justify-center pointer-events-none"
        style={{
          top: '54.5%',
          perspective: '380px',
          perspectiveOrigin: '49% -18%',
        }}
      >
        <div
          className="relative transition-all duration-500 ease-out"
          style={{
            width: `${Math.round(scaleFactor * 92)}%`,
            marginLeft: '-2%',
            transform: 'rotateX(75deg) scaleY(1.22) translateZ(0)',
            transformOrigin: '50% 0%',
          }}
        >
          {/* Tight grounded floor contact shadow */}
          <div
            className="relative w-full"
            style={{
              filter: 'drop-shadow(0 3px 5px rgba(24, 15, 8, 0.32)) drop-shadow(0 1px 2px rgba(24, 15, 8, 0.25))',
            }}
          >
            <canvas
              ref={canvasRef}
              className="block w-full h-auto opacity-[0.96]"
              aria-label={`In-room preview of ${patternId} rug (${sizeSummaryText})`}
            />

            {/* Directional morning window sunlight (left) + soft room shadow (right) & sofa AO (top) */}
            <div
              className="absolute inset-[9%] pointer-events-none"
              style={{
                background:
                  'linear-gradient(102deg, rgba(255,248,230,0.34) 0%, rgba(255,246,226,0.10) 38%, rgba(44,28,18,0.08) 72%, rgba(28,16,10,0.24) 100%)',
                mixBlendMode: 'soft-light',
              }}
            />
            <div
              className="absolute inset-x-[9%] top-[8%] h-[18%] pointer-events-none"
              style={{
                background: 'linear-gradient(180deg, rgba(24,15,9,0.34) 0%, rgba(24,15,9,0) 100%)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Room scale caption */}
      <div className="absolute bottom-2 left-2 sm:bottom-3.5 sm:left-4 max-w-[calc(100%-1rem)] truncate bg-white/90 backdrop-blur-sm px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs text-[#2C1814] font-medium border border-[#E5DDD2] shadow-sm">
        Living Room · {sizeSummaryText} · {materialLabel}
      </div>
    </div>
  );
});

/**
 * Memoized Weave Detail macro view — shows fiber-specific knot/flatweave/braid
 * microstructure in both active yarn colors.
 */
export const RugMacroCanvas = memo(function RugMacroCanvas({
  material,
  c1,
  c2,
  colorLabel,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      renderWeaveMacro(canvasRef.current, {
        materialId: material.id,
        c1,
        c2,
      });
    });
    return () => cancelAnimationFrame(id);
  }, [material.id, c1, c2]);

  return (
    <div className="w-full max-w-lg space-y-5">
      <div className="relative aspect-[16/9.6] w-full overflow-hidden border border-[#DCD3C7] shadow-md bg-[#2C1814]">
        <canvas
          ref={canvasRef}
          className="block w-full h-full object-cover"
          aria-label={`Macro weave detail of ${material.label}`}
        />
        <div className="absolute top-3 left-3 bg-[#2C1814]/85 backdrop-blur-sm text-white px-3 py-1 text-[11px] uppercase tracking-[0.14em] font-medium">
          10× Macro · {material.label}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-white/92 backdrop-blur-sm px-3 py-2 border border-[#E5DDD2] text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-4 h-4 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: c1 }} />
            <span className="w-4 h-4 rounded-full border border-black/15 -ml-1.5 shrink-0" style={{ backgroundColor: c2 }} />
            <span className="font-semibold text-[#2C1814] truncate">{colorLabel}</span>
          </div>
          <span className="text-[#6E6259] shrink-0">{material.knots}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-white border border-[#E5DDD2] p-3">
          <p className="text-[11px] uppercase tracking-wider text-[#78716C]">Pile</p>
          <p className="text-sm font-semibold text-[#2C1814] mt-0.5">{material.pile}</p>
        </div>
        <div className="bg-white border border-[#E5DDD2] p-3">
          <p className="text-[11px] uppercase tracking-wider text-[#78716C]">Weave</p>
          <p className="text-sm font-semibold text-[#2C1814] mt-0.5">{material.knots}</p>
        </div>
        <div className="bg-white border border-[#E5DDD2] p-3">
          <p className="text-[11px] uppercase tracking-wider text-[#78716C]">Lead Time</p>
          <p className="text-sm font-semibold text-[#2C1814] mt-0.5">{material.leadTime}</p>
        </div>
      </div>
    </div>
  );
});

/**
 * Woven mini-canvas thumbnail for Pattern selector cards.
 */
export const PatternThumbnailCanvas = memo(function PatternThumbnailCanvas({
  patternId,
  c1,
  c2,
  materialId,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    renderPatternThumbnail(canvasRef.current, { patternId, c1, c2, materialId });
  }, [patternId, c1, c2, materialId]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full object-cover block"
      aria-hidden="true"
    />
  );
});

/**
 * Textured woven yarn swatch for Yarn Color palette cards.
 */
export const YarnSwatchCanvas = memo(function YarnSwatchCanvas({ c1, c2, materialId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    renderYarnSwatch(canvasRef.current, { c1, c2, materialId });
  }, [c1, c2, materialId]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-8 block border border-black/10"
      aria-hidden="true"
    />
  );
});

/**
 * Mini visual preview for Edge Finishing options (Step 04).
 */
export function EdgePreviewIcon({ borderId, c1, c2 }) {
  return (
    <div className="w-full h-7 mb-1.5 flex items-center justify-center bg-[#F3EFE9] border border-[#E5DDD2] overflow-hidden relative">
      {borderId === 'none' && (
        <div
          className="w-12 h-4 rounded-[1px]"
          style={{
            backgroundColor: c1,
            border: '1.5px dashed rgba(44,24,20,0.45)',
          }}
        />
      )}
      {borderId === 'bordered' && (
        <div
          className="w-12 h-4 rounded-[1px]"
          style={{
            backgroundColor: c1,
            border: `3.5px solid ${c2}`,
          }}
        />
      )}
      {borderId === 'fringed' && (
        <div className="flex items-center">
          <div className="flex flex-col gap-[2px] mr-[1px]">
            {[0, 1, 2, 3].map((k) => (
              <span key={k} className="w-2 h-[1px] bg-[#B8AC99] block" />
            ))}
          </div>
          <div className="w-9 h-4 border border-black/15" style={{ backgroundColor: c1 }} />
          <div className="flex flex-col gap-[2px] ml-[1px]">
            {[0, 1, 2, 3].map((k) => (
              <span key={k} className="w-2 h-[1px] bg-[#B8AC99] block" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
