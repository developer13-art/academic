import { useUser } from "@/hooks/use-auth";
import { useProjects } from "@/hooks/use-projects";
import { useWallet } from "@/hooks/use-wallet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectCard } from "@/components/project-card";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Search, DollarSign, Clock, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: user } = useUser();
  const { data: myProjects, isLoading: loadingProjects } = useProjects({ mine: true });
  const { data: wallet, isLoading: loadingWallet } = useWallet();

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.name}.</p>
        </div>
        <div className="flex gap-2">
          {user.role === "student" && (
            <Link href="/marketplace">
              <Button className="btn-primary">
                <Search className="mr-2 h-4 w-4" /> Browse Projects
              </Button>
            </Link>
          )}
          {user.role === "provider" && (
            <Link href="/submit">
              <Button className="btn-primary">
                <Plus className="mr-2 h-4 w-4" /> New Project
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Wallet Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display">
              {loadingWallet ? <Skeleton className="h-8 w-24" /> : `$${Number(wallet?.balance || 0).toFixed(2)}`}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Available funds</p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display">
              {loadingProjects ? <Skeleton className="h-8 w-12" /> : myProjects?.filter(p => p.status === 'pending_approval' || p.status === 'approved').length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Currently in progress</p>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display">
              {loadingProjects ? <Skeleton className="h-8 w-12" /> : myProjects?.filter(p => p.status === 'sold').length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Total successful transactions</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects Section */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">My Recent Projects</h2>
        {loadingProjects ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
          </div>
        ) : myProjects?.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <div className="flex flex-col items-center gap-4 text-muted-foreground">
              <div className="p-4 bg-muted rounded-full">
                <Plus className="h-6 w-6" />
              </div>
              <p>No projects yet.</p>
              {user.role === 'provider' && (
                <Link href="/submit"><Button variant="outline">Create your first project</Button></Link>
              )}
            </div>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myProjects?.slice(0, 3).map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
