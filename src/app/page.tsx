import { ViewTransition } from 'react';
import { LandingPage } from '@/components/LandingPage';

export default function HomePage() {
  return (
    <ViewTransition
      enter={{
        'nav-forward': 'nav-forward',
        'nav-back': 'nav-back',
        default: 'page-fade',
      }}
      exit={{
        'nav-forward': 'nav-forward',
        'nav-back': 'nav-back',
        default: 'page-fade',
      }}
      default="none"
    >
      <LandingPage />
    </ViewTransition>
  );
}
