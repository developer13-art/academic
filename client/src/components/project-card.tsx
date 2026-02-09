import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, DollarSign, Clock, CheckCircle } from "lucide-react";
import type { ProjectResponse } from "@shared/schema";
import { Link } from "wouter";

interface ProjectCardProps {
  project: ProjectResponse;
  showActions?: boolean;
}

export function ProjectCard({ project, showActions = true }: ProjectCardProps) {
  const statusColors = {
    draft: "bg-slate-500",
    pending_approval: "bg-yellow-500",
    approved: "bg-green-500",
    rejected: "bg-red-500",
    sold: "bg-blue-500",
  };

  const statusLabels = {
    draft: "Draft",
    pending_approval: "Pending Approval",
    approved: "Available",
    rejected: "Rejected",
    sold: "Sold",
  };

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300 border-border/50">
      <CardHeader className="p-5 pb-2">
        <div className="flex justify-between items-start gap-4">
          <Badge className={`${statusColors[project.status]} text-white hover:opacity-90`}>
            {statusLabels[project.status]}
          </Badge>
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="w-3 h-3 mr-1" />
            {new Date(project.createdAt!).toLocaleDateString()}
          </div>
        </div>
        <h3 className="font-display font-bold text-xl mt-3 line-clamp-2 leading-tight">
          {project.title}
        </h3>
        <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider text-primary">
          {project.department}
        </p>
      </CardHeader>
      <CardContent className="p-5 pt-2 flex-grow">
        <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
          {project.description}
        </p>
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <DollarSign className="w-4 h-4 text-green-600" />
          <span>{Number(project.price).toFixed(2)}</span>
        </div>
      </CardContent>
      {showActions && (
        <CardFooter className="p-5 pt-0 mt-auto">
          <Link href={`/projects/${project.id}`} className="w-full">
            <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80">
              View Details
            </Button>
          </Link>
        </CardFooter>
      )}
    </Card>
  );
}
