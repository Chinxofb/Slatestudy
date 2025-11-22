import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, BookOpen, Brain, Zap, TrendingUp } from "lucide-react";
import type { UserProfile } from "@shared/schema";

interface HomeDashboardProps {
  userProfile: UserProfile | null;
  userId: string;
}

export function HomeDashboard({ userProfile, userId }: HomeDashboardProps) {
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalQuizzes: 0,
    totalNotes: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      if (!userId) return;

      try {
        // Get all subjects
        const subjectsSnapshot = await getDocs(
          collection(db, "users", userId, "subjects")
        );
        const totalSubjects = subjectsSnapshot.size;

        let totalQuizzes = 0;
        let totalNotes = 0;

        // For each subject, count quizzes and notes
        for (const subjectDoc of subjectsSnapshot.docs) {
          const subjectId = subjectDoc.id;

          // Count notes
          const notesSnapshot = await getDocs(
            collection(db, "users", userId, "subjects", subjectId, "notes")
          );
          totalNotes += notesSnapshot.size;

          // Count quizzes
          const quizzesSnapshot = await getDocs(
            collection(db, "users", userId, "subjects", subjectId, "quizzes")
          );
          totalQuizzes += quizzesSnapshot.size;
        }

        setStats({ totalSubjects, totalQuizzes, totalNotes });
      } catch (error) {
        console.error("Error loading stats:", error);
      }
    };

    loadStats();
  }, [userId]);

  const loginStreak = userProfile?.loginStreak || 0;

  return (
    <div className="p-6 space-y-8">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Welcome back, {userProfile?.displayName}!</h1>
        <p className="text-muted-foreground text-lg">
          Keep up the momentum with your studies
        </p>
      </div>

      {/* Login Streak Card */}
      <Card className={loginStreak > 0 ? "border-orange-500/50 bg-orange-50/5 dark:bg-orange-950/10" : ""}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Flame className={`w-6 h-6 ${loginStreak > 0 ? "text-orange-500" : "text-gray-400"}`} />
              <div>
                <CardTitle className="text-2xl">{loginStreak} Day Streak!</CardTitle>
                <CardDescription>
                  {loginStreak === 0
                    ? "Start your streak by coming back tomorrow"
                    : loginStreak === 1
                    ? "Great start! Keep it going"
                    : `Amazing! You're on fire! Keep studying`}
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Subjects</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSubjects}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalSubjects === 1 ? "subject" : "subjects"} created
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Notes</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalNotes}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalNotes === 1 ? "note" : "notes"} written
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Quizzes</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalQuizzes}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalQuizzes === 1 ? "quiz" : "quizzes"} taken
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Study Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Study Tips
          </CardTitle>
          <CardDescription>Make the most of your learning</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="text-2xl">📚</div>
              <div>
                <p className="font-medium">Use the Explain tool frequently</p>
                <p className="text-sm text-muted-foreground">
                  Get AI-powered explanations to deepen your understanding
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="text-2xl">🎯</div>
              <div>
                <p className="font-medium">Test yourself with quizzes</p>
                <p className="text-sm text-muted-foreground">
                  Generate quizzes from your notes to identify gaps in knowledge
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="text-2xl">🔁</div>
              <div>
                <p className="font-medium">Review regularly</p>
                <p className="text-sm text-muted-foreground">
                  Come back daily to maintain your streak and reinforce learning
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="text-2xl">✨</div>
              <div>
                <p className="font-medium">Organize by topics</p>
                <p className="text-sm text-muted-foreground">
                  Use sub-topics to organize notes by units, concepts, or themes
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
