import LeadPage from './pages/LeadPage/LeadPage.jsx';
import leadsIcon from './assets/group.png';

export const DEFAULT_PATH = '/leads';

export const ROUTES = [
  {
    path: '/leads',
    label: 'Leads',
    icon: leadsIcon,
    element: <LeadPage />,
  },
];