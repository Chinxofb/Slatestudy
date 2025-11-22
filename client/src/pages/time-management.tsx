import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function TimeManagement() {
  const [activeTab, setActiveTab] = useState<"clock">("clock");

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
            <CardContent>
              {/* Content will be added here */}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
