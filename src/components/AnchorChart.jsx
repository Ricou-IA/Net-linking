import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { AnchorIndicator } from '@/components/ui/Badge';
import { ANCHOR_TYPES } from '@/lib/utils';

const COLORS = {
  brand: '#1E3A5F',
  exact: '#00D4AA',
  partial: '#3B93FF',
  naked: '#94A3B8',
};

export function AnchorChart({ distribution, targets }) {
  if (!distribution) {
    return (
      <Card>
        <CardHeader><h3 className="font-semibold text-surface-900">Répartition des ancres</h3></CardHeader>
        <CardContent>
          <p className="text-sm text-surface-500">Aucune donnée. Ajoutez des backlinks pour voir la répartition.</p>
        </CardContent>
      </Card>
    );
  }

  const chartData = ANCHOR_TYPES.map(t => ({
    name: t.label,
    value: distribution[`${t.value}_count`] || 0,
    pct: distribution[`${t.value}_pct`] || 0,
    target: distribution[`${t.value}_target`] || targets?.[t.value] || 0,
    status: distribution[`${t.value}_status`] || 'red',
    key: t.value,
  }));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-surface-900">Répartition des ancres</h3>
          <span className="text-xs text-surface-500">{distribution.total_backlinks} backlinks actifs</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex gap-6 items-center">
          <div className="w-40 h-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={65}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map(entry => (
                    <Cell key={entry.key} fill={COLORS[entry.key]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => [`${props.payload.pct}%`, name]}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E2E8F0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-1 space-y-2.5">
            {chartData.map(item => (
              <div key={item.key} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: COLORS[item.key] }} />
                  <span className="text-surface-700">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold tabular-nums">{item.pct}%</span>
                  <span className="text-surface-400 tabular-nums text-xs">/ {item.target}%</span>
                  <AnchorIndicator status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
