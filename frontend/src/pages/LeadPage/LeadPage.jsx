
import { useState, useEffect } from 'react';
import './LeadPage.css';
import LeadTable from '../../components/LeadTable/LeadTable.jsx';
import LeadCardCounts from '../../components/LeadCardCounts/LeadCardCounts';

export default function LeadPage() {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLeads = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch('/api/leads');
                if (!response.ok) {
                    throw new Error('Failed to fetch leads');
                }
                const data = await response.json();
                setLeads(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchLeads();
    }, []);

    return (
        <div className="lead-page">
            <header className="lead-page-header">
                <div>
                    <div className="lead-page-title-row">
                        <h1 className="lead-page-title">Leads</h1>
                        {!loading && !error && 
                        <span className="lead-page-total">{leads.length} total</span>}
                    </div>
                    <p className="lead-page-subtitle">Manage your leads effectively</p>
                </div>
            </header>
            
            <section className="lead-page-contents">
                {loading && <p className="lead-page-message">Loading...</p>}
                {error && <p className="lead-page-message lead-page-error">Error: {error}</p>}
                

                {!loading && !error && (
                    <>
                        <LeadCardCounts leads={leads} />
                        <LeadTable leads={leads} />
                    </>
                )}
            </section>
        </div>
    );
}