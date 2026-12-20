import './LeadCardCounts.css';

export default function LeadCardCounts({ StatusCount }) {
    const total = StatusCount?.totalLead || 0;

    const countByStatus = (status) =>
        StatusCount?.[status] || 0;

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
        count: countByStatus('newCount'),
        },
        {
        key: 'contacted',
        label: 'Contacted',
        count: countByStatus('contactedCount'),
        },
        {
        key: 'interested',
        label: 'Interested',
        count: countByStatus('interestedCount'),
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