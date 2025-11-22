import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay } from "date-fns";

interface Deadline {
  id: string;
  date: string;
  title: string;
}

export default function DeadlineCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [deadlines, setDeadlines] = useState<Deadline[]>(() => {
    const saved = localStorage.getItem("deadlines");
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [newDeadlineTitle, setNewDeadlineTitle] = useState("");

  useEffect(() => {
    localStorage.setItem("deadlines", JSON.stringify(deadlines));
  }, [deadlines]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const addDeadline = () => {
    if (!selectedDate || !newDeadlineTitle.trim()) return;
    const newDeadline: Deadline = {
      id: Date.now().toString(),
      date: format(selectedDate, "yyyy-MM-dd"),
      title: newDeadlineTitle,
    };
    setDeadlines([...deadlines, newDeadline]);
    setNewDeadlineTitle("");
  };

  const deleteDeadline = (id: string) => {
    setDeadlines(deadlines.filter((d) => d.id !== id));
  };

  const getDeadlinesForDate = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return deadlines.filter((d) => d.date === dateStr);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addDeadline();
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Deadline Calendar</h1>
        <p className="text-muted-foreground">
          Track your project deadlines and important dates
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card className="p-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                data-testid="button-prev-month"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-bold">
                {format(currentMonth, "MMMM yyyy")}
              </h2>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                data-testid="button-next-month"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center font-semibold text-sm">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {daysInMonth.map((day) => {
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const dayDeadlines = getDeadlinesForDate(day);

                return (
                  <button
                    key={day.toString()}
                    onClick={() => setSelectedDate(day)}
                    className={`p-3 rounded-lg text-sm h-24 border-2 flex flex-col items-start gap-1 overflow-hidden transition-colors ${
                      !isCurrentMonth
                        ? "bg-muted text-muted-foreground opacity-50"
                        : isSelected
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-muted"
                    }`}
                    data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
                  >
                    <span className="font-bold">{format(day, "d")}</span>
                    <div className="space-y-0.5 w-full">
                      {dayDeadlines.slice(0, 2).map((deadline) => (
                        <div
                          key={deadline.id}
                          className="text-xs bg-primary/20 text-primary px-1 py-0.5 rounded truncate"
                        >
                          {deadline.title}
                        </div>
                      ))}
                      {dayDeadlines.length > 2 && (
                        <div className="text-xs text-muted-foreground">
                          +{dayDeadlines.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Sidebar - Add Deadline */}
        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="font-semibold mb-4">
              {selectedDate ? format(selectedDate, "MMM d, yyyy") : "Select a date"}
            </h3>

            {selectedDate && (
              <>
                <div className="space-y-3 mb-4">
                  <Input
                    value={newDeadlineTitle}
                    onChange={(e) => setNewDeadlineTitle(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Add deadline..."
                    data-testid="input-deadline-title"
                  />
                  <Button
                    onClick={addDeadline}
                    className="w-full"
                    disabled={!newDeadlineTitle.trim()}
                    data-testid="button-add-deadline"
                  >
                    Add Deadline
                  </Button>
                </div>

                {/* Deadlines for Selected Date */}
                {getDeadlinesForDate(selectedDate).length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">Deadlines:</h4>
                    {getDeadlinesForDate(selectedDate).map((deadline) => (
                      <div
                        key={deadline.id}
                        className="flex items-center justify-between bg-muted p-2 rounded"
                        data-testid={`deadline-item-${deadline.id}`}
                      >
                        <span className="text-sm">{deadline.title}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => deleteDeadline(deadline.id)}
                          data-testid={`button-delete-deadline-${deadline.id}`}
                        >
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </Card>

          {/* All Upcoming Deadlines */}
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Upcoming Deadlines</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {deadlines.length === 0 ? (
                <p className="text-sm text-muted-foreground">No deadlines yet</p>
              ) : (
                deadlines
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .map((deadline) => (
                    <div
                      key={deadline.id}
                      className="text-sm p-2 bg-muted rounded"
                      data-testid={`upcoming-deadline-${deadline.id}`}
                    >
                      <div className="font-medium">{deadline.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {format(new Date(deadline.date), "MMM d, yyyy")}
                      </div>
                    </div>
                  ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
