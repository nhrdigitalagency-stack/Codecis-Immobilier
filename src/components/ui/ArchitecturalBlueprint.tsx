interface ArchitecturalBlueprintProps {
  variant?: 'villa' | 'apartment' | 'building' | 'camp' | 'studio';
  reference: string;
  city: string;
}

export function ArchitecturalBlueprint({
  variant = 'building',
  reference,
  city,
}: ArchitecturalBlueprintProps) {
  return (
    <div className="relative h-full w-full bg-[#102C29] text-[#F6F4EF] overflow-hidden flex flex-col justify-between p-5">
      <svg className="absolute inset-0 h-full w-full opacity-[0.14]" aria-hidden="true">
        <defs>
          <pattern id={`bp-${reference}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#C4A474" strokeWidth="0.55" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#bp-${reference})`} />
      </svg>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-[#C4A474]">
        <span>Schéma d’attente</span>
        <span>{reference}</span>
      </div>

      <svg
        viewBox="0 0 320 150"
        className="relative z-10 h-32 w-full my-auto"
        fill="none"
        aria-hidden="true"
      >
        {variant === 'building' && (
          <g stroke="#F6F4EF" strokeWidth="1.2">
            <rect x="64" y="20" width="192" height="114" />
            <line x1="64" y1="48" x2="256" y2="48" strokeOpacity="0.65" />
            <line x1="64" y1="76" x2="256" y2="76" strokeOpacity="0.65" />
            <line x1="64" y1="104" x2="256" y2="104" strokeOpacity="0.65" />
            <line x1="128" y1="20" x2="128" y2="134" stroke="#C4A474" strokeOpacity="0.6" />
            <line x1="192" y1="20" x2="192" y2="134" stroke="#C4A474" strokeOpacity="0.6" />
            <rect x="142" y="104" width="36" height="30" stroke="#C4A474" />
          </g>
        )}
        {variant === 'villa' && (
          <g stroke="#F6F4EF" strokeWidth="1.2">
            <rect x="38" y="34" width="244" height="86" />
            <line x1="142" y1="34" x2="142" y2="120" strokeOpacity="0.7" />
            <rect x="54" y="84" width="70" height="24" stroke="#C4A474" />
            <line x1="20" y1="130" x2="300" y2="130" stroke="#C4A474" strokeDasharray="4 3" />
          </g>
        )}
        {variant === 'apartment' && (
          <g stroke="#F6F4EF" strokeWidth="1.2">
            <rect x="48" y="24" width="224" height="102" />
            <line x1="146" y1="24" x2="146" y2="126" strokeOpacity="0.7" />
            <line x1="48" y1="78" x2="146" y2="78" strokeOpacity="0.6" />
            <rect x="164" y="36" width="94" height="32" stroke="#C4A474" />
          </g>
        )}
        {variant === 'camp' && (
          <g stroke="#F6F4EF" strokeWidth="1.2">
            <path d="M 44 108 L 116 42 L 188 108" />
            <rect x="64" y="76" width="104" height="44" />
            <rect x="196" y="64" width="76" height="56" stroke="#C4A474" />
            <line x1="32" y1="120" x2="288" y2="120" stroke="#C4A474" strokeOpacity="0.6" />
          </g>
        )}
        {variant === 'studio' && (
          <g stroke="#F6F4EF" strokeWidth="1.2">
            <rect x="86" y="24" width="148" height="102" />
            <line x1="180" y1="24" x2="180" y2="80" strokeOpacity="0.65" />
            <rect x="102" y="38" width="58" height="34" stroke="#C4A474" />
            <rect x="102" y="92" width="44" height="20" strokeOpacity="0.55" />
          </g>
        )}
      </svg>

      <div className="relative z-10 flex items-center justify-between border-t border-[#21403C] pt-2.5 text-[11px] text-[#BCC7C5]">
        <span>{city}</span>
        <span>Photo originale à importer</span>
      </div>
    </div>
  );
}
