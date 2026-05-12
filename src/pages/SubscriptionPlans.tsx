import { Check, Zap, Crown, Building2, Plus, Edit2, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { superAdminApi } from "@/api/superAdmin";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SubscriptionPlans() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "super_admin";

  const [selected, setSelected] = useState<string | null>(null);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    price: 0,
    description: "",
    features: "",
    is_popular: false
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: () => superAdminApi.getSubscriptions(),
  });

  const plans = data?.data?.items || data?.data || data || [];

  const createMutation = useMutation({
    mutationFn: (data: any) => superAdminApi.createSubscription(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast.success("Subscription created successfully");
      setShowModal(false);
    },
    onError: (error: any) => toast.error(error.message || "Failed to create subscription"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: any }) => superAdminApi.updateSubscription(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast.success("Subscription updated successfully");
      setShowModal(false);
    },
    onError: (error: any) => toast.error(error.message || "Failed to update subscription"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => superAdminApi.deleteSubscription(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
      toast.success("Subscription deleted successfully");
    },
    onError: (error: any) => toast.error(error.message || "Failed to delete subscription"),
  });

  const handleSelect = (name: string) => {
    setSelected(name);
    toast.success(`${name} plan selected`);
  };

  const handleOpenModal = (plan?: any) => {
    if (plan) {
      setEditingId(plan.id);
      setFormData({
        name: plan.name || "",
        price: plan.price || 0,
        description: plan.description || "",
        features: Array.isArray(plan.features) ? plan.features.join("\n") : (plan.features || ""),
        is_popular: plan.is_popular || false
      });
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        price: 0,
        description: "",
        features: "",
        is_popular: false
      });
    }
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!formData.name) {
      toast.error("Name is required");
      return;
    }
    const payload = {
      ...formData,
      features: formData.features.split("\n").map(f => f.trim()).filter(Boolean)
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Subscription Plans</h1>
          <p className="text-sm text-muted-foreground mt-1">Choose the right plan for your hiring needs</p>
        </div>
        {isSuperAdmin && (
          <Button onClick={() => handleOpenModal()} className="gap-2">
            <Plus className="h-4 w-4" /> Add Plan
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground mt-4">Loading plans...</p>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-20">
          <p className="text-destructive font-medium">Failed to load subscription plans</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {Array.isArray(plans) && plans.map((plan: any) => (
            <div
              key={plan.id || plan.name}
              className={`relative rounded-xl p-5 border transition-all cursor-pointer flex flex-col
                ${plan.name === selected
                  ? "bg-card border-primary shadow-sm"
                  : "bg-card border-border hover:border-muted-foreground/30"
                }`}
              onClick={() => handleSelect(plan.name)}
            >
              {plan.is_popular && (
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                  Most Popular
                </div>
              )}
              
              {isSuperAdmin && (
                <div className="absolute top-3 right-3 flex gap-1 z-10">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); handleOpenModal(plan); }}>
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={(e) => { e.stopPropagation(); if (confirm("Are you sure?")) deleteMutation.mutate(plan.id); }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}

              <div className="flex items-center gap-2 mb-3 mt-1">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                  plan.name === selected ? "bg-primary" : "bg-secondary"
                }`}>
                  {plan.name?.toLowerCase().includes("pro") ? <Crown className={`h-4 w-4 ${plan.name === selected ? "text-primary-foreground" : "text-foreground"}`} /> : plan.name?.toLowerCase().includes("enter") ? <Building2 className={`h-4 w-4 ${plan.name === selected ? "text-primary-foreground" : "text-foreground"}`} /> : <Zap className={`h-4 w-4 ${plan.name === selected ? "text-primary-foreground" : "text-foreground"}`} />}
                </div>
                <h3 className="text-sm font-bold text-foreground">{plan.name}</h3>
              </div>

              <div className="mb-1.5">
                <span className="text-2xl font-bold text-foreground">${plan.price}</span>
                <span className="text-muted-foreground text-xs">/month</span>
              </div>
              <p className="text-xs text-muted-foreground mb-4 min-h-[32px]">{plan.description}</p>

              <ul className="space-y-2 mb-4 flex-1">
                {Array.isArray(plan.features) && plan.features.map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-xs">
                    <Check className="h-3.5 w-3.5 text-success mt-0.5 shrink-0" />
                    <span className="text-foreground">{f}</span>
                  </li>
                ))}
              </ul>

              <Button
                onClick={(e) => { e.stopPropagation(); handleSelect(plan.name); }}
                variant={plan.name === selected ? "default" : "outline"}
                className="w-full mt-auto"
                size="sm"
              >
                {plan.name === selected ? "Current Plan" : "Choose Plan"}
              </Button>
            </div>
          ))}
          {Array.isArray(plans) && plans.length === 0 && (
            <div className="col-span-1 md:col-span-3 text-center py-12 text-muted-foreground">
              No subscription plans available.
            </div>
          )}
        </div>
      )}

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Plan" : "Add New Plan"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <select
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="" disabled>Select a plan</option>
                <option value="Starter">Starter</option>
                <option value="Professional">Professional</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                placeholder="e.g. 49"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the plan"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="features">Features (One per line)</Label>
              <textarea
                id="features"
                className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={formData.features}
                onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
              />
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <input
                type="checkbox"
                id="is_popular"
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary accent-primary"
                checked={formData.is_popular}
                onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked })}
              />
              <Label htmlFor="is_popular" className="text-sm font-medium leading-none cursor-pointer">
                Mark as Most Popular
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending}>
              {editingId ? "Save Changes" : "Create Plan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
