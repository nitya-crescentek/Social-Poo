import AppTabs from '@/components/app-tabs';

// Everything in (app) needs a logged-in user. The root layout only opens
// this group when there's a session.
export default function AppLayout() {
  return <AppTabs />;
}
