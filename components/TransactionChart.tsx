'use client';

import { BarChart, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Bar } from 'recharts';

interface ChartData {
  period: string;
  total: number;
}

interface TransactionChartProps {
  data: ChartData[];
}

export default function TransactionChart({ data }: TransactionChartProps) {
  // Debug logging
  console.log('TransactionChart received data:', data);
  
  // Calculate max value for better Y-axis scaling
  const maxValue = Math.max(...data.map(item => item.total), 0);
  const yAxisDomain = maxValue > 0 ? [0, maxValue * 1.1] : [0, 100];

  const formatTooltip = (value: number) => {
    return `$${value.toFixed(2)}`;
  };

  const formatYAxis = (value: number) => {
    return `$${value.toFixed(0)}`;
  };

  // Check if we have any non-zero data
  const hasData = data.some(item => item.total > 0);
  const totalAmount = data.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="space-y-4">
      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="period" 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              domain={yAxisDomain}
              tickFormatter={formatYAxis}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={formatTooltip}
              labelStyle={{ fontWeight: 'bold', color: '#374151' }}
            />
            <Bar 
              dataKey="total" 
              fill="#3b82f6" 
              radius={[4, 4, 0, 0]}
              stroke="#1d4ed8"
              strokeWidth={1}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Stats Below Chart */}
      {hasData && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-600">Total Amount</p>
            <p className="text-lg font-bold text-blue-900">${totalAmount.toFixed(2)}</p>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <p className="text-sm font-medium text-green-600">Active Months</p>
            <p className="text-lg font-bold text-green-900">{data.filter(item => item.total > 0).length}</p>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <p className="text-sm font-medium text-yellow-600">Average/Month</p>
            <p className="text-lg font-bold text-yellow-900">
              ${(totalAmount / data.filter(item => item.total > 0).length).toFixed(2)}
            </p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <p className="text-sm font-medium text-purple-600">Highest Month</p>
            <p className="text-lg font-bold text-purple-900">
              ${Math.max(...data.map(item => item.total)).toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* No Data Message */}
      {!hasData && (
        <div className="text-center py-12 text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Transaction Data</h3>
          <p className="text-gray-600">
            No transactions found for the selected period. Try selecting a different year or check if transactions exist.
          </p>
        </div>
      )}
    </div>
  );
}
