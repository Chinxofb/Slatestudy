import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, BookOpen, Target, Award, Brain, Zap, Clock, BarChart3 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import type { Subject, QuizAttempt } from "@shared/schema";

export default function Progress() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSubjects: 0,
    totalQuizzes: 0,
    totalNotes: 0,
    totalQuizAttempts: 0,
    averageQuizScore: 0,
    studyTime: 0,
  });
  const [subjectStats, setSubjectStats] = useState<
    Array<{ name: string; notes: number; quizzes: number; attempts: number; avgScore: number }>
  >([]);
  const [scoreDistribution, setScoreDistribution] = useState<
    Array<{ name: string; value: number; color: string }>
  >([]);

  useEffect(() => {
    const loadStats = async () => {
      if (!user?.uid) return;

      try {
        const subjectsSnapshot = await getDocs(
          collection(db, "users", user.uid, "subjects")
        );

        let totalSubjects = 0;
        let totalQuizzes = 0;
        let totalNotes = 0;
        let totalQuizAttempts = 0;
        let totalScore = 0;
        const subjectStatsData: typeof subjectStats = [];
        const scores: number[] = [];

        for (const subjectDoc of subjectsSnapshot.docs) {
          const subject = { id: subjectDoc.id, ...subjectDoc.data() } as Subject;
          totalSubjects++;

          const notesSnapshot = await getDocs(
            collection(db, "users", user.uid, "subjects", subject.id, "notes")
          );
          const notesCount = notesSnapshot.size;
          totalNotes += notesCount;

          const quizzesSnapshot = await getDocs(
            collection(db, "users", user.uid, "subjects", subject.id, "quizzes")
          );
          const quizzesCount = quizzesSnapshot.size;
          totalQuizzes += quizzesCount;

          const attemptsSnapshot = await getDocs(
            collection(db, "users", user.uid, "subjects", subject.id, "quizAttempts")
          );
          const attemptsCount = attemptsSnapshot.size;
          totalQuizAttempts += attemptsCount;

          let subjectTotalScore = 0;
          attemptsSnapshot.docs.forEach((doc) => {
            const attempt = doc.data() as QuizAttempt;
            subjectTotalScore += attempt.score;
            scores.push(attempt.score);
            totalScore += attempt.score;
          });

          const avgScore = attemptsCount > 0 ? subjectTotalScore / attemptsCount : 0;

          subjectStatsData.push({
            name: subject.name,
            notes: notesCount,
            quizzes: quizzesCount,
            attempts: attemptsCount,
            avgScore: Math.round(avgScore * 10) / 10,
          });
        }

        // Calculate score distribution
        const excellentCount = scores.filter((s) => s >= 8).length;
        const goodCount = scores.filter((s) => s >= 6 && s < 8).length;
        const fairCount = scores.filter((s) => s >= 4 && s < 6).length;
        const needsWorkCount = scores.filter((s) => s < 4).length;

        const studyTime = subjectsSnapshot.size > 0
          ? Math.round(
              (Date.now() -
                Math.min(
                  ...subjectsSnapshot.docs.map((doc) =>
                    (doc.data() as Subject).createdAt
                  )
                )) /
                (1000 * 60 * 60)
            )
          : 0;

        const averageScore =
          totalQuizAttempts > 0 ? totalScore / totalQuizAttempts : 0;

        setStats({
          totalSubjects,
          totalQuizzes,
          totalNotes,
          totalQuizAttempts,
          averageQuizScore: Math.round(averageScore * 10) / 10,
          studyTime,
        });
        setSubjectStats(subjectStatsData);
        setScoreDistribution([
          {
            name: "Excellent (8-10)",
            value: excellentCount,
            color: "#10b981",
          },
          { name: "Good (6-8)", value: goodCount, color: "#3b82f6" },
          { name: "Fair (4-6)", value: fairCount, color: "#f59e0b" },
          { name: "Needs Work (0-4)", value: needsWorkCount, color: "#ef4444" },
        ]);
      } catch (error) {
        console.error("Error loading progress stats:", error);
      }
    };

    loadStats();
  }, [user?.uid]);

  const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444"];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Your Progress</h1>
        <p className="text-muted-foreground">
          Track your learning journey and achievements
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Subjects</CardDescription>
            <CardTitle className="text-3xl">{stats.totalSubjects}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BookOpen className="w-4 h-4" />
              <span>{stats.totalSubjects > 0 ? "Subjects created" : "Get started"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Notes Created</CardDescription>
            <CardTitle className="text-3xl">{stats.totalNotes}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Brain className="w-4 h-4" />
              <span>{stats.totalNotes > 0 ? "Notes written" : "Start writing"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Quizzes Taken</CardDescription>
            <CardTitle className="text-3xl">{stats.totalQuizAttempts}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Zap className="w-4 h-4" />
              <span>{stats.totalQuizAttempts > 0 ? "Attempts" : "Test yourself"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Average Score</CardDescription>
            <CardTitle className="text-3xl">
              {stats.averageQuizScore.toFixed(1)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Award className="w-4 h-4" />
              <span>out of 10</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution */}
        {scoreDistribution.filter((s) => s.value > 0).length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Score Distribution
              </CardTitle>
              <CardDescription>Your quiz performance breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={scoreDistribution.filter((s) => s.value > 0)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {scoreDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Score Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-64 text-muted-foreground">
              <p>Take some quizzes to see your score distribution</p>
            </CardContent>
          </Card>
        )}

        {/* Study Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Study Metrics
            </CardTitle>
            <CardDescription>Your learning activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Study Time</span>
                <span className="text-lg font-semibold">{stats.studyTime} hours</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${Math.min((stats.studyTime / 100) * 100, 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Quiz Completion Rate</span>
                <span className="text-lg font-semibold">
                  {stats.totalQuizzes > 0
                    ? Math.round((stats.totalQuizAttempts / stats.totalQuizzes) * 100)
                    : 0}
                  %
                </span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{
                    width: `${
                      stats.totalQuizzes > 0
                        ? (stats.totalQuizAttempts / stats.totalQuizzes) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Avg Notes per Subject</span>
                <span className="text-lg font-semibold">
                  {stats.totalSubjects > 0
                    ? (stats.totalNotes / stats.totalSubjects).toFixed(1)
                    : 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subject Performance */}
      {subjectStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Subject Performance
            </CardTitle>
            <CardDescription>
              Performance metrics across all your subjects
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {subjectStats.map((subject, index) => (
                <div key={index} className="border-b last:border-0 pb-4 last:pb-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{subject.name}</h4>
                    {subject.attempts > 0 && (
                      <span className="text-sm font-semibold text-primary">
                        {subject.avgScore.toFixed(1)}/10
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Notes</p>
                      <p className="text-lg font-semibold">{subject.notes}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Quizzes</p>
                      <p className="text-lg font-semibold">{subject.quizzes}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Attempts</p>
                      <p className="text-lg font-semibold">{subject.attempts}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
