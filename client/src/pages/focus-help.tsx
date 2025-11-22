import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Brain, Timer, BookMarked } from "lucide-react";

export default function FocusHelp() {
  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Focus Help</h1>
        <p className="text-muted-foreground">
          Tips and strategies to improve your study focus and productivity
        </p>
      </div>

      {/* Focus Tips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Create a Distraction-Free Environment</CardTitle>
              <CardDescription>Set yourself up for success</CardDescription>
            </div>
            <Brain className="w-5 h-5 text-primary flex-shrink-0" />
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <ul className="space-y-2">
              <li>• Find a quiet, well-lit space</li>
              <li>• Silence notifications on all devices</li>
              <li>• Keep your phone away from reach</li>
              <li>• Let others know you need focus time</li>
              <li>• Use headphones with instrumental music if needed</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Use the Pomodoro Technique</CardTitle>
              <CardDescription>Work in focused intervals</CardDescription>
            </div>
            <Timer className="w-5 h-5 text-primary flex-shrink-0" />
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <ul className="space-y-2">
              <li>• Study for 25 minutes (one pomodoro)</li>
              <li>• Take a 5-minute break</li>
              <li>• After 4 sessions, take a 15-30 min break</li>
              <li>• Use breaks to stretch or hydrate</li>
              <li>• Track your sessions to build momentum</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Set Clear Goals</CardTitle>
              <CardDescription>Know what you want to achieve</CardDescription>
            </div>
            <Lightbulb className="w-5 h-5 text-primary flex-shrink-0" />
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <ul className="space-y-2">
              <li>• Define specific goals before studying</li>
              <li>• Break large topics into smaller chunks</li>
              <li>• Focus on one topic at a time</li>
              <li>• Use our AI tools to understand concepts</li>
              <li>• Test yourself regularly with quizzes</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Optimize Your Study Habits</CardTitle>
              <CardDescription>Build effective routines</CardDescription>
            </div>
            <BookMarked className="w-5 h-5 text-primary flex-shrink-0" />
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <ul className="space-y-2">
              <li>• Study at the same time each day</li>
              <li>• Organize notes by topics and units</li>
              <li>• Review frequently to reinforce learning</li>
              <li>• Maintain your daily login streak</li>
              <li>• Use active recall instead of passive reading</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Focus Strategies */}
      <Card>
        <CardHeader>
          <CardTitle>Advanced Focus Strategies</CardTitle>
          <CardDescription>Techniques used by top students</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h4 className="font-semibold mb-2">Spaced Repetition</h4>
            <p className="text-sm text-muted-foreground">
              Review material at increasing intervals. Our quiz feature helps you implement spaced repetition by letting you retake quizzes to reinforce knowledge over time.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Interleaving</h4>
            <p className="text-sm text-muted-foreground">
              Mix different topics or question types during study sessions instead of mastering one topic completely before moving to the next. This improves retention and transfer of knowledge.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Use AI Tools Strategically</h4>
            <p className="text-sm text-muted-foreground">
              Use the Explain tool to deepen understanding, the Summarize tool to review key points, and the Quiz tool to test yourself. The Tutor mode helps you think critically about concepts.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-2">Active Learning</h4>
            <p className="text-sm text-muted-foreground">
              Don't just read your notes. Generate quizzes, explain concepts in your own words, and teach others. Active engagement significantly improves learning outcomes.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tips for Maintaining Focus */}
      <Card>
        <CardHeader>
          <CardTitle>When You're Losing Focus</CardTitle>
          <CardDescription>Quick solutions to regain concentration</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3">
              <span className="text-primary font-semibold">→</span>
              <span><strong>Feeling restless?</strong> Stand up, stretch, or take a short walk. Physical movement helps reset your focus.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary font-semibold">→</span>
              <span><strong>Struggling with a topic?</strong> Use the AI Explain tool to get a fresh perspective, or try the Tutor mode for guided questions.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary font-semibold">→</span>
              <span><strong>Lacking motivation?</strong> Check your login streak and progress stats to see how far you've come. Consider retaking a quiz you struggled with to see improvement.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary font-semibold">→</span>
              <span><strong>Mind wandering?</strong> Refocus on your specific goal for this study session. Write down your goal at the top of your notes.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary font-semibold">→</span>
              <span><strong>Too many distractions?</strong> Use website blockers, put your phone in another room, or study in a library where others are focused.</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
