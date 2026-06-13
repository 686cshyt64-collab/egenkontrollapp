import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  Comment,
  ControlPoint,
  Deviation,
  Project,
  createNewProject,
  makeComment,
  makeDeviation,
} from "@/constants/templates";

const STORAGE_KEY = "@egenkontroll_projects_v1";
const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`;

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
  addComment: (projectId: string, text: string, author: string) => Promise<void>;
  deleteComment: (projectId: string, commentId: string) => Promise<void>;
  syncProject: (projectId: string, shareCode?: string) => Promise<string>;
  joinProject: (shareCode: string) => Promise<Project>;
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function ProjectsProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const parsed: Project[] = JSON.parse(raw);
          const migrated = parsed.map((p) => ({
            ...p,
            kommentarer: p.kommentarer ?? [],
          }));
          setProjects(migrated);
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
      const { getVS3Template, getVENTTemplate, getELTemplate } = await import(
        "@/constants/templates"
      );
      const fresh =
        project.blankettyp === "VS3"
          ? getVS3Template()
          : project.blankettyp === "EL"
          ? getELTemplate()
          : getVENTTemplate();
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

  const addComment = useCallback(
    async (projectId: string, text: string, author: string) => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) return;
      const comment = makeComment(text, author);
      const existing = project.kommentarer ?? [];
      await updateProject(projectId, { kommentarer: [...existing, comment] });
    },
    [projects, updateProject]
  );

  const deleteComment = useCallback(
    async (projectId: string, commentId: string) => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) return;
      const existing = project.kommentarer ?? [];
      await updateProject(projectId, {
        kommentarer: existing.filter((c) => c.id !== commentId),
      });
    },
    [projects, updateProject]
  );

  const syncProject = useCallback(
    async (projectId: string, existingCode?: string): Promise<string> => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) throw new Error("Projekt hittades inte");

      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const shareCode =
        existingCode ??
        project.shareCode ??
        Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

      const res = await fetch(`${API_BASE}/sync/push`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shareCode, data: { ...project, shareCode } }),
      });
      if (!res.ok) throw new Error("Synkronisering misslyckades");

      const now = new Date().toISOString();
      await updateProject(projectId, { shareCode, lastSynced: now });
      return shareCode;
    },
    [projects, updateProject]
  );

  const joinProject = useCallback(
    async (shareCode: string): Promise<Project> => {
      const code = shareCode.toUpperCase().trim();
      const res = await fetch(`${API_BASE}/sync/${code}`);
      if (!res.ok) throw new Error("Ingen data hittades för denna kod");
      const { data } = await res.json() as { data: Project };

      const existing = projects.find((p) => p.shareCode === code);
      if (existing) {
        await updateProject(existing.id, {
          ...data,
          id: existing.id,
          lastSynced: new Date().toISOString(),
        });
        return { ...data, id: existing.id };
      }

      const newProject: Project = {
        ...createNewProject(),
        ...data,
        kommentarer: data.kommentarer ?? [],
        lastSynced: new Date().toISOString(),
      };
      await save([newProject, ...projects]);
      return newProject;
    },
    [projects, updateProject, save]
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
        addComment,
        deleteComment,
        syncProject,
        joinProject,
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
