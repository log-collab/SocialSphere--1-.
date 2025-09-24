import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AnalyticsData {
  followerGrowth: { date: string; count: number }[];
  postEngagement: { total_likes: number; total_comments: number; total_views: number };
  audienceDemographics: { gender: { [key: string]: number }; age_groups: { [key: string]: number }; locations: { [key: string]: number } };
}

export default function AnalyticsDashboard() {
  const { user } = useAuth();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user) return;

      try {
        const [followerResponse, engagementResponse, demographicsResponse] = await Promise.all([
          fetch(`/api/users/${user.id}/analytics/follower-growth`),
          fetch(`/api/users/${user.id}/analytics/post-engagement`),
          fetch(`/api/users/${user.id}/analytics/audience-demographics`),
        ]);

        if (!followerResponse.ok || !engagementResponse.ok || !demographicsResponse.ok) {
          setError("Failed to fetch analytics data.");
          return;
        }

        const followerData = await followerResponse.json();
        const engagementData = await engagementResponse.json();
        const demographicsData = await demographicsResponse.json();

        setAnalyticsData({
          followerGrowth: followerData,
          postEngagement: engagementData,
          audienceDemographics: demographicsData,
        });
      } catch (err) {
        console.error("Error fetching analytics:", err);
        setError("An unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 animate-pulse">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Loading Analytics...</h1>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-700">{error}</p>
        </div>
      </div>
    );
  }

  if (!analyticsData) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">No Analytics Data</h1>
          <p className="text-gray-700">Start engaging with your audience to see analytics here!</p>
        </div>
      </div>
    );
  }

  const pieColors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#d0ed57', '#a4de6c', '#8dd1e1', '#83a6ed', '#83a6ed'];

  const renderCustomizedLabel = ({ cx, cy, midAngle, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const x = cx + outerRadius * Math.cos(-midAngle * RADIAN) * 1.07;
    const y = cy + outerRadius * Math.sin(-midAngle * RADIAN) * 1.07;
    return (
      <text x={x} y={y} fill="black" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Analytics Dashboard</h1>

      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Follower Growth</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analyticsData.followerGrowth}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#8884d8" activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Post Engagement</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-4xl font-bold text-purple-600">{analyticsData.postEngagement.total_likes}</p>
            <p className="text-gray-600">Likes</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-blue-600">{analyticsData.postEngagement.total_comments}</p>
            <p className="text-gray-600">Comments</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-green-600">{analyticsData.postEngagement.total_views}</p>
            <p className="text-gray-600">Views</p>
          </div>
        </div>
      </div>

      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Audience Demographics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Gender</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={Object.entries(analyticsData.audienceDemographics.gender).map(([name, value]) => ({ name, value }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                >
                  {Object.entries(analyticsData.audienceDemographics.gender).map((_, index) => (
                    <Cell key={`cell-gender-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
              {Object.entries(analyticsData.audienceDemographics.gender).map(([name, value], index) => (
                <span key={name} className="flex items-center">
                  <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: pieColors[index % pieColors.length] }}></span>
                  {name} ({ (value * 100).toFixed(1) }%)
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Age Groups</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={Object.entries(analyticsData.audienceDemographics.age_groups).map(([name, value]) => ({ name, value }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                >
                  {Object.entries(analyticsData.audienceDemographics.age_groups).map((_, index) => (
                    <Cell key={`cell-age-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
              {Object.entries(analyticsData.audienceDemographics.age_groups).map(([name, value], index) => (
                <span key={name} className="flex items-center">
                  <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: pieColors[index % pieColors.length] }}></span>
                  {name} ({ (value * 100).toFixed(1) } %)
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Locations</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={Object.entries(analyticsData.audienceDemographics.locations).map(([name, value]) => ({ name, value }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  labelLine={false}
                  label={renderCustomizedLabel}
                >
                  {Object.entries(analyticsData.audienceDemographics.locations).map((_, index) => (
                    <Cell key={`cell-location-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
              {Object.entries(analyticsData.audienceDemographics.locations).map(([name, value], index) => (
                <span key={name} className="flex items-center">
                  <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: pieColors[index % pieColors.length] }}></span>
                  {name} ({ (value * 100).toFixed(1) } %)
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
