/**
 * Recovery drawn as upright lines, one per day. Solid lines are days most
 * patients should plan for; lighter lines are the rest of the published range.
 */
export function RecoveryLines({ days: [least, most] }: { days: readonly [number, number] }) {
  return (
    <div className="flex h-24 w-full max-w-md items-end gap-[clamp(6px,1.4vw,14px)]" aria-hidden="true">
      {Array.from({ length: most }, (_, index) => (
        <i
          key={index}
          className="recovery-line block w-[2px] bg-ink"
          style={{
            height:
              index < least
                ? '100%'
                : `${Math.round(78 - (46 * (index - least)) / Math.max(1, most - least))}%`,
            opacity: index < least ? 1 : 0.5,
            animationDelay: `${300 + index * 45}ms`,
          }}
        />
      ))}
    </div>
  );
}
