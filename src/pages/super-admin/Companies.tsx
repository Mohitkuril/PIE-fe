import { Building2, Search, Plus, X } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const initialCompanies = [
  { id: 1, name: "TechCorp", admins: 3, plan: "Enterprise", cvAnalyses: 1240, active: true },
  { id: 2, name: "InnovateLab", admins: 2, plan: "Professional", cvAnalyses: 560, active: true },
  { id: 3, name: "DataFlow", admins: 1, plan: "Starter", cvAnalyses: 120, active: true },
  { id: 4, name: "CloudNine", admins: 2, plan: "Professional", cvAnalyses: 890, active: true },
  { id: 5, name: "StartupHub", admins: 1, plan: "Starter", cvAnalyses: 45, active: false },
];

export default function CompaniesPage() {
  const [companies, setCompanies] = useState(initialCompanies);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newCompany, setNewCompany] = useState("");

  const filtered = companies.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  const handleAdd = () => {
    if (!newCompany) { toast.error("Enter company name"); return; }
    setCompanies(prev => [...prev, { id: prev.length + 1, name: newCompany, admins: 0, plan: "Starter", cvAnalyses: 0, active: true }]);
    setNewCompany("");
    setShowAdd(false);
    toast.success(`Company "${newCompany}" added`);
  };

  const toggleActive = (id: number) => {
    setCompanies(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
    toast.success("Status updated");
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Companies</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage registered companies</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all">
          <Plus className="h-4 w-4" /> Add Company
        </button>
      </div>

      <div className="mb-5">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search companies..." className="w-full pl-9 pr-4 py-2 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-3.5 w-3.5 text-muted-foreground" /></button>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((c) => (
          <div key={c.id} className="p-5 rounded-lg bg-card border border-border hover:border-primary/15 transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
                <Building2 className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">{c.name}</h3>
                <button onClick={() => toggleActive(c.id)} className={`text-xs font-medium cursor-pointer ${c.active ? "text-success" : "text-destructive"}`}>
                  {c.active ? "Active" : "Inactive"}
                </button>
              </div>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Plan</span><span className="text-foreground font-medium">{c.plan}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Admins</span><span className="text-foreground">{c.admins}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Analyses</span><span className="text-foreground">{c.cvAnalyses.toLocaleString()}</span></div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="col-span-full text-center py-8 text-sm text-muted-foreground">No companies found</div>}
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle>Add Company</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div><label className="text-xs font-medium text-muted-foreground mb-1 block">Company Name</label>
            <input value={newCompany} onChange={e => setNewCompany(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg bg-secondary border border-border text-foreground text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" placeholder="Company name" /></div>
            <button onClick={handleAdd} className="w-full py-2.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all">Add Company</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
