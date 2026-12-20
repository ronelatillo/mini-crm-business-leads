import { useEffect, useState } from 'react';
import './LeadTable.css';
import searchIcon from '../../assets/magnifier.png';

import prevIcon from '../../assets/left-arrow.png';
import nextIcon from '../../assets/right-arrow.png';
function getSource(lead) {
  if (lead.source) return lead.source;
  if (lead.sourceUrl?.includes('openstreetmap.org')) return 'OpenStreetMap';
  if (lead.website || lead.sourceUrl) return 'Website';
  return '—';
}

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  if (currentPage <= 2) return [0, 1, 2, 3, '…', totalPages - 1];
  if (currentPage >= totalPages - 3) {
    return [0, '…', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1];
  }

  return [0, '…', currentPage - 1, currentPage, currentPage + 1, '…', totalPages - 1];
}

export default function LeadTable({
  pageData,
  filters,
  query,
  onQueryChange,
  loading,
  onLeadSelect,
}) {
  const [searchText, setSearchText] = useState(query.search);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText !== query.search) {
        onQueryChange((current) => ({
          ...current,
          page: 0,
          search: searchText.trim(),
        }));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchText, query.search, onQueryChange]);

  const leads = pageData?.content ?? [];
  const totalPages = pageData?.totalPages ?? 0;
  const currentPage = pageData?.number ?? 0;
  const firstResult = pageData?.totalElements
    ? currentPage * pageData.size + 1
    : 0;
  const lastResult = currentPage * (pageData?.size ?? 10) + leads.length;

  function updateFilter(key, value) {
    onQueryChange((current) => ({ ...current, page: 0, [key]: value }));
  }

  function exportCsv() {
    const params = new URLSearchParams();

    if (query.search) params.set('search', query.search);
    if (query.city) params.set('city', query.city);
    if (query.category) params.set('category', query.category);

    window.location.assign(`/api/leads/export?${params}`);
  }

  return (
    <section className="lead-table-card" aria-label="Leads table">
      <div className="lead-table-toolbar">
        <label className="lead-table-search">
          <img className="lead-table-search-icon" src={searchIcon} alt="" />
          <input
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search leads by name, address, email..."
            aria-label="Search leads"
          />
        </label>

        <label className="lead-table-filter">
          <span>City:</span>
          <select
            value={query.city}
            onChange={(event) => updateFilter('city', event.target.value)}
            aria-label="Filter by city"
          >
            <option value="">All Cities</option>
            {filters.cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </label>

        <label className="lead-table-filter">
          <span>Category:</span>
          <select
            value={query.category}
            onChange={(event) => updateFilter('category', event.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {filters.categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>

        <button
          className="lead-table-export"
          type="button"
          onClick={exportCsv}
        >
         <span className="lead-table-export-icon" aria-hidden="true" /> Export CSV
        </button>
      </div>

      <div className="lead-table-scroll">
        <table className="lead-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>City</th>
              <th>Phone Number</th>
              <th>Email</th>
              <th>Source</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={7} className="lead-table-message">Loading leads…</td></tr>
            )}

            {!loading && leads.map((lead) => {
              const status = String(lead.status ?? 'New');
              const statusClass = status.toLowerCase();

              return (
                <tr
                  key={lead.id}
                  className="lead-table-row"
                  tabIndex={0}
                  onClick={() => onLeadSelect(lead.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') onLeadSelect(lead.id);
                  }}
                >
                  <td className="lead-table-name">{lead.name || '—'}</td>
                  <td>{lead.category || '—'}</td>
                  <td>{lead.city || '—'}</td>
                  <td>{lead.phone || '—'}</td>
                  <td className="lead-table-email">{lead.email || '—'}</td>
                  <td>{getSource(lead)}</td>
                  <td>
                    <span className={`lead-status-badge lead-status-badge--${statusClass}`}>
                      <span className="lead-status-dot" aria-hidden="true" />
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })}

            {!loading && leads.length === 0 && (
              <tr>
                <td colSpan={7} className="lead-table-message">
                  No leads match your search or filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="lead-table-footer">
        <p>
          Showing {firstResult}–{lastResult} of{' '}
          {(pageData?.totalElements ?? 0).toLocaleString()} leads
        </p>

        <nav className="lead-table-pagination" aria-label="Lead table pages">
          <button
            type="button"
            onClick={() => onQueryChange((current) => ({ ...current, page: currentPage - 1 }))}
            disabled={loading || currentPage === 0}
          >
            <img className="lead-table-page-icon" src={prevIcon} alt="" /> Prev
          </button>

          {getPageNumbers(currentPage, totalPages).map((page, index) =>
            page === '…' ? (
              <span key={`ellipsis-${index}`}>…</span>
            ) : (
              <button
                type="button"
                key={page}
                className={page === currentPage ? 'is-current' : ''}
                aria-current={page === currentPage ? 'page' : undefined}
                onClick={() => onQueryChange((current) => ({ ...current, page }))}
                disabled={loading}
              >
                {page + 1}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onQueryChange((current) => ({ ...current, page: currentPage + 1 }))}
            disabled={loading || currentPage >= totalPages - 1}
          >
            <img className="lead-table-page-icon" src={nextIcon} alt="" /> Next 
          </button>
        </nav>
      </footer>
    </section>
  );
}