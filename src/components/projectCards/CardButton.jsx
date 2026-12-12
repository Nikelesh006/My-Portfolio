function ArrowUpRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="project-card-btn-icon flex-none"
    >
      <path d="M7 17L17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

export default function CardButton({
  variant = 'secondary',
  icon = 'none',
  href,
  onClick,
  ariaHaspopup,
  children
}) {
  const isPrimary = variant === 'primary';
  const className = `project-card-btn ${
    isPrimary ? 'project-card-btn--primary' : 'project-card-btn--secondary'
  }`;
  const iconEl = icon === 'arrow-up-right' ? <ArrowUpRightIcon /> : null;

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        <span>{children}</span>
        {iconEl}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup={ariaHaspopup}
      className={className}
    >
      <span>{children}</span>
      {iconEl}
    </button>
  );
}
