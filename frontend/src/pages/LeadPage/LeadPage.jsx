import { useState } from 'react';
import './LeadPage.css';
import LeadTable from '../../components/LeadTable/LeadTable.jsx';
import LeadCardCount from '../../components/LeadCardCounts/LeadCardCounts.jsx';
import LeadDataDrawer from '../../components/LeadDataDrawer/LeadDataDrawer.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import { useLeadDrawer, useLeadFilters, useLeads, useStatusCounts } from '../../hooks/useLeads.js';

const initialQuery = {
  page: 0,
  size: 10,
  search: '',
  city: '',
  category: '',
};

export default function LeadPage() {
  const [query, setQuery] = useState(initialQuery);

  const leads = useLeads(query, setQuery);
  const { filters, error: filtersError } = useLeadFilters();
  const counts = useStatusCounts();
  const drawer = useLeadDrawer(() => {
    leads.reload();
    counts.reload();
  });

  const error = leads.error || filtersError || counts.error;

  return (
    <div className="lead-page">
      <header className="lead-page-header">
        <div>
          <div className="lead-page-title-row">
            <h1 className="lead-page-title">Leads</h1>
            {leads.pageData && (
              <span className="lead-page-total">
                {leads.pageData.totalElements.toLocaleString()} matching
              </span>
            )}
          </div>
          <p className="lead-page-subtitle">Filter local hospitality leads and click any row to update contact info, notes, or status.</p>
        </div>
      </header>

      <section className="lead-page-contents">
        {error && (
          <p className="lead-page-message lead-page-error" role="alert">
            Error: {error}
          </p>
        )}

        <LeadCardCount StatusCount={counts.statusCount} />

        <LeadTable
          pageData={leads.pageData}
          filters={filters}
          query={query}
          onQueryChange={setQuery}
          loading={leads.loading}
          onLeadSelect={drawer.open}
        />

        {drawer.isOpen && (
          <LeadDataDrawer
            lead={drawer.lead}
            loading={drawer.loading}
            saving={drawer.saving}
            error={drawer.error}
            onClose={drawer.close}
            onSave={drawer.save}
          />
        )}
      </section>
      <hr className="custom-hr" />
      <Footer />
    </div>
  );
}