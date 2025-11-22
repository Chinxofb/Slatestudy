import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { db, storage as firebaseStorage } from "@/lib/firebase";
import { collection, query, onSnapshot, addDoc, updateDoc, doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import type { Subject, Note } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Lightbulb, FileText, HelpCircle, MessageSquare, Upload, Loader2, Sparkles, Check, Wand2 } from "lucide-react";
import { Link } from "wouter";
import { AIResultsPanel } from "@/components/ai-results-panel";
import { ImageUploader } from "@/components/image-uploader";
import { QuizzesTab } from "@/components/quizzes-tab";
import { NotesTopicSelector } from "@/components/notes-topic-selector";
import { apiRequest } from "@/lib/queryClient";

export default function SubjectWorkspace() {
  const params = useParams();
  const subjectId = params.id;
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const [subject, setSubject] = useState<Subject | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [noteContent, setNoteContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<number | null>(null);

  const [topics, setTopics] = useState<{ id: string; name: string }[]>([]);
  const [activeTopicId, setActiveTopicId] = useState<string>("main");

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResults, setAiResults] = useState<any>(null);
  const [activeAITool, setActiveAITool] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"notes" | "quizzes">("notes");
  const [customRequest, setCustomRequest] = useState("");

  // Load subject data
  useEffect(() => {
    if (!user || !subjectId) return;

    const loadSubject = async () => {
      const subjectDoc = await getDoc(doc(db, "users", user.uid, "subjects", subjectId));
      if (subjectDoc.exists()) {
        setSubject({ id: subjectDoc.id, ...subjectDoc.data() } as Subject);
      } else {
        toast({
          title: "Subject not found",
          variant: "destructive",
        });
        setLocation("/dashboard");
      }
    };

    loadSubject();
  }, [user, subjectId, setLocation, toast]);

  // Load topics
  useEffect(() => {
    if (!user || !subjectId) return;

    const notesRef = collection(db, "users", user.uid, "subjects", subjectId, "notes");
    const unsubscribe = onSnapshot(notesRef, (snapshot) => {
      const loadedTopics = snapshot.docs
        .map((doc) => ({ id: doc.id, name: doc.data().title || doc.id }))
        .sort((a) => (a.id === "main" ? -1 : 0));
      
      setTopics(loadedTopics);
      if (!loadedTopics.find((t) => t.id === activeTopicId)) {
        setActiveTopicId(loadedTopics[0]?.id || "main");
      }
    });

    return () => unsubscribe();
  }, [user, subjectId]);

  // Load or create note based on active topic
  useEffect(() => {
    if (!user || !subjectId || !activeTopicId) return;

    const noteRef = doc(db, "users", user.uid, "subjects", subjectId, "notes", activeTopicId);
    
    const loadNote = async () => {
      const noteDoc = await getDoc(noteRef);
      if (noteDoc.exists()) {
        const noteData = { id: noteDoc.id, ...noteDoc.data() } as Note;
        setNote(noteData);
        setNoteContent(noteData.content);
      } else {
        // Create initial empty note for this topic
        const newNote: Omit<Note, "id"> = {
          subjectId,
          userId: user.uid,
          content: "",
          title: activeTopicId === "main" ? "Main Notes" : activeTopicId,
          createdAt: Date.now(),
          lastEdited: Date.now(),
        };
        await setDoc(noteRef, newNote);
        setNote({ id: activeTopicId, ...newNote });
        setNoteContent("");
      }
      setLoading(false);
    };

    loadNote();
  }, [user, subjectId, activeTopicId]);

  // Auto-save note
  const saveNote = useCallback(async () => {
    if (!user || !subjectId || !note || !activeTopicId) return;

    setSaving(true);
    try {
      const noteRef = doc(db, "users", user.uid, "subjects", subjectId, "notes", activeTopicId);
      await updateDoc(noteRef, {
        content: noteContent,
        title: activeTopicId === "main" ? "Main Notes" : activeTopicId,
        lastEdited: Date.now(),
      });

      // Update subject's lastEdited
      await updateDoc(doc(db, "users", user.uid, "subjects", subjectId), {
        lastEdited: Date.now(),
      });

      setLastSaved(Date.now());
    } catch (error) {
      console.error("Failed to save note:", error);
    } finally {
      setSaving(false);
    }
  }, [user, subjectId, note, noteContent, activeTopicId]);

  // AI Tool Handlers
  const handleExplainNotes = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "No content to explain",
        description: "Please write some notes first.",
        variant: "destructive",
      });
      return;
    }

    setActiveAITool("explain");
    setAiLoading(true);
    try {
      console.log("📝 Sending notes to AI Explain:", noteContent);
      const response = await apiRequest("POST", "/api/ai/explain", { text: noteContent });
      const result = await response.json();
      console.log("✅ AI Explanation Result:", result);
      setAiResults(result);
    } catch (error: any) {
      toast({
        title: "AI explanation failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSummarizeNotes = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "No content to summarize",
        description: "Please write some notes first.",
        variant: "destructive",
      });
      return;
    }

    setActiveAITool("summarize");
    setAiLoading(true);
    try {
      console.log("📝 Sending notes to AI Summarize:", noteContent);
      const response = await apiRequest("POST", "/api/ai/summarize", { text: noteContent });
      const result = await response.json();
      console.log("✅ AI Summary Result:", result);
      setAiResults(result);
    } catch (error: any) {
      toast({
        title: "AI summary failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "No content for quiz",
        description: "Please write some notes first.",
        variant: "destructive",
      });
      return;
    }

    setActiveAITool("quiz");
    setAiLoading(true);
    try {
      console.log("📝 Sending notes to AI Quiz:", noteContent);
      const response = await apiRequest("POST", "/api/ai/quiz", { text: noteContent });
      const result = await response.json();
      console.log("✅ AI Quiz Result:", result);
      
      // Save quiz to Firestore
      if (user && subjectId && result?.questions) {
        try {
          await addDoc(
            collection(db, "users", user.uid, "subjects", subjectId, "quizzes"),
            {
              topic: result.topic || "Quiz",
              questions: result.questions,
              createdAt: Date.now(),
            }
          );
          
          toast({
            title: "Quiz saved!",
            description: "Your quiz has been saved and you can retake it anytime.",
          });
        } catch (err) {
          console.error("Error saving quiz:", err);
        }
      }
      
      setAiResults(result);
    } catch (error: any) {
      toast({
        title: "Quiz generation failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleTutorMode = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "No content for tutoring",
        description: "Please write some notes first.",
        variant: "destructive",
      });
      return;
    }

    setActiveAITool("tutor");
    setAiLoading(true);
    try {
      const response = await apiRequest("POST", "/api/ai/tutor", { text: noteContent });
      const result = await response.json();
      setAiResults(result);
    } catch (error: any) {
      toast({
        title: "Tutor mode failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!user || !subjectId) return;

    setAiLoading(true);
    setActiveAITool("ocr");
    
    try {
      // Upload to Firebase Storage
      const storageRef = ref(firebaseStorage, `images/${user.uid}/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const imageUrl = await getDownloadURL(storageRef);

      // Send to backend for OCR
      const response = await apiRequest("POST", "/api/ai/ocr", { imageUrl });
      const result = await response.json();
      
      // Append extracted text to notes
      if (result.text) {
        setNoteContent((prev) => prev + "\n\n" + result.text);
        toast({
          title: "Text extracted!",
          description: "The extracted text has been added to your notes.",
        });
      }
      
      setAiResults(result);
    } catch (error: any) {
      toast({
        title: "OCR failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleCustomRequest = async () => {
    if (!noteContent.trim()) {
      toast({
        title: "No content",
        description: "Please write some notes first.",
        variant: "destructive",
      });
      return;
    }

    if (!customRequest.trim()) {
      toast({
        title: "No request",
        description: "Please enter a request for the AI.",
        variant: "destructive",
      });
      return;
    }

    setActiveAITool("custom");
    setAiLoading(true);
    try {
      console.log("📝 Sending custom request:", customRequest);
      const response = await apiRequest("POST", "/api/ai/custom-request", {
        text: noteContent,
        request: customRequest,
      });
      const result = await response.json();
      console.log("✅ Custom request result:", result);
      setAiResults(result);
    } catch (error: any) {
      toast({
        title: "Request failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Topic management handlers
  const handleCreateTopic = async (topicName: string) => {
    if (!user || !subjectId) return;

    try {
      const newTopicId = topicName.toLowerCase().replace(/\s+/g, "-");
      const noteRef = doc(db, "users", user.uid, "subjects", subjectId, "notes", newTopicId);
      
      const newNote: Omit<Note, "id"> = {
        subjectId,
        userId: user.uid,
        content: "",
        title: topicName,
        createdAt: Date.now(),
        lastEdited: Date.now(),
      };
      
      await setDoc(noteRef, newNote);
      setActiveTopicId(newTopicId);
      
      toast({
        title: "Topic created",
        description: `"${topicName}" has been added`,
      });
    } catch (error) {
      toast({
        title: "Error creating topic",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTopic = async (topicId: string) => {
    if (!user || !subjectId) return;

    try {
      await deleteDoc(doc(db, "users", user.uid, "subjects", subjectId, "notes", topicId));
      
      if (activeTopicId === topicId) {
        setActiveTopicId("main");
      }
      
      toast({
        title: "Topic deleted",
      });
    } catch (error) {
      toast({
        title: "Error deleting topic",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex h-full">
        <div className="flex-1 p-6">
          <Skeleton className="h-10 w-64 mb-6" />
          <Skeleton className="h-96 w-full" />
        </div>
        <div className="w-80 p-6 border-l">
          <Skeleton className="h-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left Side - Note Editor or Quizzes */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back-to-dashboard">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold">{subject?.name}</h1>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                {saving ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : lastSaved ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>All changes saved</span>
                  </>
                ) : (
                  <span>Ready</span>
                )}
              </div>
            </div>
          </div>
          <Button onClick={saveNote} disabled={saving} data-testid="button-save-note">
            <Save className="w-4 h-4" />
            Save
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b flex gap-0">
          <button
            onClick={() => setActiveTab("notes")}
            className={`flex-1 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "notes"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-notes"
          >
            Notes
          </button>
          <button
            onClick={() => setActiveTab("quizzes")}
            className={`flex-1 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === "quizzes"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-quizzes"
          >
            Quizzes
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {activeTab === "notes" ? (
            <div className="h-full p-6">
              <Textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                onBlur={saveNote}
                placeholder="Start taking notes... Your work will be auto-saved."
                className="min-h-full resize-none border-0 focus-visible:ring-0 text-base leading-relaxed"
                data-testid="textarea-note-content"
              />
            </div>
          ) : (
            <div className="h-full p-6">
              {user && subjectId && <QuizzesTab userId={user.uid} subjectId={subjectId} />}
            </div>
          )}
        </div>
      </div>

      {/* Right Side - AI Tools & Topics */}
      <div className="w-96 border-l bg-card/30 flex flex-col overflow-hidden">
        {/* Topics Section */}
        {activeTab === "notes" && (
          <div className="p-4 border-b">
            <NotesTopicSelector
              topics={topics}
              activeTopicId={activeTopicId}
              onSelectTopic={setActiveTopicId}
              onCreateTopic={handleCreateTopic}
              onDeleteTopic={handleDeleteTopic}
            />
          </div>
        )}

        {/* AI Tools Header */}
        <div className="p-4 border-b">
          <h2 className="font-semibold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Study Tools
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Enhance your learning with AI
          </p>
        </div>

        <div className="flex-1 overflow-auto p-4 space-y-3">
          {/* AI Action Buttons */}
          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleExplainNotes}
              disabled={aiLoading || !noteContent.trim()}
              data-testid="button-explain-notes"
            >
              {aiLoading && activeAITool === "explain" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lightbulb className="w-4 h-4" />
              )}
              Explain My Notes
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleSummarizeNotes}
              disabled={aiLoading || !noteContent.trim()}
              data-testid="button-summarize-notes"
            >
              {aiLoading && activeAITool === "summarize" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              Summarize My Notes
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleGenerateQuiz}
              disabled={aiLoading || !noteContent.trim()}
              data-testid="button-generate-quiz"
            >
              {aiLoading && activeAITool === "quiz" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <HelpCircle className="w-4 h-4" />
              )}
              Generate Quiz
            </Button>

            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleTutorMode}
              disabled={aiLoading || !noteContent.trim()}
              data-testid="button-tutor-mode"
            >
              {aiLoading && activeAITool === "tutor" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MessageSquare className="w-4 h-4" />
              )}
              Ask Me Questions
            </Button>
          </div>

          <Separator />

          {/* Image Upload */}
          <ImageUploader
            onUpload={handleImageUpload}
            loading={aiLoading && activeAITool === "ocr"}
          />

          <Separator />

          {/* Custom Request Input */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Custom AI Request</label>
            <p className="text-xs text-muted-foreground">
              Ask the AI to edit, correct, or improve your notes
            </p>
            <Textarea
              value={customRequest}
              onChange={(e) => setCustomRequest(e.target.value)}
              placeholder="e.g., 'Correct punctuation', 'Fix grammar', 'Add more examples'..."
              className="min-h-[80px] resize-none"
              data-testid="textarea-custom-request"
            />
            <Button
              onClick={handleCustomRequest}
              disabled={aiLoading || !noteContent.trim() || !customRequest.trim()}
              className="w-full"
              data-testid="button-custom-request"
            >
              {aiLoading && activeAITool === "custom" ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Wand2 className="w-4 h-4 mr-2" />
              )}
              Process Request
            </Button>
          </div>

          <Separator />

          {/* AI Results */}
          {aiResults && (
            <AIResultsPanel
              type={activeAITool!}
              data={aiResults}
              onClose={() => {
                setAiResults(null);
                setCustomRequest("");
              }}
              onApplyEdit={(content) => {
                setNoteContent(content);
                toast({
                  title: "Edit applied!",
                  description: "Your notes have been updated.",
                });
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
