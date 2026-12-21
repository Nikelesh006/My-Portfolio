import Lanyard from './Lanyard';

const DISPLAY_NAMES = {
  megasifi: 'MEGASIFI',
  'planet-mini': 'PLANET MINI',
  'synergy-tech-labs': 'SYNERGY'
};

export default function ProjectCard({
  project,
  index,
  cardRef,
  onFocusCard,
  style,
  className = '',
  isListMode = false
}) {
  const isCardLeft =
    project.id === 'megasifi' || project.id === 'synergy-tech-labs'
      ? false
      : index % 2 === 0;
  const displayName = DISPLAY_NAMES[project.id] || project.title.toUpperCase();

  return (
    <article
      ref={cardRef}
      aria-label={project.title}
      style={{
        '--accent': project.accent,
        ...style
      }}
      data-project-index={index}
      onFocusCapture={onFocusCard ? () => onFocusCard(index) : undefined}
      className={`select-none ${className}`}
    >
      <div
        className={
          isListMode
            ? `w-[85%] sm:w-[70%] flex flex-col gap-3 ${isCardLeft ? 'mr-auto' : 'ml-auto'}`
            : 'relative w-[var(--card-w)] h-[clamp(380px,62vh,600px)]'
        }
      >
        <div
          className={
            isListMode
              ? 'w-full h-[clamp(300px,46vh,420px)]'
              : 'absolute -inset-x-[24%] inset-y-0'
          }
        >
          <Lanyard
            frontImage={project.backImage}
            backImage={project.backImage}
            imageFit="cover"
            cardColor="#121624"
            orientation="landscape"
            finish="glossy"
            cornerRadius={0.28}
            size={0.62}
            anchor="center"
            strapLength={0.34}
            strapColor="#18181b"
            strapWidth={0.65}
            metal="silver"
            gravity={1}
            damping={0.5}
            elasticity={0.5}
            breeze={0.45}
            interactive
            intro={false}
          />
        </div>

        {/* Bold stylish project title, 3-line summary & stack details beside the ID card */}
        <div
          className={
            isListMode
              ? `px-2 ${isCardLeft ? 'text-left' : 'text-right'}`
              : `pointer-events-none absolute top-1/2 -translate-y-1/2 w-[32vw] max-w-[540px] ${
                  isCardLeft
                    ? 'left-[calc(100%+clamp(16px,2.2vw,40px))] text-left'
                    : 'right-[calc(100%+clamp(16px,2.2vw,40px))] text-right'
                }`
          }
        >
          {project.id !== 'megasifi' && project.kind ? (
            <div
              className={`font-mono text-[11px] sm:text-[12px] tracking-[0.22em] uppercase mb-2 flex items-center gap-2 ${
                isCardLeft ? 'justify-start' : 'justify-end'
              }`}
              style={{ color: project.accent }}
            >
              <span>{project.kind}</span>
            </div>
          ) : null}

          <h3
            className="font-black uppercase tracking-[-0.03em] leading-[0.94] bg-gradient-to-b from-white via-white to-white/45 bg-clip-text text-transparent"
            style={{
              fontSize: isListMode
                ? 'clamp(32px, 8vw, 52px)'
                : 'clamp(42px, 5vw, 88px)'
            }}
          >
            {displayName}
          </h3>
        </div>
      </div>
    </article>
  );
}
