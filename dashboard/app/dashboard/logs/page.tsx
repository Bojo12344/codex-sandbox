import { getLogs } from "../../lib/api";

export default async function LogsPage() {
  const data = await getLogs();
  return (
    <div className="card">
      <h2>Logs</h2>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Message</th>
            <th>Action</th>
            <th>Reason</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {data.data?.map((row: any) => (
            <tr key={row.decision_id}>
              <td>{row.user_name}</td>
              <td>{row.message}</td>
              <td>{row.action}</td>
              <td>{row.reason}</td>
              <td>{new Date(row.created_at).toLocaleTimeString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
