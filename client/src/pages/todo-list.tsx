import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Plus } from "lucide-react";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");

  const addTodo = () => {
    if (!input.trim()) return;
    const newTodo: Todo = {
      id: Date.now().toString(),
      text: input,
      completed: false,
    };
    setTodos([...todos, newTodo]);
    setInput("");
  };

  const toggleTodo = (id: string) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addTodo();
    }
  };

  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Todo List</h1>
        <p className="text-muted-foreground">
          Keep track of your study tasks and goals
        </p>
      </div>

      {/* Stats */}
      {todos.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <Card className="p-4">
            <div className="text-2xl font-bold">{todos.length}</div>
            <p className="text-sm text-muted-foreground">Total tasks</p>
          </Card>
          <Card className="p-4">
            <div className="text-2xl font-bold">{completedCount}</div>
            <p className="text-sm text-muted-foreground">Completed</p>
          </Card>
        </div>
      )}

      {/* Input */}
      <Card className="p-4">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Add a new task..."
            data-testid="input-todo"
            className="flex-1"
          />
          <Button onClick={addTodo} data-testid="button-add-todo">
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>
      </Card>

      {/* Todo Items */}
      {todos.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">No tasks yet. Add one to get started!</p>
        </Card>
      ) : (
        <Card>
          <div className="divide-y">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
                data-testid={`todo-item-${todo.id}`}
              >
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={() => toggleTodo(todo.id)}
                  data-testid={`checkbox-todo-${todo.id}`}
                />
                <span
                  className={`flex-1 ${
                    todo.completed
                      ? "line-through text-muted-foreground"
                      : "text-foreground"
                  }`}
                >
                  {todo.text}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteTodo(todo.id)}
                  data-testid={`button-delete-todo-${todo.id}`}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
