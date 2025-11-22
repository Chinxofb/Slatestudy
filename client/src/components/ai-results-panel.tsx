import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { X, Check, Circle } from "lucide-react";
import { useState } from "react";

interface AIResultsPanelProps {
  type: string;
  data: any;
  onClose: () => void;
  onApplyEdit?: (content: string) => void;
}

export function AIResultsPanel({ type, data, onClose, onApplyEdit }: AIResultsPanelProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  const renderExplanation = () => (
    <div className="space-y-4">
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <p className="text-sm leading-relaxed">{data.explanation}</p>
      </div>
      {data.keyPoints && data.keyPoints.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <p className="text-sm font-medium">Key Points:</p>
            <ul className="space-y-2">
              {data.keyPoints.map((point: string, idx: number) => (
                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                  <Circle className="w-2 h-2 fill-current mt-1.5 flex-shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );

  const renderSummary = () => (
    <div className="space-y-4">
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <p className="text-sm leading-relaxed font-medium">{data.summary}</p>
      </div>
      {data.mainIdeas && data.mainIdeas.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <p className="text-sm font-medium">Main Ideas:</p>
            <ul className="space-y-2">
              {data.mainIdeas.map((idea: string, idx: number) => (
                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                  <Circle className="w-2 h-2 fill-current mt-1.5 flex-shrink-0" />
                  <span>{idea}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );

  const renderQuiz = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Answer these questions to test your knowledge:</p>
        <Badge variant="secondary">{data.questions?.length || 0} Questions</Badge>
      </div>
      
      <div className="space-y-6">
        {data.questions?.map((q: any, qIdx: number) => (
          <Card key={qIdx} className="border-border/50">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs">Question {qIdx + 1}</CardDescription>
              <CardTitle className="text-sm font-medium leading-relaxed">{q.question}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {q.options?.map((option: string, oIdx: number) => {
                const isSelected = selectedAnswers[qIdx] === oIdx;
                const isCorrect = q.correctAnswer === oIdx;
                const showAnswer = selectedAnswers[qIdx] !== undefined;
                
                return (
                  <button
                    key={oIdx}
                    onClick={() => setSelectedAnswers({ ...selectedAnswers, [qIdx]: oIdx })}
                    disabled={showAnswer}
                    className={`w-full p-3 rounded-md border-2 text-left text-sm transition-all hover-elevate ${
                      showAnswer && isCorrect
                        ? "border-green-500 bg-green-500/10"
                        : showAnswer && isSelected && !isCorrect
                        ? "border-destructive bg-destructive/10"
                        : isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                    data-testid={`quiz-option-${qIdx}-${oIdx}`}
                  >
                    <div className="flex items-center gap-2">
                      {showAnswer && isCorrect && (
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                      )}
                      {showAnswer && isSelected && !isCorrect && (
                        <X className="w-4 h-4 text-destructive flex-shrink-0" />
                      )}
                      <span className="flex-1">{option}</span>
                    </div>
                  </button>
                );
              })}
              
              {selectedAnswers[qIdx] !== undefined && q.explanation && (
                <div className="mt-3 p-3 rounded-md bg-muted/50 text-xs text-muted-foreground">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderTutor = () => (
    <div className="space-y-4">
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <p className="text-sm leading-relaxed">{data.question || data.message}</p>
      </div>
      {data.followUpQuestions && data.followUpQuestions.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <p className="text-sm font-medium">Consider these questions:</p>
            <ul className="space-y-2">
              {data.followUpQuestions.map((question: string, idx: number) => (
                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                  <Circle className="w-2 h-2 fill-current mt-1.5 flex-shrink-0" />
                  <span>{question}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );

  const renderOCR = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Extracted Text:</p>
        <Badge variant="secondary">OCR Complete</Badge>
      </div>
      <div className="p-4 rounded-md bg-muted/50 text-sm leading-relaxed">
        {data.text || "No text found in image"}
      </div>
    </div>
  );

  const renderCustomRequest = () => (
    <div className="space-y-4">
      <div className="space-y-3">
        <div>
          <p className="text-sm font-medium mb-2">AI Response:</p>
          <div className="prose prose-sm dark:prose-invert max-w-none p-3 rounded-md bg-muted/50">
            <p className="text-sm leading-relaxed">{data.message}</p>
          </div>
        </div>
        
        {data.suggestion && (
          <div>
            <p className="text-xs text-muted-foreground mb-1">Note:</p>
            <p className="text-xs text-muted-foreground italic">{data.suggestion}</p>
          </div>
        )}
      </div>

      <Separator />

      <div className="space-y-3">
        <p className="text-sm font-medium">Updated Notes:</p>
        <div className="p-4 rounded-md bg-muted/50 max-h-48 overflow-y-auto">
          <p className="text-sm whitespace-pre-wrap leading-relaxed font-mono text-xs">
            {data.editedContent}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          onClick={() => {
            if (onApplyEdit) {
              onApplyEdit(data.editedContent);
            }
            onClose();
          }}
          className="flex-1"
          data-testid="button-apply-edit"
        >
          <Check className="w-4 h-4 mr-2" />
          Apply Edit
        </Button>
        <Button
          onClick={onClose}
          variant="outline"
          className="flex-1"
          data-testid="button-reject-edit"
        >
          Reject
        </Button>
      </div>
    </div>
  );

  return (
    <Card className="border-primary/20 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <CardTitle className="text-base">
              {type === "explain" && "AI Explanation"}
              {type === "summarize" && "AI Summary"}
              {type === "quiz" && "AI Quiz"}
              {type === "tutor" && "AI Tutor"}
              {type === "ocr" && "Text Recognition"}
              {type === "custom" && "AI Edit Suggestion"}
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              {type === "explain" && "Understanding your notes in depth"}
              {type === "summarize" && "Key takeaways from your notes"}
              {type === "quiz" && "Test your knowledge"}
              {type === "tutor" && "Practice with guided questions"}
              {type === "ocr" && "Text extracted from your image"}
              {type === "custom" && "Review and apply AI-suggested edits"}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
            data-testid="button-close-ai-results"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {type === "explain" && renderExplanation()}
        {type === "summarize" && renderSummary()}
        {type === "quiz" && renderQuiz()}
        {type === "tutor" && renderTutor()}
        {type === "ocr" && renderOCR()}
        {type === "custom" && renderCustomRequest()}
      </CardContent>
    </Card>
  );
}
