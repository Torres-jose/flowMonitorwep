/**
 * Sparkline.jsx  ·  src/components/Sparkline.jsx
 * 
 * Mini gráfica SVG 100% pura — cero recharts, cero ResizeObserver,
 * cero posibilidad de width=-1.
 */
export default function Sparkline({ data = [], color = "#027A42", width = 120, height = 48, dot = true }) {
  // Filtrar valores válidos
  const nums = (data || [])
    .map(d => Number(d))
    .filter(v => isFinite(v) && !isNaN(v));

  if (nums.length < 2) return null;

  const PAD  = dot ? 5 : 2;
  const W    = Math.max(width  - PAD * 2, 1);
  const H    = Math.max(height - PAD * 2, 1);
  const minV = Math.min(...nums);
  const maxV = Math.max(...nums);
  const rng  = maxV - minV || 1;

  const px = i => PAD + (i / (nums.length - 1)) * W;
  const py = v => PAD + H - ((v - minV) / rng) * H;

  const points = nums.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`);
  const line   = "M " + points.join(" L ");
  const area   = `${line} L${px(nums.length-1).toFixed(1)},${(PAD+H).toFixed(1)} L${PAD},${(PAD+H).toFixed(1)} Z`;

  const lx  = px(nums.length - 1);
  const ly  = py(nums[nums.length - 1]);
  const gid = `sg${width}${height}${color.replace(/[^0-9a-zA-Z]/g, "")}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: "block", flexShrink: 0, overflow: "visible" }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity={0.18} />
          <stop offset="100%" stopColor={color} stopOpacity={0}    />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={2}
        strokeLinecap="round" strokeLinejoin="round" />
      {dot && (
        <>
          <circle cx={lx} cy={ly} r={4}   fill={color} />
          <circle cx={lx} cy={ly} r={2.2} fill="#fff"  />
        </>
      )}
    </svg>
  );
}