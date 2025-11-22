import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, BookOpen, Brain, Zap, TrendingUp, Sparkles, Target, Clock, Award, AlertCircle, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { formatDistanceToNow, format, differenceInDays, parse } from "date-fns";
import type { UserProfile, Subject, QuizAttempt } from "@shared/schema";

interface HomeDashboardProps {
  userProfile: UserProfile | null;
  userId: string;
}

interface Deadline {
  id: string;
  date: string;
  title: string;
}

export function HomeDashboard({ userProfile, userId }: HomeDashboardProps) {
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalQuizzes: 0,
    totalNotes: 0,
    totalQuizAttempts: 0,
    averageQuizScore: 0,
    studyTime: 0,
  });
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState<Deadline[]>([]);
  const [deadlinesWithinFiveDays, setDeadlinesWithinFiveDays] = useState<(Deadline & { daysLeft: number })[]>([]);
  const [topSubject, setTopSubject] = useState<string>("");

  useEffect(() => {
    // Load deadlines from localStorage
    const saved = localStorage.getItem("deadlines");
    const deadlines: Deadline[] = saved ? JSON.parse(saved) : [];
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter deadlines within 5 days
    const upcoming = deadlines
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .filter((deadline) => {
        const deadlineDate = parse(deadline.date, "yyyy-MM-dd", new Date());
        const daysUntil = differenceInDays(deadlineDate, today);
        return daysUntil >= 0 && daysUntil <= 5;
      })
      .map((deadline) => {
        const deadlineDate = parse(deadline.date, "yyyy-MM-dd", new Date());
        return {
          ...deadline,
          daysLeft: differenceInDays(deadlineDate, today),
        };
      });

    setUpcomingDeadlines(deadlines);
    setDeadlinesWithinFiveDays(upcoming);
  }, []);

  useEffect(() => {
    const loadStats = async () => {
      if (!userId) return;

      try {
        // Get all subjects
        const subjectsSnapshot = await getDocs(
          collection(db, "users", userId, "subjects")
        );
        const totalSubjects = subjectsSnapshot.size;

        const subjectsData: Subject[] = [];
        let totalQuizzes = 0;
        let totalNotes = 0;
        let totalQuizAttempts = 0;
        let totalScore = 0;
        const subjectNoteCount: { [key: string]: number } = {};

        // For each subject, count quizzes, notes, and attempts
        for (const subjectDoc of subjectsSnapshot.docs) {
          subjectsData.push({ id: subjectDoc.id, ...subjectDoc.data() } as Subject);
          const subjectId = subjectDoc.id;

          // Count notes
          const notesSnapshot = await getDocs(
            collection(db, "users", userId, "subjects", subjectId, "notes")
          );
          const notesCount = notesSnapshot.size;
          totalNotes += notesCount;
          subjectNoteCount[subjectId] = notesCount;

          // Count quizzes
          const quizzesSnapshot = await getDocs(
            collection(db, "users", userId, "subjects", subjectId, "quizzes")
          );
          totalQuizzes += quizzesSnapshot.size;

          // Count quiz attempts and calculate average score
          const attemptsSnapshot = await getDocs(
            collection(db, "users", userId, "subjects", subjectId, "quizAttempts")
          );
          totalQuizAttempts += attemptsSnapshot.size;
          attemptsSnapshot.docs.forEach((doc) => {
            const attempt = doc.data() as QuizAttempt;
            totalScore += attempt.score;
          });
        }

        // Sort by last edited (most recent first)
        subjectsData.sort((a, b) => b.lastEdited - a.lastEdited);

        // Find most studied subject (by note count)
        const mostStudied = Object.entries(subjectNoteCount).sort(
          ([, a], [, b]) => b - a
        )[0]?.[0] || "";

        const averageScore = totalQuizAttempts > 0 ? totalScore / totalQuizAttempts : 0;
        const studyTime = subjectsData.length > 0 
          ? Math.round((Date.now() - Math.min(...subjectsData.map(s => s.createdAt))) / (1000 * 60 * 60))
          : 0;

        setStats({
          totalSubjects,
          totalQuizzes,
          totalNotes,
          totalQuizAttempts,
          averageQuizScore: Math.round(averageScore * 10) / 10,
          studyTime,
        });
        setSubjects(subjectsData);
        setTopSubject(mostStudied);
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

      {/* Deadline Alerts */}
      {deadlinesWithinFiveDays.length > 0 && (
        <Card className="border-red-500/50 bg-red-50/5 dark:bg-red-950/10">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-500" />
              <div>
                <CardTitle className="text-xl">Upcoming Deadlines</CardTitle>
                <CardDescription>
                  {deadlinesWithinFiveDays.length === 1
                    ? "1 project due within 5 days"
                    : `${deadlinesWithinFiveDays.length} projects due within 5 days`}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {deadlinesWithinFiveDays.map((deadline) => (
                <div
                  key={deadline.id}
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  data-testid={`deadline-alert-${deadline.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-red-500" />
                    <div>
                      <p className="font-semibold">{deadline.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(parse(deadline.date, "yyyy-MM-dd", new Date()), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-500" data-testid={`countdown-${deadline.id}`}>
                      {deadline.daysLeft}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {deadline.daysLeft === 0
                        ? "Due today!"
                        : deadline.daysLeft === 1
                        ? "Due tomorrow"
                        : `days left`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/deadline-calendar">
              <Button variant="outline" className="w-full mt-3" data-testid="button-view-calendar">
                View Calendar
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Subjects</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSubjects}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalSubjects === 1 ? "subject" : "subjects"}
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
              {stats.totalNotes === 1 ? "note" : "notes"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Quizzes</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalQuizzes}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalQuizzes === 1 ? "quiz" : "quizzes"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Attempts</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalQuizAttempts}</div>
            <p className="text-xs text-muted-foreground">
              {stats.totalQuizAttempts === 1 ? "attempt" : "attempts"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Avg Score</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averageQuizScore.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              out of 10
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-1">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.studyTime}h</div>
            <p className="text-xs text-muted-foreground">
              total hours
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions - Recent Subjects */}
      {subjects.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Quick Access</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subject) => (
              <Link key={subject.id} href={`/subject/${subject.id}`}>
                <Card className="hover-elevate cursor-pointer h-full" data-testid={`card-subject-quick-${subject.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-primary-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate">{subject.name}</CardTitle>
                        <CardDescription className="text-xs">
                          {formatDistanceToNow(subject.lastEdited, { addSuffix: true })}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button variant="secondary" className="w-full" size="sm" data-testid={`button-open-subject-quick-${subject.id}`}>
                      <Sparkles className="w-3 h-3" />
                      Open
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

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
