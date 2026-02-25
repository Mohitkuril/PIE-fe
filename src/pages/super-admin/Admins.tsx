import { Search, Plus, MoreVertical, X, Trash2 } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialAdmins = [
  { id: 1, name: "Rajesh Kumar", email: "rajesh@techcorp.com", company: "TechCorp", plan: "Enterprise", analyses: 245, status: "Active" },
  { id: 2, name: "Sarah Chen", email: "sarah@innovatelab.com", company: "InnovateLab", plan: "Professional", analyses: 128, status: "Active" },
  { id: 3, name: "Mike Johnson", email: "mike@dataflow.io", company: "DataFlow", plan: "Starter", analyses: 34, status: "Trial" },
  { id: 4, name: "Priya Sharma", email: "priya@cloudnine.in", company: "CloudNine", plan: "Professional", analyses: 89, status: "Active" },
  { id: 5, name: "Alex Williams", email: "alex@startuphub.co", company: "StartupHub", plan: "Starter", analyses: 12, status: "Expired" },
  { id: 6, name: "Lisa Wang", email: "lisa@megacorp.com", company: "MegaCorp", plan: "Enterprise", analyses: 512, status: "Active" },
];

export default function AdminsPage() {
  const [admins, setAdmins] = useState(initialAdmins);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", company: "" });

  const filtered = admins.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase()) ||
    a.company.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!newAdmin.name || !newAdmin.email) { toast.error("Fill required fields"); return; }
    setAdmins(prev => [...prev, { id: prev.length + 1, ...newAdmin, plan: "Starter", analyses: 0, status: "Trial" }]);
    setNewAdmin({ name: "", email: "", company: "" });
    setShowAdd(false);
    toast.success(`Admin "${newAdmin.name}" added`);
  };

  const handleDelete = (id: number) => {
    setAdmins(prev => prev.filter(a => a.id !== id));
    toast.success("Admin removed");
  };

  const toggleStatus = (id: number) => {
    setAdmins(prev => prev.map(a => a.id === id ? { ...a, status: a.status === "Active" ? "Expired" : "Active" } : a));
    toast.success("Status updated");
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admins</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage admin accounts</p>
        </div>
        <Button onClick={() => setShowAdd(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" /> Add Admin
        </Button>
      </div>

      <div className="mb-5">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search admins..." className="pl-9" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-3.5 w-3.5 text-muted-foreground" /></button>}
        </div>
      </div>

      <div className="rounded-lg bg-card border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Admin</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Company</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Plan</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Analyses</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Status</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-foreground">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.email}</p>
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{a.company}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground">{a.plan}</td>
                <td className="px-4 py-3 text-sm text-foreground font-medium">{a.analyses}</td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleStatus(a.id)} className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer
                    ${a.status === "Active" ? "bg-success/10 text-success" : a.status === "Trial" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"}`}>
                    {a.status}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-1 rounded hover:bg-secondary transition-colors"><MoreVertical className="h-4 w-4 text-muted-foreground" /></button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => toggleStatus(a.id)} className="text-sm cursor-pointer">Toggle Status</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(a.id)} className="text-sm text-destructive cursor-pointer"><Trash2 className="h-3.5 w-3.5 mr-2" />Remove</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-8 text-sm text-muted-foreground">No admins found</div>}
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Admin</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div><Label className="text-xs mb-1 block">Name *</Label>
            <Input value={newAdmin.name} onChange={e => setNewAdmin(p => ({ ...p, name: e.target.value }))} placeholder="Full name" /></div>
            <div><Label className="text-xs mb-1 block">Email *</Label>
            <Input value={newAdmin.email} onChange={e => setNewAdmin(p => ({ ...p, email: e.target.value }))} placeholder="admin@company.com" /></div>
            <div><Label className="text-xs mb-1 block">Company</Label>
            <Input value={newAdmin.company} onChange={e => setNewAdmin(p => ({ ...p, company: e.target.value }))} placeholder="Company name" /></div>
            <Button onClick={handleAdd} className="w-full">Add Admin</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
