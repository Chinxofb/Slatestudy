import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Check, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import type { QuizQuestion } from "@shared/schema";

interface QuizViewerProps {
  quiz: {
    id: string;
    topic: string;
    questions: QuizQuestion[];
  };
  onBack: () => void;
  userId?: string;
  subjectId?: string;
}

export function QuizViewer({ quiz, onBack, userId, subjectId }: QuizViewerProps) {
  const { toast } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    new Array(quiz.questions.length).fill(null)
  );
  const [submitted, setSubmitted] = useState(false);
  const [grading, setGrading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  const question = quiz.questions[currentQuestion];
  const selectedAnswer = answers[currentQuestion];

  const handleAnswerSelect = (optionIndex: number) => {
    if (!submitted) {
      const newAnswers = [...answers];
      newAnswers[currentQuestion] = optionIndex;
      setAnswers(newAnswers);
    }
  };

  const handleSubmit = async () => {
    if (answers.some((a) => a === null)) {
      toast({
        title: "Complete all questions",
        description: "Please answer all questions before submitting.",
        variant: "destructive",
      });
      return;
    }

    setGrading(true);
    try {
      const response = await apiRequest("POST", "/api/ai/grade-quiz", {
        questions: quiz.questions,
        answers: answers as number[],
        topic: quiz.topic,
      });
      const result = await response.json();
      setResult(result);
      setSubmitted(true);

      // Save quiz attempt to Firestore
      if (userId && subjectId) {
        try {
          const score = (answers as number[]).filter(
            (answer, idx) => answer === quiz.questions[idx].correctAnswer
          ).length;

          const scoreOutOfTen = Math.round((score / quiz.questions.length) * 10);

          await addDoc(
            collection(db, "users", userId, "subjects", subjectId, "quizAttempts"),
            {
              quizId: quiz.id,
              score: scoreOutOfTen,
              totalQuestions: quiz.questions.length,
              answers: answers as number[],
              completedAt: Date.now(),
            }
          );

          console.log("Quiz attempt saved to Firestore");
        } catch (error) {
          console.warn("Failed to save quiz attempt:", error);
          // Don't show error to user - grading already succeeded
        }
      }
    } catch (error: any) {
      toast({
        title: "Grading failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setGrading(false);
    }
  };

  if (result && submitted) {
    return (
      <div className="space-y-6">
        <div>
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4"
            data-testid="button-back-to-quizzes"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Quizzes
          </Button>
        </div>

        {/* Results Card */}
        <Card className={result.percentage === 100 ? "border-green-500/50" : "border-yellow-500/50"}>
          <CardHeader>
            <CardTitle className="text-center">Quiz Results</CardTitle>
            <CardDescription className="text-center text-lg font-semibold">
              Score: {result.score}/{result.totalQuestions} ({result.percentage}%)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!showAnswers ? (
              <>
                {/* AI Feedback Summary */}
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100 whitespace-pre-wrap">
                    {result.feedback}
                  </p>
                </div>

                <Button
                  variant="outline"
                  onClick={() => setShowAnswers(true)}
                  className="w-full"
                  data-testid="button-show-detailed-review"
                >
                  View Detailed Review
                </Button>
              </>
            ) : (
              <>
                {/* Detailed Review */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Question Review</h3>
                  {quiz.questions.map((q, idx) => {
                    const isCorrect = answers[idx] === q.correctAnswer;
                    return (
                      <div key={idx} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium">{q.question}</p>
                          {isCorrect ? (
                            <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                          ) : (
                            <X className="w-5 h-5 text-red-500 flex-shrink-0" />
                          )}
                        </div>

                        <div className="space-y-2 text-sm">
                          <p>
                            <span className="font-medium">Your answer:</span>{" "}
                            <span
                              className={isCorrect ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}
                            >
                              {q.options[answers[idx]!]}
                            </span>
                          </p>

                          {!isCorrect && (
                            <>
                              <p>
                                <span className="font-medium">Correct answer:</span>{" "}
                                <span className="text-green-600 dark:text-green-400">
                                  {q.options[q.correctAnswer]}
                                </span>
                              </p>
                              {q.explanation && (
                                <p className="text-muted-foreground italic">
                                  <span className="font-medium">Why:</span> {q.explanation}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  onClick={() => setShowAnswers(false)}
                  className="w-full"
                  data-testid="button-back-to-summary"
                >
                  Back to Summary
                </Button>
              </>
            )}

            <Button onClick={onBack} className="w-full" data-testid="button-back-to-quizzes-results">
              Back to Quizzes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-4"
          data-testid="button-back-to-quizzes-taking"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Quizzes
        </Button>
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{quiz.topic} Quiz</CardTitle>
          <CardDescription>
            Question {currentQuestion + 1} of {quiz.questions.length}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-4">{question.question}</h3>

            <RadioGroup value={selectedAnswer?.toString() || ""} onValueChange={(v) => handleAnswerSelect(Number(v))}>
              <div className="space-y-3">
                {question.options.map((option, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <RadioGroupItem
                      value={idx.toString()}
                      id={`option-${idx}`}
                      disabled={submitted}
                      data-testid={`radio-option-${idx}`}
                    />
                    <Label htmlFor={`option-${idx}`} className="cursor-pointer flex-1 font-normal">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Navigation */}
          <div className="flex gap-3 justify-between pt-4">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0 || submitted}
              data-testid="button-prev-question"
            >
              Previous
            </Button>

            {currentQuestion < quiz.questions.length - 1 ? (
              <Button
                onClick={() => setCurrentQuestion(currentQuestion + 1)}
                disabled={selectedAnswer === null || submitted}
                data-testid="button-next-question"
              >
                Next
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={grading || submitted || answers.some((a) => a === null)}
                data-testid="button-submit-quiz"
              >
                {grading && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Quiz
              </Button>
            )}
          </div>

          {/* Progress */}
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
