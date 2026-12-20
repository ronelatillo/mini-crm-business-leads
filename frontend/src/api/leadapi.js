async function request(url, errorMessage, options = {}) {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(errorMessage);
    return response.json();
}

export function buildFilterParams(query) {
    const params = new URLSearchParams();
    if (query.search) params.set('search', query.search);
    if (query.city) params.set('city', query.city);
    if (query.category) params.set('category', query.category);
    return params;
}

export function getLeads(query, signal) {
    const params = buildFilterParams(query);
    params.set('page', String(query.page));
    params.set('size', String(query.size));
    return request(`/api/leads?${params}`, 'Failed to fetch leads', { signal });
}

export function getLeadFilters(signal) {
    return request('/api/leads/filters', 'Failed to fetch lead filters', { signal });
}

export function getStatusCounts(signal) {
    return request('/api/leads/counts', 'Failed to fetch status count', { signal });
}

export function getLead(id, signal) {
    return request(`/api/leads/${id}`, 'Failed to fetch lead', { signal });
}

export function updateLead(id, body) {
    return request(`/api/leads/${id}`, 'Failed to save lead', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
}

export function getExportUrl(query) {
    return `/api/leads/export?${buildFilterParams(query)}`;
}