import { createContext, useContext, useState, useRef, useCallback, useMemo } from 'react';

const SkillsActionContext = createContext({
  activateTool: () => {},
  deactivateTool: () => {},
  setActiveCategory: () => {}
});

const SkillsStateContext = createContext(null);
const SkillsFilterContext = createContext('all');

export function SkillsProvider({ children }) {
  const [activeTool, setActiveTool] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const timerRef = useRef(null);

  const activateTool = useCallback((tool) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setActiveTool(tool);
  }, []);

  const deactivateTool = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setActiveTool(null);
      timerRef.current = null;
    }, 120);
  }, []);

  const actionValue = useMemo(() => ({
    activateTool,
    deactivateTool,
    setActiveCategory
  }), [activateTool, deactivateTool]);

  return (
    <SkillsActionContext.Provider value={actionValue}>
      <SkillsStateContext.Provider value={activeTool}>
        <SkillsFilterContext.Provider value={activeCategory}>
          {children}
        </SkillsFilterContext.Provider>
      </SkillsStateContext.Provider>
    </SkillsActionContext.Provider>
  );
}

export function useSkillsActions() {
  return useContext(SkillsActionContext);
}

export function useActiveSkill() {
  return useContext(SkillsStateContext);
}

export function useSkillCategory() {
  return useContext(SkillsFilterContext);
}
