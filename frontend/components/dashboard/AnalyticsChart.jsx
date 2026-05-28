"use client";
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const AnalyticsChart = ({ data }) => {
  const COLORS = ['#4caf50', '#ff9800', '#f44336']; // Green (Completed), Orange (Pending), Red (Overdue)

  if (!data) return <div className="text-gray-500 flex items-center justify-center h-full">Loading intelligence...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Productivity Intelligence</h2>
      
      {/* Top Stats */}
      <div className="flex gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-md flex-1 text-center">
          <p className="text-sm text-blue-600 font-medium">Productivity Score</p>
          <p className="text-3xl font-bold text-blue-800">{data.stats.productivityScore}%</p>
        </div>
        <div className="bg-green-50 p-4 rounded-md flex-1 text-center">
          <p className="text-sm text-green-600 font-medium">Completed</p>
          <p className="text-3xl font-bold text-green-800">{data.stats.completedTasks}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {data.chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* AI Insight Card */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-indigo-100 p-4 rounded-md">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-indigo-600 font-semibold">✨ AI Insight</span>
        </div>
        <p className="text-gray-700 text-sm leading-relaxed">
          {data.insight}
        </p>
      </div>
    </div>
  );
};

export default AnalyticsChart;
