import SectionHeading from './SectionHeading';

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-label="Experience"
      className="relative w-full min-h-[100dvh] bg-white text-[#0a0a0a] flex flex-col items-center justify-between px-[5vw] pt-[calc(var(--nav-h,72px)+3vh)] pb-12 overflow-hidden"
    >
      <SectionHeading text="Experience" />

      <div className="flex-1 w-full max-w-[1160px] flex items-center justify-center my-auto py-4">
        <div className="experience-laptop-drift w-full max-w-[min(86vw,920px)] flex items-center justify-center">
          <img
            src="/projects/experience-laptop.jpg"
            alt="Silver laptop showcase"
            loading="lazy"
            decoding="async"
            draggable={false}
            className="w-full h-auto max-h-[66dvh] object-contain select-none block"
          />
        </div>
      </div>

      <style>{`
        @keyframes experienceLaptopDrift {
          0%, 100% {
            transform: perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg);
          }
          50% {
            transform: perspective(1200px) translate3d(0, -10px, 12px) rotateX(1.2deg) rotateY(-1.6deg);
          }
        }
        .experience-laptop-drift {
          animation: experienceLaptopDrift 10s ease-in-out infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .experience-laptop-drift {
            animation: none;
            will-change: auto;
          }
        }
      `}</style>
    </section>
  );
}
