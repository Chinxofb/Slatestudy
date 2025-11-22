import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, getDocs } from "firebase/firestore";
import type { Subject } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, BookOpen, Clock, FileText, Trash2, Sparkles, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { HomeDashboard } from "@/components/home-dashboard";

export default function Dashboard() {
  const { user, userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<"home" | "subjects">("home");

  return (
    <div className="h-full flex flex-col">
      {/* Tab Navigation */}
      <div className="border-b flex gap-0">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "home"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          data-testid="tab-home"
        >
          Home
        </button>
        <button
          onClick={() => setActiveTab("subjects")}
          className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "subjects"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          data-testid="tab-subjects"
        >
          Manage Subjects
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === "home" && user && userProfile && (
          <HomeDashboard userProfile={userProfile} userId={user.uid} />
        )}
        {activeTab === "subjects" && <SubjectsTab />}
      </div>
    </div>
  );
}

function SubjectsTab() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subjects, setSubjects] = useState<(Subject & { actualNoteCount: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: "", description: "" });

  // Subscribe to subjects collection
  useEffect(() => {
    if (!user) return;

    const loadingTimeout = setTimeout(() => {
      setLoading(false);
    }, 2000);

    const q = query(collection(db, "users", user.uid, "subjects"));
    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        const subjectsData: (Subject & { actualNoteCount: number })[] = [];
        
        // For each subject, get the actual note count from the notes subcollection
        for (const doc of snapshot.docs) {
          const subject = { id: doc.id, ...doc.data() } as Subject;
          
          // Count actual notes
          const notesSnapshot = await getDocs(
            collection(db, "users", user.uid, "subjects", subject.id, "notes")
          );
          const actualNoteCount = notesSnapshot.size;
          
          subjectsData.push({ ...subject, actualNoteCount });
        }

        subjectsData.sort((a, b) => b.lastEdited - a.lastEdited);
        setSubjects(subjectsData);
        setLoading(false);
        clearTimeout(loadingTimeout);
      },
      (error) => {
        console.error("Error loading subjects:", error);
        setLoading(false);
        clearTimeout(loadingTimeout);
      }
    );

    return () => {
      unsubscribe();
      clearTimeout(loadingTimeout);
    };
  }, [user]);

  const handleCreateSubject = async () => {
    if (!user || !newSubject.name.trim()) return;

    setCreating(true);
    try {
      const subjectData: any = {
        userId: user.uid,
        name: newSubject.name.trim(),
        createdAt: Date.now(),
        lastEdited: Date.now(),
        noteCount: 0,
      };

      if (newSubject.description.trim()) {
        subjectData.description = newSubject.description.trim();
      }

      await addDoc(collection(db, "users", user.uid, "subjects"), subjectData);

      toast({
        title: "Subject created!",
        description: `${newSubject.name} has been added to your subjects.`,
      });

      setShowCreateDialog(false);
      setNewSubject({ name: "", description: "" });
    } catch (error: any) {
      toast({
        title: "Failed to create subject",
        description: error.message || "An unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteSubject = async (subjectId: string, subjectName: string) => {
    if (!user) return;
    if (!confirm(`Are you sure you want to delete "${subjectName}"? This will also delete all notes.`)) return;

    try {
      await deleteDoc(doc(db, "users", user.uid, "subjects", subjectId));
      toast({
        title: "Subject deleted",
        description: `${subjectName} has been removed.`,
      });
    } catch (error: any) {
      toast({
        title: "Failed to delete subject",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">My Subjects</h1>
          <p className="text-muted-foreground">
            Organize your study materials and harness AI-powered learning
          </p>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          size="default"
          data-testid="button-create-subject"
        >
          <Plus className="w-4 h-4" />
          New Subject
        </Button>
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No subjects yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Create your first subject to start organizing your notes and using AI-powered study tools
            </p>
            <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-first-subject">
              <Plus className="w-4 h-4" />
              Create Your First Subject
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <Card key={subject.id} className="hover-elevate group" data-testid={`card-subject-${subject.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{subject.name}</CardTitle>
                      <CardDescription className="text-xs flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(subject.lastEdited, { addSuffix: true })}
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {subject.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {subject.description}
                  </p>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="w-4 h-4" />
                  <span>{subject.actualNoteCount} {subject.actualNoteCount === 1 ? "note" : "notes"}</span>
                </div>
              </CardContent>

              <CardFooter className="flex gap-2 pt-4 border-t">
                <Link href={`/subject/${subject.id}`} className="flex-1">
                  <Button variant="default" className="w-full" data-testid={`button-open-subject-${subject.id}`}>
                    <Sparkles className="w-4 h-4" />
                    Open
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteSubject(subject.id, subject.name)}
                  data-testid={`button-delete-subject-${subject.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Create Subject Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Subject</DialogTitle>
            <DialogDescription>
              Add a new subject to organize your study materials
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="subject-name">Subject Name *</Label>
              <Input
                id="subject-name"
                placeholder="e.g., Biology, Mathematics, History"
                value={newSubject.name}
                onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                data-testid="input-subject-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject-description">Description (optional)</Label>
              <Textarea
                id="subject-description"
                placeholder="Brief description of what you'll study..."
                value={newSubject.description}
                onChange={(e) => setNewSubject({ ...newSubject, description: e.target.value })}
                rows={3}
                data-testid="input-subject-description"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setShowCreateDialog(false)}
              disabled={creating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateSubject}
              disabled={creating || !newSubject.name.trim()}
              data-testid="button-confirm-create-subject"
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Subject"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
