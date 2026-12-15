// Replace PLACEHOLDER texts and add screenshots in public/projects/ (16:10 WebP, about 1600x1000)

export const PROJECTS = [
  {
    id: 'megasifi',
    title: 'Megasifi',
    kind: 'E-commerce platform',
    variant: 'browser',
    focus: 'center top',
    fit: 'cover',
    summary: 'A complete **e-commerce platform** I built and shipped, live at **megasifi.shop**.',
    tags: ['Node.js', 'Express', 'MongoDB'],
    role: 'Full-stack developer',
    links: { live: 'https://www.megasifi.shop', code: '' },
    image: '/projects/megasifi.webp',
    backImage: '/projects/megasifi-back.png',
    accent: '#8b7bff',
    details: [
      'PLACEHOLDER: what you built with **key technical highlights**',
      'PLACEHOLDER: result or impact'
    ]
  },
  {
    id: 'planet-mini',
    title: 'Planet Mini',
    kind: 'E-commerce store',
    variant: 'split',
    focus: 'center top',
    fit: 'cover',
    summary:
      'An online store with **Razorpay payments** and **WhatsApp Cloud API** alerts that notify both the **admin** and the **customer** after every order.',
    tags: ['Node.js', 'Razorpay', 'WhatsApp Cloud API'],
    role: 'Full-stack developer',
    links: { live: '', code: '' },
    image: '/projects/planet-mini.webp',
    backImage: '/projects/planet-mini-back.png',
    accent: '#2dd4bf',
    details: [
      'Order notifications to the **admin** and the **customer** after a successful **Razorpay payment**',
      'PLACEHOLDER: result or impact'
    ]
  },
  {
    id: 'synergy-tech-labs',
    title: 'Synergy Tech Labs',
    kind: 'Embedded Systems & IoT',
    variant: 'ticket',
    focus: 'center top',
    fit: 'cover',
    status: 'SHIPPED',
    summary:
      'Innovation in **Embedded Systems & IoT** — storefront for **development boards** and **lab hardware**.',
    tags: ['React', 'IoT Hardware', 'E-commerce'],
    role: 'Full-stack developer',
    links: { live: 'https://synergy-dusky-theta.vercel.app/', code: '' },
    image: '/projects/synergy-tech-labs.webp',
    backImage: '/projects/synergy-back.png',
    accent: '#fb7185',
    details: ['PLACEHOLDER']
  }
];
