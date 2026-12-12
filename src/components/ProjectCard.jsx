import Lanyard from './Lanyard';

export default function ProjectCard({
  project,
  index,
  cardRef,
  onFocusCard,
  style,
  className = '',
  isListMode = false
}) {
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
            ? `w-[85%] sm:w-[70%] h-[clamp(320px,50vh,440px)] ${
                index % 2 === 0 ? 'mr-auto' : 'ml-auto'
              }`
            : 'w-[var(--card-w)] h-[clamp(380px,62vh,600px)]'
        }
      >
        <Lanyard
          frontImage={project.image}
          imageFit="cover"
          cardColor="#121624"
          orientation="landscape"
          finish="glossy"
          cornerRadius={0.28}
          size={0.68}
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
    </article>
  );
}
