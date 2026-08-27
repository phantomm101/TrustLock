import { Shield, Truck, Briefcase } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface ProductConfig {
  name: string;
  /** Compact label for tight layouts (e.g. the CTA slider on mobile). */
  short: string;
  use: string;
  desc: string;
  /** Who is involved and where funds sit, rendered as a flow strip. */
  flow: string[];
  icon: LucideIcon;
  /** Where the escrow flow for this product starts (the create page, type-locked). */
  createTo: string;
}

/** The three TrustLock product lines — single source of truth. */
export const PRODUCTS: ProductConfig[] = [
  {
    name: 'SafeRent',
    short: 'SafeRent',
    use: 'Rentals & deposits',
    desc: 'Vehicle, equipment, and property rentals where the security deposit is held in escrow and returned only when the item comes back undamaged.',
    flow: ['Renter', 'Deposit in escrow', 'Owner'],
    icon: Shield,
    createTo: '/create?type=rental',
  },
  {
    name: 'Verified Delivery',
    short: 'Delivery',
    use: 'Purchases & e-commerce',
    desc: 'Buyer funds stay locked until a delivery agent scans the sender QR at pickup and the receiver QR at drop-off.',
    flow: ['Buyer', 'Escrow', 'Delivery', 'Seller'],
    icon: Truck,
    createTo: '/create?type=purchase',
  },
  {
    name: 'Freelance Escrow',
    short: 'Freelance',
    use: 'Milestone payments',
    desc: 'Clients fund milestone-based contracts up front. Each milestone is released to the freelancer only after client approval.',
    flow: ['Client', 'Milestones', 'Freelancer'],
    icon: Briefcase,
    createTo: '/create?type=freelance',
  },
];
