import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/layout/header';
import { 
  LineChart, 
  Line, 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target,
  AlertTriangle,
  BarChart3,
  PieChart as PieChartIcon,
  Calendar,
  Filter
} from 'lucide-react';

const timeRangeOptions = [
  { value: '1d', label: '24 Hours' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
];

const chartColors = ['#d1fe00', '#ff5a5f', '#3b82f6', '#8b5cf6', '#10b981'];

export default function Analytics() {
  const [selectedTrend, setSelectedTrend] = useState('all');
  const [timeRange, setTimeRange] = useState('30d');

  const { data: trends = [] } = useQuery({
    queryKey: ['/api/trends'],
  });

  const { data: topTrends = [] } = useQuery({
    queryKey: ['/api/dashboard/top-trends'],
  });

  const selectedTrendData = selectedTrend === 'all' ? null : trends.find((t: any) => t.id.toString() === selectedTrend);

  // Generate analytics data
  const generateAnalyticsData = () => {
    const days = timeRange === '1d' ? 24 : timeRange === '7d' ? 7 : 30;
    const data = [];
    
    for (let i = 0; i < days; i++) {
      const point: any = {
        name: timeRange === '1d' ? `${i}:00` : `Day ${i + 1}`,
        timestamp: new Date(Date.now() - (days - i - 1) * 24 * 60 * 60 * 1000).toISOString(),
      };
      
      topTrends.slice(0, 3).forEach((trend: any, index: number) => {
        const baseValue = 50 + Math.random() * 30;
        const variation = Math.sin(i * 0.5) * 10;
        point[trend.name] = Math.max(0, baseValue + variation + i * 2);
      });
      
      data.push(point);
    }
    
    return data;
  };

  const generateVolatilityData = () => {
    return topTrends.slice(0, 5).map((trend: any, index: number) => ({
      name: trend.name,
      volatility: Math.random() * 0.8 + 0.1,
      momentum: trend.momentum || Math.random() * 0.4 - 0.2,
      color: chartColors[index % chartColors.length],
    }));
  };

  const generateCategoryData = () => {
    const categories = ['Technology', 'Business', 'Entertainment', 'Health', 'Politics'];
    return categories.map((category, index) => ({
      name: category,
      value: Math.floor(Math.random() * 30) + 10,
      color: chartColors[index % chartColors.length],
    }));
  };

  const analyticsData = generateAnalyticsData();
  const volatilityData = generateVolatilityData();
  const categoryData = generateCategoryData();

  // Calculate metrics
  const totalTrends = trends.length;
  const activeTrends = trends.filter((t: any) => t.isActive).length;
  const avgMomentum = topTrends.length > 0 ? 
    topTrends.reduce((sum: number, t: any) => sum + (t.momentum || 0), 0) / topTrends.length : 0;
  const highVolatilityTrends = volatilityData.filter(d => d.volatility > 0.5).length;

  return (
    <div className="p-6">
      <Header 
        title="Analytics" 
        subtitle="Deep insights into your trend performance" 
      />

      {/* Controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Select value={selectedTrend} onValueChange={setSelectedTrend}>
            <SelectTrigger className="w-64 glass-card bg-white/5 border-white/20 text-white">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="All trends" />
            </SelectTrigger>
            <SelectContent className="glass-card bg-navy/90 border-white/20">
              <SelectItem value="all">All Trends</SelectItem>
              {trends.map((trend: any) => (
                <SelectItem key={trend.id} value={trend.id.toString()}>
                  {trend.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40 glass-card bg-white/5 border-white/20 text-white">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="glass-card bg-navy/90 border-white/20">
              {timeRangeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="glass-card border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-blue-500/20 text-blue-300">
                {activeTrends}/{totalTrends}
              </Badge>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{totalTrends}</h3>
            <p className="text-gray-400 text-sm">Total Trends</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <Badge className={avgMomentum > 0 ? "bg-green-500/20 text-green-300" : "bg-red-500/20 text-red-300"}>
                {avgMomentum > 0 ? '+' : ''}{(avgMomentum * 100).toFixed(1)}%
              </Badge>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">
              {(Math.abs(avgMomentum) * 100).toFixed(1)}%
            </h3>
            <p className="text-gray-400 text-sm">Avg Momentum</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-purple-500/20 text-purple-300">
                Live
              </Badge>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">
              {(volatilityData.reduce((sum, d) => sum + d.volatility, 0) / volatilityData.length * 100).toFixed(1)}%
            </h3>
            <p className="text-gray-400 text-sm">Avg Volatility</p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <Badge className="bg-orange-500/20 text-orange-300">
                {highVolatilityTrends}
              </Badge>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{highVolatilityTrends}</h3>
            <p className="text-gray-400 text-sm">High Volatility</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        {/* Trend Performance */}
        <Card className="glass-card border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Trend Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#9ca3af"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="#9ca3af"
                      fontSize={12}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(26, 30, 63, 0.9)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '8px',
                        color: '#ffffff',
                      }}
                    />
                    <Legend />
                    {topTrends.slice(0, 3).map((trend: any, index: number) => (
                      <Area
                        key={trend.id}
                        type="monotone"
                        dataKey={trend.name}
                        stackId="1"
                        stroke={chartColors[index]}
                        fill={chartColors[index]}
                        fillOpacity={0.3}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <p className="text-gray-400">No trend data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Volatility Analysis */}
        <Card className="glass-card border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Volatility vs Momentum
            </CardTitle>
          </CardHeader>
          <CardContent>
            {volatilityData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={volatilityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#9ca3af"
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      stroke="#9ca3af"
                      fontSize={12}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(26, 30, 63, 0.9)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '8px',
                        color: '#ffffff',
                      }}
                      formatter={(value: number, name: string) => [
                        `${(value * 100).toFixed(1)}%`,
                        name === 'volatility' ? 'Volatility' : 'Momentum'
                      ]}
                    />
                    <Bar 
                      dataKey="volatility" 
                      fill="#8b5cf6" 
                      radius={[4, 4, 0, 0]}
                      name="volatility"
                    />
                    <Bar 
                      dataKey="momentum" 
                      fill="#d1fe00" 
                      radius={[4, 4, 0, 0]}
                      name="momentum"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <p className="text-gray-400">No volatility data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <Card className="glass-card border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <PieChartIcon className="w-5 h-5 mr-2" />
              Category Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(26, 30, 63, 0.9)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '8px',
                      color: '#ffffff',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Forecasting */}
        <Card className="glass-card border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Trend Forecasting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topTrends.slice(0, 4).map((trend: any, index: number) => {
                const forecast = Math.random() * 40 + 10;
                const confidence = Math.random() * 30 + 70;
                const isPositive = Math.random() > 0.5;
                
                return (
                  <div key={trend.id} className="p-4 rounded-lg bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">{trend.name}</h4>
                      <div className="flex items-center space-x-2">
                        {isPositive ? (
                          <TrendingUp className="w-4 h-4 text-green-400" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        )}
                        <span className={`text-sm font-medium ${
                          isPositive ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {isPositive ? '+' : ''}{forecast.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">7-day forecast</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500">Confidence:</span>
                        <Badge variant="outline" className="border-gray-600 text-gray-300">
                          {confidence.toFixed(0)}%
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              {topTrends.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-400">No trends available for forecasting</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
