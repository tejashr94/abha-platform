export function Table({ columns, data, getRowKey, emptyMessage = "No records available.", }) {
    return (<div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((col) => (<th key={col.key} scope="col" className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600 ${col.className ?? ""}`}>
                {col.header}
              </th>))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.length === 0 ? (<tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-500">
                {emptyMessage}
              </td>
            </tr>) : (data.map((row) => (<tr key={getRowKey(row)} className="hover:bg-slate-50/70">
                {columns.map((col) => (<td key={col.key} className={`px-4 py-3 text-slate-700 ${col.className ?? ""}`}>
                    {col.render(row)}
                  </td>))}
              </tr>)))}
        </tbody>
      </table>
    </div>);
}
