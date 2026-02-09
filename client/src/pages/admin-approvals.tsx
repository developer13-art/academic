import { usePendingProjects, useUpdateProject } from "@/hooks/use-projects";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Check, X, Eye } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

// Need a specific hook for fetching ONLY pending
function useAdminPending() {
  return useQuery({
    queryKey: [api.admin.pendingProjects.path],
    queryFn: async () => {
      const res = await fetch(api.admin.pendingProjects.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      return api.admin.pendingProjects.responses[200].parse(await res.json());
    }
  });
}

export default function AdminApprovals() {
  const { data: projects, isLoading } = useAdminPending();
  const { mutate: updateProject } = useUpdateProject();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleStatus = (id: number, status: 'approved' | 'rejected') => {
    updateProject({ id, status }, {
      onSuccess: () => {
        toast({ title: `Project ${status}` });
        queryClient.invalidateQueries({ queryKey: [api.admin.pendingProjects.path] });
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Project Approvals</h1>
        <p className="text-muted-foreground">Review and approve pending submissions.</p>
      </div>

      <div className="bg-white dark:bg-card rounded-lg border shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
            ) : projects?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No pending projects.</TableCell></TableRow>
            ) : (
              projects?.map(project => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.title}</TableCell>
                  <TableCell><Badge variant="outline">{project.department}</Badge></TableCell>
                  <TableCell>${Number(project.price).toFixed(2)}</TableCell>
                  <TableCell>{new Date(project.createdAt!).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Link href={`/projects/${project.id}`}>
                      <Button size="sm" variant="ghost"><Eye className="h-4 w-4" /></Button>
                    </Link>
                    <Button size="sm" onClick={() => handleStatus(project.id, 'approved')} className="bg-green-600 hover:bg-green-700">
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleStatus(project.id, 'rejected')}>
                      <X className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
