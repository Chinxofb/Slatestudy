import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, query, onSnapshot } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Loader2, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Quiz } from "@shared/schema";
import { QuizViewer } from "./quiz-viewer";

interface QuizzesTabProps {
  subjectId: string;
  userId: string;
}

export function QuizzesTab({ subjectId, userId }: QuizzesTabProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  // Load saved quizzes
  useEffect(() => {
    if (!userId || !subjectId) return;

    const q = query(collection(db, "users", userId, "subjects", subjectId, "quizzes"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const quizzesData: Quiz[] = [];
        snapshot.forEach((doc) => {
          quizzesData.push({ id: doc.id, ...doc.data() } as Quiz);
        });

        // Sort by creation date (newest first)
        quizzesData.sort((a, b) => b.createdAt - a.createdAt);
        setQuizzes(quizzesData);
        setLoading(false);
      },
      (error) => {
        console.error("Error loading quizzes:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [userId, subjectId]);

  if (selectedQuiz) {
    return (
      <QuizViewer
        quiz={selectedQuiz}
        onBack={() => setSelectedQuiz(null)}
        userId={userId}
        subjectId={subjectId}
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  if (quizzes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <BookOpen className="w-12 h-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No quizzes yet</p>
        <p className="text-sm text-muted-foreground">
          Generate a quiz from your notes using the AI tools to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-semibold">Saved Quizzes</h3>
        <p className="text-sm text-muted-foreground">
          {quizzes.length} quiz{quizzes.length !== 1 ? "zes" : ""} available
        </p>
      </div>

      {quizzes.map((quiz) => (
        <Card
          key={quiz.id}
          className="cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => setSelectedQuiz(quiz)}
          data-testid={`card-quiz-${quiz.id}`}
        >
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="text-lg">{quiz.topic}</CardTitle>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" />
                  {formatDistanceToNow(new Date(quiz.createdAt), { addSuffix: true })}
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-primary">
                  {quiz.questions.length} questions
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedQuiz(quiz);
              }}
              className="w-full"
              data-testid={`button-take-quiz-${quiz.id}`}
            >
              Take Quiz
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
