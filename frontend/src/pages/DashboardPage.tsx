import { Link } from "react-router-dom";
import {
  Package,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  BarChart3,
} from "lucide-react";
import {
  Layout,
  PageHeader,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  StatusBadge,
  PriorityBadge,
} from "@/components";
import { useMaterialRequests, useProjects } from "@/hooks";
import { format } from "date-fns";
import type { MaterialPriority, MaterialStatus } from "@/types";

export function DashboardPage() {
  const { data: requests = [], isLoading: requestsLoading } =
    useMaterialRequests({});
  const { data: projects = [], isLoading: projectsLoading } = useProjects();

  const isLoading = requestsLoading || projectsLoading;

  // Calculate stats
  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    urgent: requests.filter((r) => r.priority === "urgent").length,
    fulfilled: requests.filter((r) => r.status === "fulfilled").length,
  };

  // Get recent requests
  const recentRequests = requests.slice(0, 5);

  // Get urgent/high priority requests
  const urgentRequests = requests
    .filter(
      (r) =>
        (r.priority === "urgent" || r.priority === "high") &&
        r.status === "pending"
    )
    .slice(0, 3);

  return (
    <Layout>
      <PageHeader
        title="Dashboard"
        description="Overview of your material request activity"
      >
        <Link to="/material-requests">
          <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700">
            View All Requests
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </PageHeader>

      {/* Stats Grid */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Requests"
          value={stats.total}
          icon={Package}
          color="blue"
          isLoading={isLoading}
        />
        <StatsCard
          title="Pending Approval"
          value={stats.pending}
          icon={Clock}
          color="amber"
          isLoading={isLoading}
        />
        <StatsCard
          title="Approved"
          value={stats.approved}
          icon={CheckCircle2}
          color="emerald"
          isLoading={isLoading}
        />
        <StatsCard
          title="Urgent Priority"
          value={stats.urgent}
          icon={AlertTriangle}
          color="red"
          isLoading={isLoading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Requests */}
        <Card className="lg:col-span-2 bg-slate-900/50 border-slate-800 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Recent Requests</CardTitle>
              <CardDescription className="text-slate-400">
                Latest material requests in your organization
              </CardDescription>
            </div>
            <Link to="/material-requests">
              <Button
                variant="ghost"
                size="sm"
                className="text-slate-400 hover:text-white"
              >
                View all
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-lg bg-slate-800" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32 bg-slate-800" />
                      <Skeleton className="h-3 w-24 bg-slate-800" />
                    </div>
                    <Skeleton className="h-6 w-20 rounded-full bg-slate-800" />
                  </div>
                ))}
              </div>
            ) : recentRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Package className="h-12 w-12 text-slate-600" />
                <p className="mt-4 text-slate-400">No requests yet</p>
                <Link to="/material-requests" className="mt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-slate-700 text-slate-300"
                  >
                    Create your first request
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentRequests.map((request) => (
                  <div
                    key={request.id}
                    className="flex items-center gap-4 rounded-lg border border-slate-800 bg-slate-800/30 p-3 transition-colors hover:bg-slate-800/50"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                      <Package className="h-5 w-5 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">
                        {request.material_name}
                      </p>
                      <p className="text-sm text-slate-400">
                        {request.quantity} {request.unit} •{" "}
                        {format(new Date(request.requested_at), "MMM d")}
                      </p>
                    </div>
                    <StatusBadge status={request.status as MaterialStatus} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Urgent Items */}
          <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/5 border-red-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <AlertTriangle className="h-5 w-5 text-red-400" />
                Needs Attention
              </CardTitle>
              <CardDescription className="text-slate-400">
                High priority pending requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton
                      key={i}
                      className="h-12 w-full rounded-lg bg-slate-800"
                    />
                  ))}
                </div>
              ) : urgentRequests.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">
                  No urgent items! 🎉
                </p>
              ) : (
                <div className="space-y-3">
                  {urgentRequests.map((request) => (
                    <div
                      key={request.id}
                      className="rounded-lg border border-slate-700 bg-slate-800/50 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-white text-sm truncate">
                          {request.material_name}
                        </p>
                        <PriorityBadge
                          priority={request.priority as MaterialPriority}
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {request.quantity} {request.unit}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <BarChart3 className="h-5 w-5 text-blue-400" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Active Projects</span>
                <span className="font-mono text-white">{projects.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Fulfilled Requests</span>
                <span className="font-mono text-white">{stats.fulfilled}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Approval Rate</span>
                <span className="font-mono text-emerald-400">
                  {stats.total > 0
                    ? Math.round(
                        ((stats.approved + stats.fulfilled) / stats.total) * 100
                      )
                    : 0}
                  %
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

// Stats card component
function StatsCard({
  title,
  value,
  icon: Icon,
  color,
  isLoading,
}: {
  title: string;
  value: number;
  icon: typeof Package;
  color: "blue" | "amber" | "emerald" | "red";
  isLoading: boolean;
}) {
  const colorClasses = {
    blue: {
      bg: "from-blue-500/20 to-cyan-500/10",
      border: "border-blue-500/30",
      icon: "text-blue-400",
      value: "text-blue-400",
    },
    amber: {
      bg: "from-amber-500/20 to-orange-500/10",
      border: "border-amber-500/30",
      icon: "text-amber-400",
      value: "text-amber-400",
    },
    emerald: {
      bg: "from-emerald-500/20 to-green-500/10",
      border: "border-emerald-500/30",
      icon: "text-emerald-400",
      value: "text-emerald-400",
    },
    red: {
      bg: "from-red-500/20 to-rose-500/10",
      border: "border-red-500/30",
      icon: "text-red-400",
      value: "text-red-400",
    },
  };

  const classes = colorClasses[color];

  return (
    <Card
      className={`bg-gradient-to-br ${classes.bg} ${classes.border} border backdrop-blur-sm`}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">{title}</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-8 w-16 bg-slate-800" />
            ) : (
              <p className={`mt-1 text-3xl font-bold ${classes.value}`}>
                {value}
              </p>
            )}
          </div>
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800/50`}
          >
            <Icon className={`h-6 w-6 ${classes.icon}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
