import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function TimeManagement() {
  const [activeTab, setActiveTab] = useState<"clock" | "timer" | "alarm">("clock");

  const handleOpenClock = () => {
    window.open("/flip-clock", "FlipClock", "width=1000,height=600");
  };

  const handleOpenTimer = () => {
    window.open("/flip-timer", "FlipTimer", "width=1000,height=700");
  };

  const handleOpenAlarm = () => {
    window.open("/flip-alarm", "FlipAlarm", "width=1000,height=700");
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Time Management</h1>
        <p className="text-muted-foreground">
          Tools to help you manage your study time effectively
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b flex gap-0">
        <button
          onClick={() => setActiveTab("clock")}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "clock"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          data-testid="tab-clock"
        >
          Clock
        </button>
        <button
          onClick={() => setActiveTab("timer")}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "timer"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          data-testid="tab-timer"
        >
          Timer
        </button>
        <button
          onClick={() => setActiveTab("alarm")}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "alarm"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
          data-testid="tab-alarm"
        >
          Alarm
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "clock" && (
          <Card>
            <CardHeader>
              <CardTitle>Clock</CardTitle>
              <CardDescription>
                Clock to help manage distractions by checking phone
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Open a full-screen flip clock to help you manage your study time and avoid checking your phone too frequently.
              </p>
              <Button onClick={handleOpenClock} data-testid="button-open-flip-clock">
                Open Flip Clock
              </Button>
            </CardContent>
          </Card>
        )}

        {activeTab === "timer" && (
          <Card>
            <CardHeader>
              <CardTitle>Timer</CardTitle>
              <CardDescription>
                Set a countdown timer for focused study sessions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Open a full-screen timer to help you manage study sessions. Set the time and let it count down with smooth flip animations.
              </p>
              <Button onClick={handleOpenTimer} data-testid="button-open-flip-timer">
                Open Timer
              </Button>
            </CardContent>
          </Card>
        )}

        {activeTab === "alarm" && (
          <Card>
            <CardHeader>
              <CardTitle>Alarm</CardTitle>
              <CardDescription>
                Set an alarm for a specific time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Open a full-screen alarm that shows the current time and lets you set an alarm for any time of day.
              </p>
              <Button onClick={handleOpenAlarm} data-testid="button-open-flip-alarm">
                Open Alarm
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
