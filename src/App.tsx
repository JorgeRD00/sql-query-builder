import { useMemo, useState } from 'react';

type TableName = 'employees' | 'payroll' | 'tickets';
type Operator = '=' | '!=' | 'LIKE' | '>' | '<';

const SAMPLE_DATA: Record<TableName, Record<string, string | number>[]> = {
  employees: [
    { id: 1, name: 'Sofía Navarro', department: 'HR', role: 'Payroll Specialist', salary: 34000, status: 'Active' },
    { id: 2, name: 'Diego Herrera', department: 'Engineering', role: '.NET Developer', salary: 52000, status: 'Active' },
    { id: 3, name: 'Valeria Cruz', department: 'Operations', role: 'Logistics Lead', salary: 41000, status: 'Active' },
    { id: 4, name: 'Mateo Silva', department: 'Finance', role: 'Analyst', salary: 38000, status: 'On Leave' },
    { id: 5, name: 'Camila Vega', department: 'Engineering', role: 'Frontend Dev', salary: 48000, status: 'Active' },
    { id: 6, name: 'Andrés Molina', department: 'HR', role: 'Recruiter', salary: 31000, status: 'Inactive' },
  ],
  payroll: [
    { id: 101, employee: 'Sofía Navarro', period: '2026-12', gross: 34000, deductions: 5100, net: 28900 },
    { id: 102, employee: 'Diego Herrera', period: '2026-12', gross: 52000, deductions: 9360, net: 42640 },
    { id: 103, employee: 'Valeria Cruz', period: '2026-12', gross: 41000, deductions: 6560, net: 34440 },
    { id: 104, employee: 'Mateo Silva', period: '2026-12', gross: 38000, deductions: 5700, net: 32300 },
    { id: 105, employee: 'Camila Vega', period: '2026-12', gross: 48000, deductions: 8160, net: 39840 },
  ],
  tickets: [
    { id: 201, title: 'VPN Timeout', category: 'Network', priority: 'High', status: 'Open', days_open: 2 },
    { id: 202, title: 'Install SSMS', category: 'Software', priority: 'Medium', status: 'In Progress', days_open: 1 },
    { id: 203, title: 'Printer Offline', category: 'Hardware', priority: 'High', status: 'Open', days_open: 4 },
    { id: 204, title: 'Password Reset', category: 'Access', priority: 'Low', status: 'Resolved', days_open: 0 },
    { id: 205, title: 'ERP Report Slow', category: 'Database', priority: 'High', status: 'In Progress', days_open: 3 },
  ],
};

export default function App() {
  const [table, setTable] = useState<TableName>('employees');
  const [selectedCols, setSelectedCols] = useState<string[]>(Object.keys(SAMPLE_DATA.employees[0]));
  const [whereCol, setWhereCol] = useState('');
  const [operator, setOperator] = useState<Operator>('=');
  const [whereVal, setWhereVal] = useState('');
  const [orderCol, setOrderCol] = useState('');
  const [orderDir, setOrderDir] = useState<'ASC' | 'DESC'>('ASC');
  const [limit, setLimit] = useState(10);
  const [copied, setCopied] = useState(false);

  const columns = useMemo(() => Object.keys(SAMPLE_DATA[table][0]), [table]);

  function handleTableChange(next: TableName) {
    setTable(next);
    setSelectedCols(Object.keys(SAMPLE_DATA[next][0]));
    setWhereCol('');
    setWhereVal('');
    setOrderCol('');
  }

  function toggleCol(col: string) {
    setSelectedCols((prev) =>
      prev.includes(col) ? (prev.length > 1 ? prev.filter((c) => c !== col) : prev) : [...prev, col]
    );
  }

  const sql = useMemo(() => {
    const colsSql = selectedCols.length === columns.length ? '*' : selectedCols.join(', ');
    let q = `SELECT TOP ${limit} ${colsSql}\nFROM dbo.${table}`;
    if (whereCol && whereVal.trim() !== '') {
      const isNum = !Number.isNaN(Number(whereVal)) && operator !== 'LIKE';
      const formattedVal =
        operator === 'LIKE' ? `'%${whereVal.trim()}%'` : isNum ? whereVal.trim() : `'${whereVal.trim()}'`;
      q += `\nWHERE ${whereCol} ${operator} ${formattedVal}`;
    }
    if (orderCol) {
      q += `\nORDER BY ${orderCol} ${orderDir}`;
    }
    return q + ';';
  }, [table, selectedCols, columns.length, whereCol, operator, whereVal, orderCol, orderDir, limit]);

  const rows = useMemo(() => {
    let data = [...SAMPLE_DATA[table]];
    if (whereCol && whereVal.trim() !== '') {
      const raw = whereVal.trim().toLowerCase();
      data = data.filter((row) => {
        const cell = row[whereCol];
        if (operator === '=') return String(cell).toLowerCase() === raw;
        if (operator === '!=') return String(cell).toLowerCase() !== raw;
        if (operator === 'LIKE') return String(cell).toLowerCase().includes(raw);
        if (operator === '>') return Number(cell) > Number(whereVal);
        if (operator === '<') return Number(cell) < Number(whereVal);
        return true;
      });
    }
    if (orderCol) {
      data.sort((a, b) => {
        const va = a[orderCol];
        const vb = b[orderCol];
        if (typeof va === 'number' && typeof vb === 'number') {
          return orderDir === 'ASC' ? va - vb : vb - va;
        }
        return orderDir === 'ASC'
          ? String(va).localeCompare(String(vb))
          : String(vb).localeCompare(String(va));
      });
    }
    return data.slice(0, limit);
  }, [table, whereCol, operator, whereVal, orderCol, orderDir, limit]);

  async function copySql() {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500 text-xs font-bold text-slate-950">SQL</div>
            <span className="text-base font-semibold tracking-tight">Visual SQL Query Builder</span>
          </div>
          <span className="text-xs text-slate-400">SQL Server T-SQL Syntax</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Controls */}
          <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Table (FROM)</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {(['employees', 'payroll', 'tickets'] as TableName[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleTableChange(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                      table === t ? 'bg-cyan-500 text-slate-950' : 'border border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Columns (SELECT)</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {columns.map((col) => (
                  <button
                    key={col}
                    onClick={() => toggleCol(col)}
                    className={`rounded-md px-2.5 py-1 text-xs font-mono transition ${
                      selectedCols.includes(col)
                        ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Filter (WHERE)</label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <select
                  value={whereCol}
                  onChange={(e) => setWhereCol(e.target.value)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs outline-none"
                >
                  <option value="">(No filter)</option>
                  {columns.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <select
                  value={operator}
                  onChange={(e) => setOperator(e.target.value as Operator)}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs outline-none"
                >
                  <option value="=">=</option>
                  <option value="!=">!=</option>
                  <option value="LIKE">LIKE</option>
                  <option value=">">&gt;</option>
                  <option value="<">&lt;</option>
                </select>
              </div>
              <input
                value={whereVal}
                onChange={(e) => setWhereVal(e.target.value)}
                placeholder="Filter value..."
                disabled={!whereCol}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs outline-none focus:border-cyan-400 disabled:opacity-40"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Sort (ORDER BY)</label>
                <select
                  value={orderCol}
                  onChange={(e) => setOrderCol(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs outline-none"
                >
                  <option value="">(None)</option>
                  {columns.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Dir</label>
                <select
                  value={orderDir}
                  onChange={(e) => setOrderDir(e.target.value as 'ASC' | 'DESC')}
                  className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs outline-none"
                >
                  <option value="ASC">ASC</option>
                  <option value="DESC">DESC</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Limit (TOP {limit})</label>
              <input
                type="range"
                min={1}
                max={10}
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="mt-2 w-full accent-cyan-400"
              />
            </div>
          </section>

          {/* SQL Output & Results */}
          <section className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Generated SQL Query</span>
                <button
                  onClick={copySql}
                  className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-medium text-cyan-300 transition hover:bg-slate-800"
                >
                  {copied ? '✓ Copied!' : 'Copy SQL'}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-sm leading-relaxed text-emerald-300">
                {sql}
              </pre>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
                <span className="text-sm font-semibold">Live Results</span>
                <span className="text-xs text-slate-400">{rows.length} row{rows.length === 1 ? '' : 's'} returned</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                    <tr>
                      {selectedCols.map((c) => (
                        <th key={c} className="px-4 py-3 font-mono">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40">
                        {selectedCols.map((c) => (
                          <td key={c} className="px-4 py-2.5 text-slate-200">{String(row[c])}</td>
                        ))}
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={selectedCols.length} className="px-4 py-8 text-center text-sm text-slate-500">
                          No rows match this WHERE filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
