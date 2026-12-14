import { useId } from 'react';
import classes from './charts.module.css';

interface AreaProps {
  data: number[];
}

export function Area({ data }: AreaProps) {
  const gradientId = useId();

  const width = 600;
  const height = 150;
  const padding = 8;
  const max = Math.max(1, ...data);
  const step = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;

  const points = data.map((value, index) => {
    const x = padding + index * step;
    const y = height - padding - (value / max) * (height - padding * 2);

    return [x, y] as const;
  });

  const line = points
    .map(
      ([x, y], index) =>
        `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`,
    )
    .join(' ');

  const area = `${line} L${(padding + (data.length - 1) * step).toFixed(
    1,
  )},${height - padding} L${padding},${height - padding} Z`;

  return (
    <svg
      className={classes.area}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0%"
            stopColor="var(--purple-400)"
            stopOpacity="0.35"
          />
          <stop
            offset="100%"
            stopColor="var(--purple-400)"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>

      <path d={area} fill={`url(#${gradientId})`} />

      <path
        d={line}
        fill="none"
        stroke="var(--purple-500)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

interface RingProps {
  value: number;
}

export function Ring({ value }: RingProps) {
  const size = 104;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const length = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <svg className={classes.ring} viewBox={`0 0 ${size} ${size}`}>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--gray-100)"
        strokeWidth={stroke}
      />

      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--purple-500)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${(length * clamped) / 100} ${length}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

interface BarsProps {
  data: number[];
  dense?: boolean;
}

export function Bars({ data, dense = false }: BarsProps) {
  const max = Math.max(1, ...data);

  return (
    <div className={dense ? classes.barsDense : classes.bars}>
      {data.map((value, index) => (
        <span
          key={index}
          style={{ height: `${Math.max(6, (value / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}
