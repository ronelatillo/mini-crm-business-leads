
export default function LeadTable({ leads }) {
    return (
        <table>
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
                {leads.map((lead) => (
                    <tr key={lead.id}>
                        <td>{lead.name}</td>
                        <td>{lead.category}</td>
                        <td>{lead.city}</td>
                        <td>{lead.phone}</td>
                        <td>{lead.email}</td>
                        <td>{lead.source}</td>
                        <td>{lead.status}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}