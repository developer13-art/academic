import { useWallet, useFundWallet } from "@/hooks/use-wallet";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { Loader2, Plus, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function WalletPage() {
  const { data: wallet, isLoading } = useWallet();
  const { mutateAsync: fund, isPending } = useFundWallet();
  const [amount, setAmount] = useState("100");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleFund = async () => {
    try {
      await fund(Number(amount));
      setOpen(false);
      toast({ title: "Wallet funded successfully!" });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-48" /><Skeleton className="h-96" /></div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Wallet</h1>
        <p className="text-muted-foreground">Manage your funds and view transaction history.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="bg-primary text-primary-foreground border-none shadow-xl">
          <CardHeader>
            <CardTitle className="opacity-90">Current Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold font-display tracking-tight mb-6">
              ${Number(wallet?.balance).toFixed(2)}
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary" className="w-full sm:w-auto">
                  <Plus className="mr-2 h-4 w-4" /> Add Funds
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Fund Wallet</DialogTitle>
                  <DialogDescription>Add funds to your account for testing purposes.</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <label className="text-sm font-medium mb-2 block">Amount ($)</label>
                  <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
                </div>
                <DialogFooter>
                  <Button onClick={handleFund} disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirm
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>Recent activity on your account</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wallet?.transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No transactions yet.
                  </TableCell>
                </TableRow>
              ) : (
                wallet?.transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="capitalize flex items-center gap-2">
                      {tx.type === 'deposit' || tx.type === 'payment' ? (
                        <ArrowDownLeft className="h-4 w-4 text-green-500" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-red-500" />
                      )}
                      {tx.type.replace('_', ' ')}
                    </TableCell>
                    <TableCell className="max-w-xs truncate" title={tx.description || ''}>
                      {tx.description || '-'}
                    </TableCell>
                    <TableCell>{new Date(tx.createdAt!).toLocaleDateString()}</TableCell>
                    <TableCell className={`text-right font-mono font-medium ${
                      tx.type === 'deposit' || tx.type === 'payment' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {tx.type === 'deposit' || tx.type === 'payment' ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
