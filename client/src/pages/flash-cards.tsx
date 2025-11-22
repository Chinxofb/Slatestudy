import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Trash2, Plus, RotateCcw } from "lucide-react";

interface FlashCard {
  id: string;
  front: string;
  back: string;
}

interface CardSet {
  id: string;
  name: string;
  cards: FlashCard[];
}

export default function FlashCards() {
  const [cardSets, setCardSets] = useState<CardSet[]>(() => {
    const saved = localStorage.getItem("flashcards");
    return saved ? JSON.parse(saved) : [];
  });
  const [activeSetId, setActiveSetId] = useState<string | null>(null);
  const [newSetName, setNewSetName] = useState("");
  const [newCardFront, setNewCardFront] = useState("");
  const [newCardBack, setNewCardBack] = useState("");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    localStorage.setItem("flashcards", JSON.stringify(cardSets));
  }, [cardSets]);

  const activeSet = cardSets.find((set) => set.id === activeSetId);

  const createSet = () => {
    if (!newSetName.trim()) return;
    const newSet: CardSet = {
      id: Date.now().toString(),
      name: newSetName,
      cards: [],
    };
    setCardSets([...cardSets, newSet]);
    setActiveSetId(newSet.id);
    setNewSetName("");
  };

  const deleteSet = (id: string) => {
    setCardSets(cardSets.filter((set) => set.id !== id));
    if (activeSetId === id) {
      setActiveSetId(cardSets[0]?.id || null);
      setCurrentCardIndex(0);
    }
  };

  const addCard = () => {
    if (!activeSet || !newCardFront.trim() || !newCardBack.trim()) return;
    const newCard: FlashCard = {
      id: Date.now().toString(),
      front: newCardFront,
      back: newCardBack,
    };
    const updatedSets = cardSets.map((set) =>
      set.id === activeSetId ? { ...set, cards: [...set.cards, newCard] } : set
    );
    setCardSets(updatedSets);
    setNewCardFront("");
    setNewCardBack("");
  };

  const deleteCard = (cardId: string) => {
    if (!activeSet) return;
    const updatedSets = cardSets.map((set) =>
      set.id === activeSetId
        ? { ...set, cards: set.cards.filter((c) => c.id !== cardId) }
        : set
    );
    setCardSets(updatedSets);
    if (currentCardIndex >= activeSet.cards.length - 1) {
      setCurrentCardIndex(Math.max(0, activeSet.cards.length - 2));
    }
  };

  const nextCard = () => {
    if (!activeSet) return;
    if (currentCardIndex < activeSet.cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setIsFlipped(false);
    }
  };

  const resetCards = () => {
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const currentCard = activeSet?.cards[currentCardIndex];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Flash Cards</h1>
        <p className="text-muted-foreground">
          Create and study flash card sets
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Card Sets */}
        <div className="space-y-4">
          <Card className="p-4">
            <h3 className="font-semibold mb-4">Create Set</h3>
            <div className="space-y-3">
              <Input
                value={newSetName}
                onChange={(e) => setNewSetName(e.target.value)}
                placeholder="Set name..."
                data-testid="input-set-name"
              />
              <Button
                onClick={createSet}
                className="w-full"
                disabled={!newSetName.trim()}
                data-testid="button-create-set"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create
              </Button>
            </div>
          </Card>

          {/* Card Sets List */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">My Sets</h3>
            {cardSets.length === 0 ? (
              <p className="text-sm text-muted-foreground">No sets yet</p>
            ) : (
              <div className="space-y-2">
                {cardSets.map((set) => (
                  <div
                    key={set.id}
                    className={`p-3 rounded-lg cursor-pointer border-2 transition-colors ${
                      activeSetId === set.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-muted"
                    }`}
                    onClick={() => {
                      setActiveSetId(set.id);
                      setCurrentCardIndex(0);
                      setIsFlipped(false);
                    }}
                    data-testid={`set-item-${set.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{set.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {set.cards.length} cards
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSet(set.id);
                        }}
                        data-testid={`button-delete-set-${set.id}`}
                      >
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Main Content - Study Area */}
        <div className="lg:col-span-3 space-y-4">
          {!activeSet ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">
                Create or select a card set to get started
              </p>
            </Card>
          ) : (
            <>
              {/* Card Display */}
              {activeSet.cards.length === 0 ? (
                <Card className="p-12 text-center">
                  <p className="text-muted-foreground mb-4">
                    No cards yet. Add one below!
                  </p>
                </Card>
              ) : (
                <>
                  {/* Flash Card */}
                  <div className="flex items-center justify-center">
                    <Card
                      onClick={() => setIsFlipped(!isFlipped)}
                      className="w-full aspect-video cursor-pointer flex items-center justify-center hover:shadow-lg transition-shadow"
                      data-testid="flash-card"
                    >
                      <div className="text-center p-6">
                        <p className="text-sm text-muted-foreground mb-4">
                          {isFlipped ? "Answer" : "Question"}
                        </p>
                        <p className="text-2xl font-semibold break-words">
                          {isFlipped ? currentCard?.back : currentCard?.front}
                        </p>
                        <p className="text-xs text-muted-foreground mt-6">
                          Click to flip
                        </p>
                      </div>
                    </Card>
                  </div>

                  {/* Navigation */}
                  <div className="flex items-center justify-between gap-2">
                    <Button
                      onClick={prevCard}
                      disabled={currentCardIndex === 0}
                      variant="outline"
                      data-testid="button-prev-card"
                    >
                      ← Previous
                    </Button>
                    <div className="text-center text-sm text-muted-foreground">
                      Card {currentCardIndex + 1} of {activeSet.cards.length}
                    </div>
                    <Button
                      onClick={nextCard}
                      disabled={currentCardIndex === activeSet.cards.length - 1}
                      variant="outline"
                      data-testid="button-next-card"
                    >
                      Next →
                    </Button>
                  </div>

                  <Button
                    onClick={resetCards}
                    variant="outline"
                    className="w-full"
                    data-testid="button-reset-cards"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>
                </>
              )}

              {/* Add Card Form */}
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Add Card</h3>
                <div className="space-y-3">
                  <Textarea
                    value={newCardFront}
                    onChange={(e) => setNewCardFront(e.target.value)}
                    placeholder="Question / Front side..."
                    data-testid="input-card-front"
                    className="min-h-[80px]"
                  />
                  <Textarea
                    value={newCardBack}
                    onChange={(e) => setNewCardBack(e.target.value)}
                    placeholder="Answer / Back side..."
                    data-testid="input-card-back"
                    className="min-h-[80px]"
                  />
                  <Button
                    onClick={addCard}
                    className="w-full"
                    disabled={!newCardFront.trim() || !newCardBack.trim()}
                    data-testid="button-add-card"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Card
                  </Button>
                </div>
              </Card>

              {/* Cards List */}
              {activeSet.cards.length > 0 && (
                <Card className="p-6">
                  <h3 className="font-semibold mb-4">
                    Cards in {activeSet.name}
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {activeSet.cards.map((card, index) => (
                      <div
                        key={card.id}
                        className="p-3 border rounded-lg flex items-start justify-between gap-3"
                        data-testid={`card-item-${card.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {index + 1}. {card.front}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {card.back}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 flex-shrink-0"
                          onClick={() => deleteCard(card.id)}
                          data-testid={`button-delete-card-${card.id}`}
                        >
                          <Trash2 className="w-3 h-3 text-destructive" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
