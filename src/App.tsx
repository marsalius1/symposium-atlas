import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import type { ResponseItem, SymposiumIdea } from "./types/idea";
import { curatedIdeas } from "./data";
import { addLocalResponse, loadAllIdeas } from "./services/ideaStore";
import { AppShell } from "./components/layout/AppShell";
import { IdeaExperience } from "./components/viewer/IdeaExperience";
import { AtlasPage } from "./pages/AtlasPage";
import { IdeaStudio } from "./components/studio/IdeaStudio";

export function App() {
  const [ideas, setIdeas] = useState<SymposiumIdea[]>(curatedIdeas);

  useEffect(() => {
    let active = true;
    loadAllIdeas().then((merged) => {
      if (active && merged.length > 0) setIdeas(merged);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleIdeaPublished = (newIdea: SymposiumIdea) => {
    setIdeas((prev) => [newIdea, ...prev.filter((i) => i.id !== newIdea.id)]);
  };

  const handleAddResponse = (ideaId: string, response: ResponseItem) => {
    addLocalResponse(ideaId, response);
    setIdeas((prev) =>
      prev.map((idea) =>
        idea.id === ideaId
          ? { ...idea, responses: [response, ...idea.responses] }
          : idea
      )
    );
  };

  return (
    <AppShell ideaCount={ideas.length}>
      <Routes>
        <Route
          path="/"
          element={
            <IdeaExperience ideas={ideas} onAddResponse={handleAddResponse} />
          }
        />
        <Route
          path="/idea/:slug"
          element={
            <IdeaExperience ideas={ideas} onAddResponse={handleAddResponse} />
          }
        />
        <Route path="/atlas" element={<AtlasPage ideas={ideas} />} />
        <Route
          path="/studio"
          element={<IdeaStudio onIdeaPublished={handleIdeaPublished} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default App;
