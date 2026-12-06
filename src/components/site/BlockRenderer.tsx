import { PageBlock } from '../../types/atelier';
import {
  BlogPreview,
  ContactSection,
  FaqAccordion,
  NewsletterPoster,
  PricingBand,
} from './ConversionBands';
import {
  AboutSplit,
  MarqueeBand,
  ServicesColumns,
  StatsBand,
  TestimonialsSlider,
} from './EditorialBands';
import { KineticHero } from './KineticHero';
import { ServiceSpotlight } from './ServiceSpotlight';
import { WorkShowcase } from './WorkShowcase';

export function BlockRenderer({
  block,
  prefillTopic,
  prefillBudget,
}: {
  block: PageBlock;
  prefillTopic?: string;
  prefillBudget?: string;
}) {
  if (!block.visible) return null;

  switch (block.type) {
    case 'hero':
      return <KineticHero block={block} />;
    case 'marquee':
      return <MarqueeBand block={block} />;
    case 'service-spotlight':
      return <ServiceSpotlight block={block} />;
    case 'services-columns':
      return <ServicesColumns block={block} />;
    case 'work-gallery':
      return <WorkShowcase block={block} />;
    case 'stats-band':
      return <StatsBand block={block} />;
    case 'testimonials':
      return <TestimonialsSlider block={block} />;
    case 'pricing':
      return <PricingBand block={block} />;
    case 'faq':
      return <FaqAccordion block={block} />;
    case 'about-split':
      return <AboutSplit block={block} />;
    case 'blog-preview':
      return <BlogPreview block={block} />;
    case 'newsletter':
      return <NewsletterPoster block={block} />;
    case 'contact-form':
      return (
        <ContactSection
          block={block}
          prefillTopic={prefillTopic}
          prefillBudget={prefillBudget}
        />
      );
    default:
      return null;
  }
}
