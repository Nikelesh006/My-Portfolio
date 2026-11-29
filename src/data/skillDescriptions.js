// PLACEHOLDER texts for tools my Experience section does not mention. Confirm or rewrite before publishing.
export const SKILL_DESCRIPTIONS = {
  'Node.js': 'Scalable custom backends, microservices and high-throughput REST APIs.',
  'Express': 'REST API layers with authentication and strict rate limiting.',
  'Fastify': 'High-performance backend services and APIs.',
  'Next.js': 'Modern full-stack web apps, part of my MERN-style architecture.',
  'React': 'Component-based interfaces for the web apps I build.',
  'JavaScript': 'The language behind my full-stack work, in the browser and on Node.js.',
  'Python': 'Scripting, backend services and AI tooling.',
  'Flask': 'Lightweight Python APIs and services.',
  'MongoDB': 'Schema design and optimization for production data.',
  'PostgreSQL': 'Relational schema design, with queries tuned for latency.',
  'MySQL': 'Relational databases for web applications.',
  'Redis': 'Caching that helped cut query latency by about 45%.',
  'Supabase': 'Postgres, auth and storage for fast product builds.',
  'Prisma': 'Typed database access and schema management.',
  'Docker': 'Containerized environments for consistent deployments.',
  'Kubernetes': 'Orchestrating containers in production.',
  'Jenkins': 'Automated build and delivery pipelines.',
  'Cloudflare': 'DNS, caching and edge protection for deployed sites.',
  'Sentry': 'Error tracking and monitoring for production apps.',
  'Postman': 'Designing, testing and documenting APIs.',
  'Git': 'Version control for every project.',
  'GitHub': 'Code hosting, reviews and GitHub Actions CI/CD.',
  'Hugging Face': 'Models and datasets for AI features.',
  'Ollama': 'Running local language models for AI agents.'
};

export function getSkillDescription(title) {
  return SKILL_DESCRIPTIONS[title] || title;
}
