import { useCallback, useEffect, useState } from 'react';
import { getLead, getLeadFilters, getLeads, getStatusCounts, updateLead } from '../api/leadapi.js';

const isAbort = (err) => err.name === 'AbortError';

export function useLeads(query, setQuery) {
    const [pageData, setPageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchPage() {
            setLoading(true);
            setError(null);

            try {
                const data = await getLeads(query, controller.signal);

                if (data.totalPages > 0 && query.page >= data.totalPages) {
                setQuery((current) => ({ ...current, page: data.totalPages - 1 }));
                return;
                }

                setPageData(data);
            } catch (err) {
                if (!isAbort(err)) setError(err.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        fetchPage();
        return () => controller.abort();
    }, [query, version, setQuery]);

    const reload = useCallback(() => setVersion((v) => v + 1), []);

    return { pageData, loading, error, reload };
}

export function useLeadFilters() {
    const [filters, setFilters] = useState({ cities: [], categories: [] });
    const [error, setError] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchFilters() {
        try {
            setFilters(await getLeadFilters(controller.signal));
        } catch (err) {
            if (!isAbort(err)) setError(err.message);
        }
        }

        fetchFilters();
        return () => controller.abort();
    }, []);

    return { filters, error };
}

export function useStatusCounts() {
    const [statusCount, setStatusCount] = useState(null);
    const [error, setError] = useState(null);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchStatusCount() {
            try {
                setStatusCount(await getStatusCounts(controller.signal));
            } catch (err) {
                if (!isAbort(err)) setError(err.message);
            }
        }

        fetchStatusCount();
        return () => controller.abort();
    }, [version]);

    const reload = useCallback(() => setVersion((v) => v + 1), []);

    return { statusCount, error, reload };
}

export function useLeadDrawer(onSaved) {
    const [selectedLeadId, setSelectedLeadId] = useState(null);
    const [lead, setLead] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (selectedLeadId == null) return;
        const controller = new AbortController();

        async function fetchLead() {
            setLoading(true);
            setError(null);

            try {
                setLead(await getLead(selectedLeadId, controller.signal));
            } catch (err) {
                if (!isAbort(err)) setError(err.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        fetchLead();
        return () => controller.abort();
    }, [selectedLeadId]);

    const close = useCallback(() => {
        setSelectedLeadId(null);
        setLead(null);
        setError(null);
    }, []);

    async function save(formData) {
        setSaving(true);
        setError(null);

        try {
            const { id, category, ...body } = formData;
            await updateLead(id, body);
            close();
            onSaved?.();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    return {
        isOpen: selectedLeadId != null,
        lead,
        loading,
        error,
        saving,
        open: setSelectedLeadId,
        close,
        save,
    };
}