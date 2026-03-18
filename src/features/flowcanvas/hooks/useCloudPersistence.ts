import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { Id } from '../../../../convex/_generated/dataModel';
import { useStore } from '../store/useStore';
import type { FlowDiagram } from '../types/diagram';

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'idle';

export function useCloudPersistence() {
  const store = useStore();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Convex queries and mutations
  const diagrams = useQuery(api.diagrams.list, {});
  const createDiagram = useMutation(api.diagrams.create);
  const updateDiagram = useMutation(api.diagrams.update);
  const deleteDiagramMutation = useMutation(api.diagrams.deleteDiagram);
  const duplicateDiagramMutation = useMutation(api.diagrams.duplicate);

  // Build diagram data for save
  const buildDiagramPayload = useCallback(() => {
    const { currentDiagram, nodes, edges, direction } = store;
    if (!currentDiagram) return null;

    return {
      name: currentDiagram.name || 'Untitled Diagram',
      project: currentDiagram.project || undefined,
      description: currentDiagram.description || undefined,
      direction: direction,
      nodes: JSON.stringify(
        nodes.map((n) => ({
          id: n.id,
          type: n.type,
          position: n.position,
          data: n.data,
        }))
      ),
      edges: JSON.stringify(
        edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          data: e.data,
        }))
      ),
      groups: currentDiagram.groups ? JSON.stringify(currentDiagram.groups) : undefined,
      presentation: currentDiagram.presentation ? JSON.stringify(currentDiagram.presentation) : undefined,
      tags: currentDiagram.metadata?.tags,
    };
  }, [store]);

  // Save to cloud
  const saveToCloud = useCallback(async () => {
    const payload = buildDiagramPayload();
    if (!payload) return;

    setSaveStatus('saving');
    try {
      if (store.diagramId) {
        // Update existing
        await updateDiagram({
          id: store.diagramId as Id<"diagrams">,
          ...payload,
        });
      } else {
        // Create new
        const newId = await createDiagram(payload);
        store.setDiagramId(newId);
      }
      store.setIsDirty(false);
      store.setLastSavedAt(Date.now());
      setSaveStatus('saved');
      store.showToast('Saved to cloud');
    } catch (error) {
      console.error('Failed to save diagram:', error);
      setSaveStatus('unsaved');
      store.showToast('Failed to save');
    }
  }, [buildDiagramPayload, store, createDiagram, updateDiagram]);

  // Load from cloud
  const loadFromCloud = useCallback(
    (diagram: {
      _id: Id<"diagrams">;
      name: string;
      project?: string;
      description?: string;
      direction?: string;
      nodes: string;
      edges: string;
      groups?: string;
      presentation?: string;
      tags?: string[];
      createdAt: number;
      updatedAt: number;
    }) => {
      try {
        const parsedNodes = JSON.parse(diagram.nodes);
        const parsedEdges = JSON.parse(diagram.edges);
        const parsedGroups = diagram.groups ? JSON.parse(diagram.groups) : [];
        const parsedPresentation = diagram.presentation ? JSON.parse(diagram.presentation) : undefined;

        const flowDiagram: FlowDiagram = {
          id: diagram._id,
          name: diagram.name,
          project: diagram.project || 'Project',
          description: diagram.description,
          direction: (diagram.direction as FlowDiagram['direction']) || 'TB',
          nodes: parsedNodes,
          edges: parsedEdges,
          groups: parsedGroups,
          presentation: parsedPresentation,
          metadata: {
            createdAt: new Date(diagram.createdAt).toISOString().slice(0, 10),
            updatedAt: new Date(diagram.updatedAt).toISOString().slice(0, 10),
            tags: diagram.tags || [],
          },
        };

        store.loadDiagram(flowDiagram, diagram._id);
        setSaveStatus('saved');
        store.showToast(`Loaded: ${diagram.name}`);
      } catch (error) {
        console.error('Failed to parse diagram:', error);
        store.showToast('Failed to load diagram');
      }
    },
    [store]
  );

  // Delete from cloud
  const deleteFromCloud = useCallback(
    async (id: Id<"diagrams">) => {
      try {
        await deleteDiagramMutation({ id });
        if (store.diagramId === id) {
          store.newDiagram();
        }
        store.showToast('Diagram deleted');
      } catch (error) {
        console.error('Failed to delete diagram:', error);
        store.showToast('Failed to delete');
      }
    },
    [deleteDiagramMutation, store]
  );

  // Duplicate in cloud
  const duplicateInCloud = useCallback(
    async (id: Id<"diagrams">, newName?: string) => {
      try {
        await duplicateDiagramMutation({ id, newName });
        store.showToast('Diagram duplicated');
      } catch (error) {
        console.error('Failed to duplicate diagram:', error);
        store.showToast('Failed to duplicate');
      }
    },
    [duplicateDiagramMutation, store]
  );

  // Auto-save effect (30 seconds after last change)
  useEffect(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    if (store.isDirty && store.diagramId) {
      setSaveStatus('unsaved');
      autoSaveTimerRef.current = setTimeout(() => {
        saveToCloud();
      }, 30000); // 30 seconds
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [store.isDirty, store.diagramId, store.nodes, store.edges, saveToCloud]);

  // Update status based on store state
  useEffect(() => {
    if (store.isDirty) {
      setSaveStatus('unsaved');
    } else if (store.lastSavedAt) {
      setSaveStatus('saved');
    } else {
      setSaveStatus('idle');
    }
  }, [store.isDirty, store.lastSavedAt]);

  return {
    diagrams: diagrams || [],
    saveStatus,
    saveToCloud,
    loadFromCloud,
    deleteFromCloud,
    duplicateInCloud,
  };
}
