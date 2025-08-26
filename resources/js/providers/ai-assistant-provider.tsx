import React, { createContext, useContext, useState } from "react";
import { AIAssistant } from "@/components/ui/ai-assistant";

interface AIAssistantContextType {
  openAI: () => void;
  closeAI: () => void;
}

const AIAssistantContext = createContext<AIAssistantContextType | undefined>(undefined);

export function AIAssistantProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openAI = () => setIsOpen(true);
  const closeAI = () => setIsOpen(false);

  return (
    <AIAssistantContext.Provider value={{ openAI, closeAI }}>
      {children}
      <AIAssistant open={isOpen} onOpenChange={setIsOpen} />
    </AIAssistantContext.Provider>
  );
}

export function useAIAssistant() {
  const context = useContext(AIAssistantContext);
  if (context === undefined) {
    throw new Error("useAIAssistant must be used within an AIAssistantProvider");
  }
  return context;
} 