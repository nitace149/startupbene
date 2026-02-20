/**
 * Seed script – populates the deals collection with demo data.
 *
 * Usage:
 *   npm run seed          → clears deals then inserts seed data
 *   npm run seed -- --clear  → clears deals only
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Deal = require('../models/Deal');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/startupbene';

const SEED_DEALS = [
  // ── Cloud ────────────────────────────────────────────
  {
    title: 'AWS Activate Credits',
    description:
      'Get up to $100,000 in AWS credits through the Activate program. Covers EC2, S3, Lambda, and more. Perfect for bootstrapping your cloud infrastructure without upfront cost.',
    partner: { name: 'Amazon Web Services', logoUrl: '', website: 'https://aws.amazon.com' },
    category: 'cloud',
    accessLevel: 'locked',
    dealValue: '$100,000 in credits',
    estimatedSavings: 100000,
    eligibilityConditions:
      'Startup must be pre-revenue or <$1M ARR. Verified through an approved accelerator or incubator.',
    expiresAt: null
  },
  {
    title: 'Google Cloud for Startups',
    description:
      'Access Google Cloud Platform credits and technical support designed for early-stage startups. Includes credits for GCP services, Firebase, and Google Workspace.',
    partner: { name: 'Google Cloud', logoUrl: '', website: 'https://cloud.google.com' },
    category: 'cloud',
    accessLevel: 'public',
    dealValue: '$10,000 in GCP credits',
    estimatedSavings: 10000,
    eligibilityConditions: 'Open to any verified startup with fewer than 100 employees.',
    expiresAt: null
  },
  {
    title: 'DigitalOcean Startup Credits',
    description:
      'Bootstrap your infrastructure with DigitalOcean. Deploy droplets, managed databases, and Kubernetes clusters with generous startup credits.',
    partner: { name: 'DigitalOcean', logoUrl: '', website: 'https://www.digitalocean.com' },
    category: 'cloud',
    accessLevel: 'public',
    dealValue: '$500 in credits',
    estimatedSavings: 500,
    eligibilityConditions: 'Open to all authenticated startups.',
    expiresAt: null
  },

  // ── Marketing ────────────────────────────────────────
  {
    title: 'HubSpot for Startups',
    description:
      'Up to 90% off HubSpot\'s Marketing, Sales, and Service Hubs. Build your marketing funnel, automate outreach, and track conversions from day one.',
    partner: { name: 'HubSpot', logoUrl: '', website: 'https://www.hubspot.com' },
    category: 'marketing',
    accessLevel: 'locked',
    dealValue: '90% off for 2 years',
    estimatedSavings: 22800,
    eligibilityConditions:
      'Startup must be backed by a VC or accelerator. Verified account required.',
    expiresAt: null
  },
  {
    title: 'Mailchimp Startup Offer',
    description:
      'Get a head start on email marketing with Mailchimp\'s Standard plan. Automate campaigns, segment your audience, and grow your subscriber base.',
    partner: { name: 'Mailchimp', logoUrl: '', website: 'https://mailchimp.com' },
    category: 'marketing',
    accessLevel: 'public',
    dealValue: '6 months free',
    estimatedSavings: 600,
    eligibilityConditions: 'Open to startups with fewer than 10,000 subscribers.',
    expiresAt: null
  },

  // ── Analytics ────────────────────────────────────────
  {
    title: 'Mixpanel Growth Plan',
    description:
      'Deep product analytics to understand user behaviour. Track events, build funnels, and measure retention — the metrics that matter most for growth.',
    partner: { name: 'Mixpanel', logoUrl: '', website: 'https://mixpanel.com' },
    category: 'analytics',
    accessLevel: 'locked',
    dealValue: '1 year free',
    estimatedSavings: 1200,
    eligibilityConditions: 'Must have a verified startup account and be pre-Series B.',
    expiresAt: null
  },
  {
    title: 'Amplitude Startup Program',
    description:
      'Product analytics built for fast-moving teams. Understand your users, optimise onboarding, and drive engagement with powerful dashboards.',
    partner: { name: 'Amplitude', logoUrl: '', website: 'https://amplitude.com' },
    category: 'analytics',
    accessLevel: 'public',
    dealValue: '$10,000 credit',
    estimatedSavings: 10000,
    eligibilityConditions: 'Open to startups in their first 2 years.',
    expiresAt: null
  },

  // ── Productivity ─────────────────────────────────────
  {
    title: 'Notion Team Plan',
    description:
      'All-in-one workspace for docs, wikis, and project management. Keep your team aligned and your knowledge organised with Notion\'s flexible building blocks.',
    partner: { name: 'Notion', logoUrl: '', website: 'https://www.notion.so' },
    category: 'productivity',
    accessLevel: 'public',
    dealValue: '6 months free (up to 10 seats)',
    estimatedSavings: 450,
    eligibilityConditions: 'Open to startups with up to 50 employees.',
    expiresAt: null
  },
  {
    title: 'Figma for Startups',
    description:
      'Design, prototype, and collaborate in real time. Figma Pro gives your design team unlimited projects and advanced prototyping capabilities.',
    partner: { name: 'Figma', logoUrl: '', website: 'https://www.figma.com' },
    category: 'productivity',
    accessLevel: 'locked',
    dealValue: '1 year free Professional',
    estimatedSavings: 600,
    eligibilityConditions: 'Verified startup, pre-Series A preferred.',
    expiresAt: null
  },

  // ── Security ─────────────────────────────────────────
  {
    title: 'Snyk Developer Security',
    description:
      'Find and fix vulnerabilities in your open-source dependencies, container images, and infrastructure as code — before they reach production.',
    partner: { name: 'Snyk', logoUrl: '', website: 'https://snyk.io' },
    category: 'security',
    accessLevel: 'public',
    dealValue: '1 year free Team plan',
    estimatedSavings: 840,
    eligibilityConditions: 'Open to all startups with a public or private repository.',
    expiresAt: null
  },

  // ── Design ───────────────────────────────────────────
  {
    title: 'Canva Pro for Startups',
    description:
      'Create stunning marketing materials, social posts, and pitch decks. Canva Pro unlocks premium templates, brand kits, and unlimited exports.',
    partner: { name: 'Canva', logoUrl: '', website: 'https://www.canva.com' },
    category: 'design',
    accessLevel: 'public',
    dealValue: '12 months free Pro',
    estimatedSavings: 168,
    eligibilityConditions: 'Open to startups in their first 3 years.',
    expiresAt: null
  },

  // ── DevTools ─────────────────────────────────────────
  {
    title: 'GitHub Enterprise',
    description:
      'Advanced security, code scanning, and collaboration features for your engineering team. GitHub Enterprise gives you SAML SSO, audit logs, and priority support.',
    partner: { name: 'GitHub', logoUrl: '', website: 'https://github.com' },
    category: 'devtools',
    accessLevel: 'locked',
    dealValue: '50% off for 2 years',
    estimatedSavings: 2400,
    eligibilityConditions: 'Startup must be backed or in an accelerator program. Verified account needed.',
    expiresAt: null
  },
  {
    title: 'Vercel Pro Hosting',
    description:
      'Deploy your Next.js or any frontend app with zero configuration. Vercel Pro includes analytics, edge functions, and enterprise-grade SLAs.',
    partner: { name: 'Vercel', logoUrl: '', website: 'https://vercel.com' },
    category: 'devtools',
    accessLevel: 'public',
    dealValue: '$100 hosting credit',
    estimatedSavings: 100,
    eligibilityConditions: 'Open to all authenticated startups.',
    expiresAt: null
  },

  // ── Communication ────────────────────────────────────
  {
    title: 'Slack Pro for Startups',
    description:
      'Keep your team connected with Slack Pro. Unlimited integrations, searchable history, and huddles make remote collaboration seamless.',
    partner: { name: 'Slack', logoUrl: '', website: 'https://slack.com' },
    category: 'communication',
    accessLevel: 'public',
    dealValue: '1 year free Pro',
    estimatedSavings: 312,
    eligibilityConditions: 'Open to startups with up to 100 team members.',
    expiresAt: null
  }
];

(async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('  ✓ Connected to MongoDB');

    const clearOnly = process.argv.includes('--clear');

    // Clear existing deals
    const { deletedCount } = await Deal.deleteMany({});
    console.log(`  ✓ Cleared ${deletedCount} existing deals`);

    if (!clearOnly) {
      const inserted = await Deal.insertMany(SEED_DEALS);
      console.log(`  ✓ Inserted ${inserted.length} seed deals`);
    }

    await mongoose.disconnect();
    console.log('  ✓ Done\n');
  } catch (err) {
    console.error('  ✖ Seed error:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  }
})();
