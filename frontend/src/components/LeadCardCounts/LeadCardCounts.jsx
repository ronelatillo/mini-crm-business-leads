import './LeadCardCounts.css';

export default function LeadCardCounts({ leads = [] }) {
    const total = leads.length;

    const countByStatus = (status) =>
        leads.filter(
        (lead) => String(lead.status ?? '').trim().toLowerCase() === status
        ).length;

    const getPercentage = (count) =>
        total === 0 ? 0 : Math.round((count / total) * 100);

    const cards = [
        {
        key: 'total',
        label: 'Total Leads',
        count: total,
        note: 'All leads in your CRM',
        },
        {
        key: 'new',
        label: 'New Leads',
        count: countByStatus('new'),
        },
        {
        key: 'contacted',
        label: 'Contacted',
        count: countByStatus('contacted'),
        },
        {
        key: 'interested',
        label: 'Interested',
        count: countByStatus('interested'),
        },
    ];

    return (
        <section className="lead-count-grid" aria-label="Lead counts">
        {cards.map((card) => {
            const percentage =
            card.key === 'total' ? null : getPercentage(card.count);

            return (
            <article
                className={`lead-count-card lead-count-card--${card.key}`}
                key={card.key}
            >
                <div className="lead-count-card-top">
                <h2 className="lead-count-label">{card.label}</h2>
                {percentage !== null && (
                    <span className="lead-count-badge">{percentage}%</span>
                )}
                </div>

                <p className="lead-count-value">
                {card.count.toLocaleString()}
                </p>

                <p className="lead-count-note">
                {card.note ?? `${percentage}% of total`}
                </p>
            </article>
            );
        })}
        </section>
    );
}