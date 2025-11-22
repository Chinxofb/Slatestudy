import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, BookOpen, GraduationCap, PenTool } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

type HelperMode = "homework" | "tutor" | "essay" | null;

export default function AIHelp() {
  const [mode, setMode] = useState<HelperMode>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getModeLabel = (m: HelperMode) => {
    switch (m) {
      case "homework":
        return "Homework Helper";
      case "tutor":
        return "AI Tutor";
      case "essay":
        return "Essay Helper";
      default:
        return "";
    }
  };

  const getEndpoint = (m: HelperMode) => {
    switch (m) {
      case "homework":
        return "/api/ai/homework-help";
      case "tutor":
        return "/api/ai/tutor-help";
      case "essay":
        return "/api/ai/essay-help";
      default:
        return "";
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !mode) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const endpoint = getEndpoint(mode);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response from AI");
      }

      const data = await response.json();
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: "Failed to get response from AI. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!mode) {
    return (
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">AI Help</h1>
          <p className="text-muted-foreground">
            Choose an AI assistant to help with your studies
          </p>
        </div>

        {/* Helper Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setMode("homework")}
            data-testid="card-homework-helper"
          >
            <CardHeader className="text-center">
              <BookOpen className="w-12 h-12 mx-auto mb-2 text-primary" />
              <CardTitle>Homework Helper</CardTitle>
              <CardDescription>
                Get help with homework assignments and problems
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" data-testid="button-select-homework">
                Open
              </Button>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setMode("tutor")}
            data-testid="card-tutor"
          >
            <CardHeader className="text-center">
              <GraduationCap className="w-12 h-12 mx-auto mb-2 text-primary" />
              <CardTitle>AI Tutor</CardTitle>
              <CardDescription>
                Learn new concepts with personalized tutoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" data-testid="button-select-tutor">
                Open
              </Button>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setMode("essay")}
            data-testid="card-essay-helper"
          >
            <CardHeader className="text-center">
              <PenTool className="w-12 h-12 mx-auto mb-2 text-primary" />
              <CardTitle>Essay Helper</CardTitle>
              <CardDescription>
                Get feedback and improve your essays and writing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full" data-testid="button-select-essay">
                Open
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 h-full flex flex-col">
      {/* Header with Back Button */}
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          onClick={() => {
            setMode(null);
            setMessages([]);
          }}
          data-testid="button-back-to-helpers"
        >
          ← Back
        </Button>
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            {getModeLabel(mode)}
          </h1>
          <p className="text-muted-foreground">
            Ask your question and get personalized help
          </p>
        </div>
      </div>

      {/* Chat Container */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="h-full flex items-center justify-center text-center">
              <div className="space-y-2">
                <p className="text-muted-foreground text-lg font-medium">
                  Start asking questions
                </p>
                <p className="text-muted-foreground text-sm max-w-xs">
                  {mode === "homework" &&
                    "Describe your homework problem and I'll help you solve it"}
                  {mode === "tutor" &&
                    "Ask me to explain concepts or teach you something new"}
                  {mode === "essay" &&
                    "Share your essay or writing for feedback and improvements"}
                </p>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
              data-testid={`message-${message.role}-${message.id}`}
            >
              <div
                className={`max-w-[70%] rounded-lg px-4 py-2 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs mt-1 opacity-70">
                  {message.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted text-muted-foreground rounded-lg px-4 py-2">
                <p className="text-sm">AI is thinking...</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t p-4">
          <form onSubmit={sendMessage} className="flex flex-col gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question here..."
              disabled={isLoading}
              data-testid="input-helper-message"
              className="min-h-[100px] resize-none"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              data-testid="button-send-helper-message"
            >
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
