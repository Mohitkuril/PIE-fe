import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Upload, Edit, Eye, Search, User, Briefcase, FileText } from "lucide-react";
import { toast } from "sonner";

// Mock Data Type
interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  currentCompany: string;
  skills: string;
  currentCTC?: string;
  expectedCTC?: string;
  location?: string;
  noticePeriod?: string;
  resumeUrl?: string;
  resumeName?: string;
}

const mockCandidates: Candidate[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+1 234 567 890",
    currentCompany: "Tech Corp",
    skills: "React, Node.js, TypeScript",
    currentCTC: "$120k",
    expectedCTC: "$150k",
    location: "New York",
    noticePeriod: "30 Days",
    resumeName: "john_doe_resume.pdf"
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane.smith@example.com",
    phone: "+44 987 654 321",
    currentCompany: "Innovate Ltd",
    skills: "Python, Django, AWS",
    currentCTC: "£80k",
    expectedCTC: "£95k",
    location: "London",
    noticePeriod: "60 Days",
    resumeName: "jane_smith_cv.pdf"
  }
];

export default function GlobalDatabase() {
  const [candidates, setCandidates] = useState<Candidate[]>(mockCandidates);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal states
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  // Selected candidate state for view/edit
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // New candidate upload state
  const [newCandidate, setNewCandidate] = useState<Partial<Candidate>>({});

  // Handle fake file upload for adding candidate
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.success("Resume uploaded. Extracting details...");
      
      // Simulate auto-fill
      setTimeout(() => {
        setNewCandidate(prev => ({
          ...prev,
          name: "Extracted Name",
          email: "extracted@example.com",
          phone: "+1 000 000 0000",
          currentCompany: "Extracted Corp",
          skills: "JavaScript, React",
          resumeName: file.name
        }));
        toast.success("Details extracted successfully!");
      }, 1000);
    }
  };

  // Handle file re-upload
  const handleReupload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedCandidate) {
      setSelectedCandidate({
        ...selectedCandidate,
        resumeName: file.name
      });
      toast.success("Resume updated successfully!");
    }
  };

  const handleSaveNewCandidate = () => {
    if (!newCandidate.name || !newCandidate.email || !newCandidate.phone || !newCandidate.currentCompany || !newCandidate.skills || !newCandidate.resumeName) {
      toast.error("Please fill all mandatory fields and upload a resume.");
      return;
    }
    
    const candidate: Candidate = {
      id: Math.random().toString(36).substr(2, 9),
      name: newCandidate.name,
      email: newCandidate.email,
      phone: newCandidate.phone,
      currentCompany: newCandidate.currentCompany,
      skills: newCandidate.skills,
      currentCTC: newCandidate.currentCTC,
      expectedCTC: newCandidate.expectedCTC,
      location: newCandidate.location,
      noticePeriod: newCandidate.noticePeriod,
      resumeName: newCandidate.resumeName,
    };

    setCandidates([candidate, ...candidates]);
    setIsUploadModalOpen(false);
    setNewCandidate({});
    toast.success("Candidate added to Global Database!");
  };

  const handleUpdateCandidate = () => {
    if (!selectedCandidate) return;
    
    if (!selectedCandidate.name || !selectedCandidate.email || !selectedCandidate.phone || !selectedCandidate.currentCompany || !selectedCandidate.skills || !selectedCandidate.resumeName) {
      toast.error("Please fill all mandatory fields.");
      return;
    }

    setCandidates(candidates.map(c => c.id === selectedCandidate.id ? selectedCandidate : c));
    setIsEditing(false);
    toast.success("Candidate details updated!");
  };

  const filteredCandidates = candidates.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.skills.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Global Database</h1>
          <p className="text-muted-foreground mt-1">Manage and view all candidates across the platform.</p>
        </div>
        <Button onClick={() => { setIsUploadModalOpen(true); setNewCandidate({}); }}>
          <Upload className="mr-2 h-4 w-4" />
          Add Resume / CV
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search candidates..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone No</TableHead>
              <TableHead>Current Company</TableHead>
              <TableHead>Skills</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCandidates.length > 0 ? (
              filteredCandidates.map((candidate) => (
                <TableRow key={candidate.id} className="cursor-pointer" onClick={() => {
                  setSelectedCandidate(candidate);
                  setIsDetailsModalOpen(true);
                  setIsEditing(false);
                }}>
                  <TableCell className="font-medium">{candidate.name}</TableCell>
                  <TableCell>{candidate.email}</TableCell>
                  <TableCell>{candidate.phone}</TableCell>
                  <TableCell>{candidate.currentCompany}</TableCell>
                  <TableCell className="max-w-[200px] truncate" title={candidate.skills}>{candidate.skills}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCandidate(candidate);
                      setIsDetailsModalOpen(true);
                      setIsEditing(false);
                    }}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No candidates found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Upload/Add Candidate Modal */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Add New Candidate</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="resume">Upload Resume/CV (Mandatory)</Label>
              <Input id="resume" type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} />
              {newCandidate.resumeName && (
                <p className="text-sm text-muted-foreground">Uploaded: {newCandidate.resumeName}</p>
              )}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" value={newCandidate.name || ""} onChange={e => setNewCandidate({...newCandidate, name: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email *</Label>
                <Input id="email" type="email" value={newCandidate.email || ""} onChange={e => setNewCandidate({...newCandidate, email: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone No *</Label>
                <Input id="phone" value={newCandidate.phone || ""} onChange={e => setNewCandidate({...newCandidate, phone: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="company">Current Company *</Label>
                <Input id="company" value={newCandidate.currentCompany || ""} onChange={e => setNewCandidate({...newCandidate, currentCompany: e.target.value})} />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="skills">Skills *</Label>
              <Input id="skills" value={newCandidate.skills || ""} onChange={e => setNewCandidate({...newCandidate, skills: e.target.value})} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="currentCTC">Current CTC</Label>
                <Input id="currentCTC" value={newCandidate.currentCTC || ""} onChange={e => setNewCandidate({...newCandidate, currentCTC: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="expectedCTC">Expected CTC</Label>
                <Input id="expectedCTC" value={newCandidate.expectedCTC || ""} onChange={e => setNewCandidate({...newCandidate, expectedCTC: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={newCandidate.location || ""} onChange={e => setNewCandidate({...newCandidate, location: e.target.value})} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="noticePeriod">Notice Period</Label>
                <Input id="noticePeriod" value={newCandidate.noticePeriod || ""} onChange={e => setNewCandidate({...newCandidate, noticePeriod: e.target.value})} />
              </div>
            </div>
            
            <Button className="w-full mt-4" onClick={handleSaveNewCandidate}>
              Save Candidate
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Details/Edit Modal */}
      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader className="flex flex-row items-center justify-between pb-2">
            <DialogTitle>{isEditing ? "Edit Candidate Details" : "Candidate Details"}</DialogTitle>
            {!isEditing && (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogHeader>
          
          {selectedCandidate && (
            <div className="flex flex-col gap-5 py-2">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14 border shadow-sm">
                  <AvatarFallback className="text-xl bg-primary/10 text-primary font-medium">{selectedCandidate.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold leading-none mb-1.5">{selectedCandidate.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedCandidate.email}</p>
                </div>
              </div>
              
              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <User className="h-4 w-4" /> Personal Information
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Name {isEditing && "*"}</Label>
                    <Input 
                      value={selectedCandidate.name} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, name: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Email {isEditing && "*"}</Label>
                    <Input 
                      value={selectedCandidate.email} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, email: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Phone No {isEditing && "*"}</Label>
                    <Input 
                      value={selectedCandidate.phone} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, phone: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Location</Label>
                    <Input 
                      value={selectedCandidate.location || ""} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, location: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Briefcase className="h-4 w-4" /> Professional Details
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Current Company {isEditing && "*"}</Label>
                    <Input 
                      value={selectedCandidate.currentCompany} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, currentCompany: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Notice Period</Label>
                    <Input 
                      value={selectedCandidate.noticePeriod || ""} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, noticePeriod: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Current CTC</Label>
                    <Input 
                      value={selectedCandidate.currentCTC || ""} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, currentCTC: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">Expected CTC</Label>
                    <Input 
                      value={selectedCandidate.expectedCTC || ""} 
                      onChange={e => setSelectedCandidate({...selectedCandidate, expectedCTC: e.target.value})} 
                      readOnly={!isEditing} 
                      className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                    />
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">Skills {isEditing && "*"}</Label>
                  <Input 
                    value={selectedCandidate.skills} 
                    onChange={e => setSelectedCandidate({...selectedCandidate, skills: e.target.value})} 
                    readOnly={!isEditing} 
                    className={`h-9 ${!isEditing ? "bg-muted/40 cursor-default focus-visible:ring-0" : ""}`} 
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <FileText className="h-4 w-4" /> Documents
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">Resume Document</Label>
                  <div className="flex items-center gap-3">
                    <Input 
                      value={selectedCandidate.resumeName || "No resume uploaded"} 
                      readOnly 
                      className="h-9 bg-muted/40 cursor-default focus-visible:ring-0 text-muted-foreground" 
                    />
                    {!isEditing && selectedCandidate.resumeName && (
                      <Button variant="outline" size="sm" className="h-9 px-4 shrink-0">Download</Button>
                    )}
                    {isEditing && (
                      <div className="relative shrink-0">
                        <Input id="reupload" type="file" accept=".pdf,.doc,.docx" onChange={handleReupload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" title="Re-upload Resume/CV" />
                        <Button variant="outline" size="sm" className="h-9 px-4 flex items-center gap-2 pointer-events-none">
                          <Upload className="h-4 w-4" /> Upload New
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-2 justify-end mt-2">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                  <Button onClick={handleUpdateCandidate}>Save Changes</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
