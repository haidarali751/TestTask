import { FolderOpen, Package, Plus } from "lucide-react";
import {
  Layout,
  PageHeader,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Badge,
  Skeleton,
} from "@/components";
import { useProjects, useMaterialRequests } from "@/hooks";

export function ProjectsPage() {
  const { data: projects = [], isLoading: projectsLoading } = useProjects();
  const { data: requests = [], isLoading: requestsLoading } =
    useMaterialRequests({});

  const isLoading = projectsLoading || requestsLoading;

  // Group requests by project
  const requestsByProject = requests.reduce(
    (acc, request) => {
      const projectId = request.project_id || "unassigned";
      if (!acc[projectId]) {
        acc[projectId] = [];
      }
      acc[projectId].push(request);
      return acc;
    },
    {} as Record<string, typeof requests>
  );

  const statusColors: Record<string, string> = {
    active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    completed: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    on_hold: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  };

  return (
    <Layout>
      <PageHeader
        title="Projects"
        description="Manage your construction projects"
      >
        <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700">
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </PageHeader>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <Skeleton className="h-6 w-32 bg-slate-800" />
                <Skeleton className="h-4 w-48 bg-slate-800" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-24 bg-slate-800" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/30 py-16">
          <FolderOpen className="h-12 w-12 text-slate-600" />
          <h3 className="mt-4 text-lg font-medium text-white">
            No projects yet
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Create your first project to organize material requests.
          </p>
          <Button className="mt-4 bg-gradient-to-r from-blue-600 to-cyan-600">
            <Plus className="mr-2 h-4 w-4" />
            Create Project
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const projectRequests = requestsByProject[project.id] || [];
            const pendingCount = projectRequests.filter(
              (r) => r.status === "pending"
            ).length;

            return (
              <Card
                key={project.id}
                className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-colors cursor-pointer group"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 group-hover:from-blue-500/30 group-hover:to-cyan-500/30 transition-colors">
                        <FolderOpen className="h-5 w-5 text-blue-400" />
                      </div>
                      <div>
                        <CardTitle className="text-white group-hover:text-blue-400 transition-colors">
                          {project.name}
                        </CardTitle>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        statusColors[project.status] || statusColors.active
                      }
                    >
                      {project.status.replace("_", " ")}
                    </Badge>
                  </div>
                  {project.description && (
                    <CardDescription className="text-slate-400 line-clamp-2">
                      {project.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Package className="h-4 w-4" />
                      <span>{projectRequests.length} requests</span>
                    </div>
                    {pendingCount > 0 && (
                      <Badge
                        variant="secondary"
                        className="bg-amber-500/15 text-amber-400 text-xs"
                      >
                        {pendingCount} pending
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Unassigned requests card */}
          {requestsByProject["unassigned"]?.length > 0 && (
            <Card className="bg-slate-900/50 border-slate-800 border-dashed">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800">
                    <Package className="h-5 w-5 text-slate-500" />
                  </div>
                  <div>
                    <CardTitle className="text-slate-400">Unassigned</CardTitle>
                    <CardDescription className="text-slate-500">
                      Requests without a project
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Package className="h-4 w-4" />
                  <span>{requestsByProject["unassigned"].length} requests</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </Layout>
  );
}
