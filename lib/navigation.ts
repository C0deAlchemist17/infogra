export interface NavItem {
  name: string
  href: string
  hasDropdown?: boolean
  children?: { name: string; description: string; href: string }[]
}

export const mainNavigation: NavItem[] = [
  { name: 'Home', href: '/' },
  { name: 'Store', href: '/store' },
  { name: 'Build PC', href: '/build-your-pc' },
  { name: 'App', href: '/app' },
  { name: 'Academy', href: '/academy' },
  {
    name: 'Services',
    href: '/services',
    hasDropdown: true,
    children: [
      { name: 'Web Development', description: 'Custom web solutions', href: '/services#web-development' },
      { name: 'Mobile Apps', description: 'iOS & Android applications', href: '/services#mobile-apps' },
      { name: 'UI/UX Design', description: 'User-centered design', href: '/services#ui-ux' },
      { name: 'Branding', description: 'Identity & strategy', href: '/services#branding' },
      { name: 'AI Solutions', description: 'Intelligent automation', href: '/services#ai' },
      { name: 'Cloud Services', description: 'Scalable infrastructure', href: '/services#cloud' },
    ],
  },
  { name: 'Work', href: '/projects' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
]

export const footerNavigation = {
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Our Team', href: '/team' },
    { name: 'Case Studies', href: '/case-studies' },
    { name: 'Portfolio', href: '/portfolio' },
  ],
  services: [
    { name: 'Web Development', href: '/services#web-development' },
    { name: 'UI/UX Design', href: '/services#ui-ux' },
    { name: 'Digital Marketing', href: '/services#marketing' },
    { name: 'Consulting', href: '/services#consulting' },
  ],
  resources: [
    { name: 'INFOGRA Academy', href: '/academy' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Industries', href: '/industries' },
    { name: 'Contact', href: '/contact' },
  ],
  legal: [
    { name: 'Privacy Policy', href: '/privacy-policy' },
    { name: 'Terms of Service', href: '/terms' },
  ],
}

export const siteConfig = {
  name: 'INFOGRA',
  tagline: 'Digital Experience Architects',
  url: typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_SITE_URL ? process.env.NEXT_PUBLIC_SITE_URL : 'https://infogra.tech',
  email: 'infograofficial1@gmail.com',
  phone: '+20 106 186 6211',
  // Displayed mobile contact number (shown on contact/store UI).
  mobile: '+201557016170',
  // WhatsApp order recipient — intentionally a DIFFERENT number than `mobile`.
  // All WhatsApp ordering (cart, product pages, PC builder, contact) routes here.
  // TODO(business): confirm whether orders should go to `mobile` instead and
  // update this single value if so — do not hardcode numbers in components.
  whatsapp: '201061866211',
}
