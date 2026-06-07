import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  ControlPoint,
  Deviation,
  Project,
  createNewProject,
  makeDeviation,
} from "@/constants/templates";

const STORAGE_KEY = "@egenkontroll_projects_v1";

interface ProjectsContextValue {
  projects: Project[];
  loading: boolean;
  createProject: (overrides?: Partial<Project>) => Promise<Project>;
  updateProject: (id: string, changes: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  getProject: (id: string) => Project | undefined;
  updateControlPoint: (
    projectId: string,
    cpId: string,
    changes: Partial<ControlPoint>
  ) => Promise<void>;
  resetChecklist: (projectId: string) => Promise<void>;
  addDeviation: (projectId: string) => Promise<void>;
  updateDeviation: (
    projectId: string,
    devId: string,
    changes: Partial<Deviation>
  ) => Promise<void>;
  deleteDeviation: (projectId: string, devId: string) => Promise<void>;
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setProjects(JSON.parse(raw));
        } catch {
          setProjects([]);
        }
      }
      setLoading(false);
    });
  }, []);

  const save = useCallback(async (updated: Project[]) => {
    setProjects(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const createProject = useCallback(
    async (overrides?: Partial<Project>) => {
      const p = createNewProject(overrides);
      await save([p, ...projects]);
      return p;
    },
    [projects, save]
  );

  const updateProject = useCallback(
    async (id: string, changes: Partial<Project>) => {
      const updated = projects.map((p) =>
        p.id === id ? { ...p, ...changes, updatedAt: new Date().toISOString() } : p
      );
      await save(updated);
    },
    [projects, save]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      await save(projects.filter((p) => p.id !== id));
    },
    [projects, save]
  );

  const getProject = useCallback(
    (id: string) => projects.find((p) => p.id === id),
    [projects]
  );

  const updateControlPoint = useCallback(
    async (projectId: string, cpId: string, changes: Partial<ControlPoint>) => {
      const updated = projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          kontrollpunkter: p.kontrollpunkter.map((cp) =>
            cp.id === cpId ? { ...cp, ...changes } : cp
          ),
        };
      });
      await save(updated);
    },
    [projects, save]
  );

  const resetChecklist = useCallback(
    async (projectId: string) => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) return;
      const { getVS3Template, getVENTTemplate } = await import(
        "@/constants/templates"
      );
      const fresh =
        project.blankettyp === "VS3" ? getVS3Template() : getVENTTemplate();
      await updateProject(projectId, { kontrollpunkter: fresh, avvikelser: [] });
    },
    [projects, updateProject]
  );

  const addDeviation = useCallback(
    async (projectId: string) => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) return;
      const dev = makeDeviation();
      await updateProject(projectId, {
        avvikelser: [...project.avvikelser, dev],
      });
    },
    [projects, updateProject]
  );

  const updateDeviation = useCallback(
    async (projectId: string, devId: string, changes: Partial<Deviation>) => {
      const updated = projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          avvikelser: p.avvikelser.map((d) =>
            d.id === devId ? { ...d, ...changes } : d
          ),
        };
      });
      await save(updated);
    },
    [projects, save]
  );

  const deleteDeviation = useCallback(
    async (projectId: string, devId: string) => {
      const updated = projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          avvikelser: p.avvikelser.filter((d) => d.id !== devId),
        };
      });
      await save(updated);
    },
    [projects, save]
  );

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        loading,
        createProject,
        updateProject,
        deleteProject,
        getProject,
        updateControlPoint,
        resetChecklist,
        addDeviation,
        updateDeviation,
        deleteDeviation,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error("useProjects must be used within ProjectsProvider");
  return ctx;
}
