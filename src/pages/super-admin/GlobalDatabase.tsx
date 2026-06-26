import { useState, useEffect } from "react";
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
import { Upload, Edit, Eye, Search, User, Briefcase, FileText, Loader2, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { superAdminApi } from "@/api/superAdmin";
import { ConfirmModal } from "@/components/ui/confirm-modal";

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
  resumeFile?: File;
}

export default function GlobalDatabase() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCandidates = async () => {
      setIsLoading(true);
      try {
        const data = await superAdminApi.getCandidates(page, pageSize, searchQuery);
        const mappedCandidates: Candidate[] = (data.items || []).map((item: any) => ({
          id: item.id?.toString(),
          name: item.name,
          email: item.email,
          phone: item.phone_number,
          currentCompany: item.current_company,
          skills: item.skills,
          currentCTC: item.current_ctc,
          expectedCTC: item.expected_ctc,
          location: item.location,
          noticePeriod: item.notice_period,
          resumeUrl: item.resume_file_path,
          resumeName: item.resume_file_path ? item.resume_file_path.split('/').pop() : undefined,
        }));
        setCandidates(mappedCandidates);
        setTotal(data.total || 0);
      } catch (error: any) {
        toast.error(error.message || "Failed to load candidates");
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchCandidates();
    }, 500);

    return () => clearTimeout(timer);
  }, [page, pageSize, searchQuery]);

  
  // Modal states
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  
  // Selected candidate state for view/edit
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // New candidate upload state
  const [newCandidate, setNewCandidate] = useState<Partial<Candidate>>({});

  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloadingResume, setIsDownloadingResume] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  // Handle fake file upload for adding candidate
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsParsing(true);
      toast.info("Extracting details from resume...");
      
      try {
        const response = await superAdminApi.parseCV(file);
        const data = response.data || {};
        
        const cleanVal = (val: any) => {
          if (!val) return "";
          if (typeof val === "string" && val.toLowerCase() === "not stated") return "";
          return val;
        };
        
        setNewCandidate(prev => ({
          ...prev,
          name: cleanVal(data.name),
          email: cleanVal(data.email),
          phone: cleanVal(data.phone_number),
          currentCompany: cleanVal(data.current_company),
          skills: cleanVal(data.skills),
          currentCTC: cleanVal(data.current_ctc),
          expectedCTC: cleanVal(data.expected_ctc),
          location: cleanVal(data.location),
          noticePeriod: cleanVal(data.notice_period),
          resumeName: file.name,
          resumeFile: file
        }));
        toast.success("Details extracted successfully!");
      } catch (error: any) {
        let errorMsg = error.message || "Failed to parse CV";
        if (errorMsg.includes("503") || errorMsg.includes("UNAVAILABLE") || errorMsg.includes("high demand")) {
          errorMsg = "Parse fails, please retry.";
        }
        toast.error(errorMsg);
        setNewCandidate(prev => ({
          ...prev,
          resumeName: file.name,
          resumeFile: file
        }));
      } finally {
        setIsParsing(false);
      }
    }
  };

  // Handle file re-upload
  const handleReupload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedCandidate) {
      setSelectedCandidate({
        ...selectedCandidate,
        resumeName: file.name,
        resumeFile: file
      });
      toast.success("Resume updated successfully!");
    }
  };

  const handleSaveNewCandidate = async () => {
    if (!newCandidate.name || !newCandidate.email || !newCandidate.phone || !newCandidate.currentCompany || !newCandidate.skills) {
      toast.error("Please fill all mandatory fields.");
      return;
    }

    const noticeNum = parseInt(newCandidate.noticePeriod || "0", 10);
    if (!isNaN(noticeNum) && noticeNum > 90) {
      toast.error("Notice Period cannot be more than 90 days.");
      return;
    }

    let currentCtc = newCandidate.currentCTC || "";
    if (currentCtc && !currentCtc.toUpperCase().includes("LPA")) {
      currentCtc += " LPA";
    }

    let expectedCtc = newCandidate.expectedCTC || "";
    if (expectedCtc && !expectedCtc.toUpperCase().includes("LPA")) {
      expectedCtc += " LPA";
    }
    
    setIsSaving(true);
    try {
      const payload = {
        skills: newCandidate.skills,
        notice_period: newCandidate.noticePeriod || "",
        expected_ctc: expectedCtc,
        name: newCandidate.name,
        current_ctc: currentCtc,
        location: newCandidate.location || "",
        current_company: newCandidate.currentCompany,
        phone_number: newCandidate.phone,
        email: newCandidate.email
      };

      const response = await superAdminApi.saveCandidate(newCandidate.resumeFile, payload);
      
      const candidate: Candidate = {
        id: response.id?.toString() || Math.random().toString(36).substr(2, 9),
        name: response.name,
        email: response.email,
        phone: response.phone_number,
        currentCompany: response.current_company,
        skills: response.skills,
        currentCTC: response.current_ctc,
        expectedCTC: response.expected_ctc,
        location: response.location,
        noticePeriod: response.notice_period,
        resumeUrl: response.resume_file_path,
        resumeName: newCandidate.resumeName,
      };

      setCandidates([candidate, ...candidates]);
      setIsUploadModalOpen(false);
      setNewCandidate({});
      toast.success("Candidate added to Global Database!");
    } catch (error: any) {
      toast.error(error.message || "Failed to save candidate");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateCandidate = async () => {
    if (!selectedCandidate) return;
    
    if (!selectedCandidate.name || !selectedCandidate.email || !selectedCandidate.phone || !selectedCandidate.currentCompany || !selectedCandidate.skills) {
      toast.error("Please fill all mandatory fields.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        skills: selectedCandidate.skills,
        notice_period: selectedCandidate.noticePeriod || "",
        expected_ctc: selectedCandidate.expectedCTC || "",
        name: selectedCandidate.name,
        current_ctc: selectedCandidate.currentCTC || "",
        auto_extract: false,
        location: selectedCandidate.location || "",
        current_company: selectedCandidate.currentCompany,
        phone_number: selectedCandidate.phone,
        email: selectedCandidate.email
      };

      const response = await superAdminApi.updateCandidate(
        selectedCandidate.id, 
        payload, 
        selectedCandidate.resumeFile || null
      );
      
      const updated = {
        ...selectedCandidate,
        resumeUrl: response?.resume_file_path || selectedCandidate.resumeUrl,
        resumeName: response?.resume_file_path 
          ? response.resume_file_path.split('/').pop() 
          : selectedCandidate.resumeName
      };
      
      setCandidates(candidates.map(c => c.id === selectedCandidate.id ? updated : c));
      setIsEditing(false);
      toast.success("Candidate details updated!");
    } catch (error: any) {
      toast.error(error.message || "Failed to update candidate");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCandidate = async () => {
    if (!candidateToDelete) return;
    setIsDeleting(true);
    try {
      await superAdminApi.deleteCandidate(candidateToDelete);
      setCandidates(candidates.filter(c => c.id !== candidateToDelete));
      toast.success("Candidate deleted successfully!");
      setIsDeleteModalOpen(false);
      setCandidateToDelete(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete candidate");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadResume = async () => {
    if (!selectedCandidate?.id) return;
    setIsDownloadingResume(true);
    try {
      const blob = await superAdminApi.downloadCandidateResume(selectedCandidate.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = selectedCandidate.resumeName || "resume.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      toast.error(error.message || "Failed to download resume");
    } finally {
      setIsDownloadingResume(false);
    }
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
            placeholder="Search candidates with name, skills and CTC..."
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
              <TableHead>Current CTC</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">Loading candidates...</p>
                </TableCell>
              </TableRow>
            ) : candidates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No candidates found
                </TableCell>
              </TableRow>
            ) : (
              candidates.map((candidate) => (
                <TableRow key={candidate.id} className="cursor-pointer" onClick={() => {
                  setSelectedCandidate(candidate);
                  setIsDetailsModalOpen(true);
                  setIsEditing(false);
                }}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{candidate.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span>{candidate.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{candidate.email}</TableCell>
                  <TableCell>{candidate.phone}</TableCell>
                  <TableCell>{candidate.currentCompany}</TableCell>
                  <TableCell className="max-w-[200px] truncate" title={candidate.skills}>
                    {candidate.skills}
                  </TableCell>
                  <TableCell>{candidate.currentCTC || "N/A"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" size="icon" onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCandidate(candidate);
                        setIsDetailsModalOpen(true);
                      }}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" disabled={isDeleting && candidateToDelete === candidate.id} onClick={(e) => {
                        e.stopPropagation();
                        setCandidateToDelete(candidate.id);
                        setIsDeleteModalOpen(true);
                      }}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Upload/Add Candidate Modal */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Add New Candidate</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="resume">Upload Resume/CV (Optional)</Label>
              <div className="relative">
                <Input key={fileInputKey} id="resume" type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} disabled={isParsing || isSaving} className="cursor-pointer pr-10" />
                {!isParsing && newCandidate.resumeName && (
                  <button 
                    type="button" 
                    onClick={() => {
                      setNewCandidate(prev => ({...prev, resumeName: undefined, resumeFile: undefined}));
                      setFileInputKey(Date.now());
                    }} 
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground bg-background p-0.5 rounded-full"
                    title="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {isParsing && <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1"><Loader2 className="h-4 w-4 animate-spin"/> Extracting details from resume...</p>}
              {!isParsing && newCandidate.resumeName && (
                <p className="text-sm text-muted-foreground mt-1">Uploaded: {newCandidate.resumeName}</p>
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
                <Label htmlFor="noticePeriod">Notice Period (Days)</Label>
                <Input id="noticePeriod" type="number" value={newCandidate.noticePeriod || ""} onChange={e => {
                  const val = e.target.value;
                  if (val === "") {
                    setNewCandidate({...newCandidate, noticePeriod: val});
                  } else {
                    const num = parseInt(val, 10);
                    if (!isNaN(num) && num > 90) {
                      toast.error("Notice Period cannot be more than 90 days.");
                    } else {
                      setNewCandidate({...newCandidate, noticePeriod: val});
                    }
                  }
                }} />
              </div>
            </div>
            
            <Button className="w-full mt-4 gap-2" onClick={handleSaveNewCandidate} disabled={isParsing || isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSaving ? "Saving..." : "Save Candidate"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Details/Edit Modal */}
      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-[800px]">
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
                      <Button variant="outline" size="sm" className="h-9 px-4 shrink-0" onClick={handleDownloadResume} disabled={isDownloadingResume}>
                        {isDownloadingResume && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Download
                      </Button>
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
                  <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancel</Button>
                  <Button onClick={handleUpdateCandidate} disabled={isSaving}>
                    {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Save Changes
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteCandidate}
        title="Delete Candidate"
        description="Are you sure you want to delete this candidate? This action cannot be undone."
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </div>
  );
}
