import { useProject, usePurchaseProject } from "@/hooks/use-projects";
import { useUser } from "@/hooks/use-auth";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { DollarSign, User, Calendar, CheckCircle, Download, FileText, Loader2 } from "lucide-react";

export default function ProjectDetails() {
  const { id } = useParams();
  const projectId = Number(id);
  const { data: project, isLoading } = useProject(projectId);
  const { data: user } = useUser();
  const { mutate: purchase, isPending: buying } = usePurchaseProject();
  const { toast } = useToast();

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-12 w-3/4" />
        <div className="grid md:grid-cols-3 gap-8">
          <Skeleton className="h-[400px] md:col-span-2" />
          <Skeleton className="h-[300px]" />
        </div>
      </div>
    );
  }

  if (!project) return <div>Project not found</div>;

  // Logic checks
  const isAuthor = user?.id === project.authorId;
  const isBuyer = user?.id === project.buyerId;
  const isSold = project.status === "sold";
  const canBuy = user?.role === "student" && !isAuthor && !isSold;

  const handlePurchase = () => {
    if (!confirm(`Are you sure you want to purchase "${project.title}" for $${project.price}?`)) return;
    
    purchase(projectId, {
      onSuccess: () => {
        toast({
          title: "Purchase Successful!",
          description: "You now have access to the project content.",
        });
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Purchase Failed",
          description: err.message,
        });
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="outline">{project.department}</Badge>
          <Badge className={
            project.status === "approved" ? "bg-green-500" : 
            project.status === "sold" ? "bg-blue-500" : "bg-gray-500"
          }>
            {project.status === "approved" ? "Available" : project.status}
          </Badge>
        </div>
        <h1 className="font-display text-4xl font-bold text-foreground mb-2">{project.title}</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-2">Description</h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{project.description}</p>
              </div>
              
              {project.objectives && (
                <div>
                  <h3 className="text-lg font-bold mb-2">Objectives</h3>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{project.objectives}</p>
                </div>
              )}

              {project.methodology && (
                <div>
                  <h3 className="text-lg font-bold mb-2">Methodology</h3>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{project.methodology}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Secure Content Area (Only if bought or owner) */}
          {(isBuyer || isAuthor) && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-primary text-primary-foreground rounded-lg">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Project Files</h3>
                    <p className="text-sm text-muted-foreground">Access your secure content</p>
                  </div>
                </div>
                <div className="p-4 bg-background rounded border font-mono text-sm break-all">
                  {project.content || "No content uploaded yet."}
                </div>
                {project.licenseKey && (
                  <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded">
                    <p className="text-xs font-bold text-yellow-700 uppercase mb-1">License Key</p>
                    <code className="text-sm font-mono">{project.licenseKey}</code>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          <Card className="glass-card sticky top-24">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Price</span>
                <span className="text-3xl font-bold font-display text-primary">
                  ${Number(project.price).toFixed(2)}
                </span>
              </div>

              {canBuy && (
                <Button className="w-full btn-primary text-lg h-12" onClick={handlePurchase} disabled={buying}>
                  {buying ? <Loader2 className="animate-spin mr-2" /> : "Purchase Now"}
                </Button>
              )}

              {isAuthor && (
                <div className="bg-muted p-3 rounded text-center text-sm">
                  You are the author of this project.
                </div>
              )}

              {isBuyer && (
                <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 p-3 rounded flex items-center justify-center gap-2 font-medium">
                  <CheckCircle className="w-4 h-4" /> You own this project
                </div>
              )}

              {isSold && !isBuyer && !isAuthor && (
                <div className="bg-muted p-3 rounded text-center text-sm font-medium">
                  This project has already been sold.
                </div>
              )}

              <hr />

              <div className="space-y-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <User className="w-4 h-4" />
                  <span>Provider ID: {project.authorId}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4" />
                  <span>Posted: {new Date(project.createdAt!).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4" />
                  <span>Full source code included</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
