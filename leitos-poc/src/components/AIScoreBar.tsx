interface Props {
  score: number;
  showLabel?: boolean;
}

export default function AIScoreBar({ score, showLabel = true }: Props) {
  const getColor = (s: number) => {
    if (s >= 85) return { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50' };
    if (s >= 65) return { bar: 'bg-orange-500', text: 'text-orange-600', bg: 'bg-orange-50' };
    if (s >= 45) return { bar: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-50' };
    return { bar: 'bg-green-500', text: 'text-green-600', bg: 'bg-green-50' };
  };

  const c = getColor(score);

  return (
    <div className={`rounded-lg px-3 py-2 ${c.bg} flex items-center gap-2.5`}>
      <div className="flex-1">
        <div className="w-full bg-white/60 rounded-full h-2 overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all ${c.bar}`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
      {showLabel && (
        <div className={`text-sm font-bold ${c.text} min-w-[2.5rem] text-right`}>
          {score}
        </div>
      )}
    </div>
  );
}
