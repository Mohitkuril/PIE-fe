import { Users, Building2, CreditCard, TrendingUp, Shield, FileText, PlusCircle, MinusCircle, MessageSquare, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { superAdminApi } from "@/api/superAdmin";
import { useAuth } from "@/contexts/AuthContext";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, Legend
} from "recharts";

export default function SuperAdminDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({
    queryKey: ["superAdminDashboard"],
    queryFn: superAdminApi.getDashboard,
  });

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 lg:p-8 flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-destructive font-medium">Failed to load dashboard data.</p>
        <p className="text-sm text-muted-foreground mt-2">{(error as Error)?.message}</p>
      </div>
    );
  }

  const apiData = data?.data || {};

  const stats = [
    { title: "Total Admins", value: apiData.total_admins ?? "0", icon: Shield },
    { title: "Total Users", value: apiData.total_users_count ?? "0", icon: Users },
    { title: "CVs Analyzed", value: apiData.total_cv_analyzed ?? "0", icon: FileText },
    { title: "Credits Added", value: apiData.total_credits_added ?? "0", icon: PlusCircle },
    { title: "Credits Used", value: apiData.total_credits_used ?? "0", icon: MinusCircle },
    { title: "Active Support Queries", value: apiData.active_support_queries ?? "0", icon: MessageSquare },
  ];

  const barData = [
    { name: "Admins", value: apiData.total_admins || 0 },
    { name: "Users", value: apiData.total_users_count || 0 },
    { name: "CVs", value: apiData.total_cv_analyzed || 0 },
  ];

  const pieData = [
    { name: "Credits Added", value: apiData.total_credits_added || 0, color: "#10b981" },
    { name: "Credits Used", value: apiData.total_credits_used || 0, color: "#f43f5e" },
  ];

  const hasPieData = (apiData.total_credits_added || 0) > 0 || (apiData.total_credits_used || 0) > 0;

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6 text-center lg:text-left">
        <h1 className="text-2xl font-bold text-foreground">Welcome back, {user?.name || "Super Admin"}! 👋</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Here's an overview of your platform's performance today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.title} className="p-4 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-md transition-all group flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
              <s.icon className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-bold text-foreground truncate">{s.value}</p>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider truncate">{s.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-card border border-border">
          <h3 className="text-sm font-semibold text-foreground mb-6">Growth Comparison</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: "hsl(var(--primary)/0.05)" }}
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px"
                  }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-card border border-border">
          <h3 className="text-sm font-semibold text-foreground mb-6">Credit Utilization</h3>
          <div className="h-64 w-full flex items-center justify-center">
            {hasPieData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))", 
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px"
                    }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <CreditCard className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No credit data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
