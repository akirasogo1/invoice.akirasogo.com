'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PresetListItem, PresetData } from '@/types/preset';

interface PresetManagerProps {
  className?: string;
  getPresetSnapshot: () => Omit<
    PresetData,
    'id' | 'userId' | 'name' | 'isDefault' | 'createdAt' | 'updatedAt'
  >;
  onLoadPreset: (preset: PresetData) => void;
  onClearContents: () => void;
}

export default function PresetManager({
  className,
  getPresetSnapshot,
  onLoadPreset,
  onClearContents,
}: PresetManagerProps) {
  const [presets, setPresets] = useState<PresetListItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newPresetName, setNewPresetName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const localPresetsKey = 'invoice-presets-local';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const presetSelectRef = useRef<HTMLSelectElement | null>(null);

  const loadLocalPresets = useCallback((): PresetData[] => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(localPresetsKey);
      if (!raw) return [];
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }, [localPresetsKey]);

  const persistLocalPresets = useCallback((data: PresetData[]) => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(localPresetsKey, JSON.stringify(data));
  }, [localPresetsKey]);

  const toListItems = useCallback(
    (data: PresetData[]): PresetListItem[] =>
      data.map((preset) => ({
        id: preset.id,
        name: preset.name,
        isDefault: preset.isDefault,
        currency: preset.currency,
        from: preset.from,
        createdAt: preset.createdAt,
        updatedAt: preset.updatedAt,
      })),
    []
  );

  // Fetch presets when component mounts
  useEffect(() => {
    const fetchPresets = async () => {
      try {
        setIsLoading(true);
        const data = loadLocalPresets();
        setPresets(toListItems(data));
      } catch (err) {
        console.error('Error fetching presets:', err);
        setError('Failed to load presets');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPresets();
  }, [loadLocalPresets, toListItems]);

  useEffect(() => {
    if (!selectedPresetId) return;
    const exists = presets.some((preset) => preset.id === selectedPresetId);
    if (!exists) {
      setSelectedPresetId('');
    }
  }, [presets, selectedPresetId]);

  const handleSavePreset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) {
      setError('Please enter a preset name');
      return;
    }

    try {
      setIsSaving(true);
      setError(null);

      const existing = loadLocalPresets();
      const duplicate = existing.find(
        (preset) => preset.name.toLowerCase() === newPresetName.trim().toLowerCase()
      );
      if (duplicate) {
        throw new Error('A preset with this name already exists');
      }

      const now = new Date().toISOString();
      const id =
        typeof window !== 'undefined' &&
        'crypto' in window &&
        'randomUUID' in window.crypto
          ? window.crypto.randomUUID()
          : String(Date.now());

      const snapshot = getPresetSnapshot();
      const preset: PresetData = {
        id,
        userId: 'local',
        name: newPresetName.trim(),
        isDefault: false,
        createdAt: now,
        updatedAt: now,
        ...snapshot,
      };

      const updated = [preset, ...existing];
      persistLocalPresets(updated);
      setNewPresetName('');
      setPresets(toListItems(updated));
    } catch (err) {
      console.error('Error saving preset:', err);
      setError(err instanceof Error ? err.message : 'Failed to save preset');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadPreset = async (presetId: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const data = loadLocalPresets();
      const preset = data.find((item) => item.id === presetId);
      if (!preset) throw new Error('Preset not found');
      onLoadPreset(preset);
    } catch (err) {
      console.error('Error loading preset:', err);
      setError('Failed to load preset');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePreset = async (presetId: string, presetName: string) => {
    if (!confirm(`Are you sure you want to delete "${presetName}"?`)) {
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const data = loadLocalPresets();
      const updated = data.filter((preset) => preset.id !== presetId);
      persistLocalPresets(updated);
      setPresets(toListItems(updated));
    } catch (err) {
      console.error('Error deleting preset:', err);
      setError('Failed to delete preset');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePresetSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const value = event.target.value;
    setSelectedPresetId(value);
  };

  const handleExportPresets = () => {
    const data = loadLocalPresets();
    if (data.length === 0) {
      setError('No presets to export');
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.href = url;
    link.download = `invoice-presets-${timestamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportPresets = async (file: File) => {
    setIsImporting(true);
    setError(null);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!Array.isArray(data)) {
        throw new Error('Invalid presets file');
      }

      const existing = loadLocalPresets();
      const existingNames = new Set(existing.map((preset) => preset.name.toLowerCase()));
      const sanitized = data.filter((preset) => preset && typeof preset.name === 'string');
      const merged: PresetData[] = [...existing];

      sanitized.forEach((preset) => {
        if (existingNames.has(preset.name.toLowerCase())) return;
        merged.push({
          ...preset,
          id: preset.id || `${Date.now()}-${preset.name}`,
          userId: 'local',
        });
      });

      persistLocalPresets(merged);
      setPresets(toListItems(merged));
    } catch (err) {
      console.error('Error importing presets:', err);
      setError('Failed to import presets');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div
      className={`relative rounded-[3px] border-2 border-[var(--ova-text-subtle)] bg-gradient-to-b from-black/90 to-black/80 backdrop-blur-sm p-6 shadow-xl ${
        className ?? ''
      }`}
    >
      <div className="flex items-center justify-between border-b border-[var(--ova-border)]/50 pb-3">
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--ova-text-muted)]">
          Presets
        </h2>
      </div>

      <div className="mt-4 space-y-6">
        {error && (
          <div className="rounded-[3px] border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        {/* Save Current as Preset */}
        <div>
          <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--ova-text-muted)]">
            Save Current as Preset
          </h3>
          <form onSubmit={handleSavePreset} className="flex gap-2">
            <input
              type="text"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              placeholder="Preset name (e.g., My Company)"
              className="flex-1 rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-3 py-2 text-xs text-[var(--ova-text)] outline-none transition-all focus:border-[var(--ova-text-subtle)] focus:ring-1 focus:ring-[var(--ova-text-subtle)]"
            />
            <button
              type="submit"
              disabled={isSaving || !newPresetName.trim()}
              className="rounded-[3px] border border-[var(--ova-text)] bg-[var(--ova-text)] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-black transition-all hover:scale-105 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </form>
        </div>

        {/* Preset List */}
        <div>
          <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--ova-text-muted)]">
            Saved Presets
          </h3>
          <div className="flex items-center gap-2">
            <select
              ref={presetSelectRef}
              className="flex-1 rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--ova-text)] outline-none transition-all focus:border-[var(--ova-text-subtle)] focus:ring-1 focus:ring-[var(--ova-text-subtle)] disabled:cursor-not-allowed disabled:text-[var(--ova-text-subtle)]"
              value={selectedPresetId}
              onChange={handlePresetSelect}
              disabled={isLoading}
            >
              <option value="">
                {isLoading
                  ? 'Loading presets...'
                  : presets.length === 0
                    ? 'No presets saved yet'
                    : 'Select a preset'}
              </option>
              {presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const presetId = presetSelectRef.current?.value || selectedPresetId;
                  if (!presetId) return;
                  handleLoadPreset(presetId);
                }}
                disabled={!selectedPresetId || isLoading}
                className="rounded-[3px] border border-[var(--ova-border)] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--ova-text)] transition-colors hover:border-[var(--ova-text-subtle)] disabled:opacity-50"
              >
                Load
              </button>
              <button
                type="button"
                onClick={() => {
                  const presetId = presetSelectRef.current?.value || selectedPresetId;
                  const preset = presets.find((item) => item.id === presetId);
                  if (!preset) return;
                  handleDeletePreset(preset.id, preset.name);
                }}
                disabled={!selectedPresetId || isLoading}
                className="rounded-[3px] border border-red-500/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-red-300 transition-colors hover:border-red-400 hover:text-red-200 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="flex-1 rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--ova-text)] transition-colors hover:border-[var(--ova-text-subtle)] hover:bg-[#141414] disabled:opacity-50"
          >
            {isImporting ? 'Importing...' : 'Import Presets'}
          </button>
          <button
            type="button"
            onClick={handleExportPresets}
            className="flex-1 rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--ova-text)] transition-colors hover:border-[var(--ova-text-subtle)] hover:bg-[#141414]"
          >
            Export Presets
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              handleImportPresets(file);
              event.target.value = '';
            }}
          />
        </div>
        <div className="border-t border-[var(--ova-border)] pt-4">
          <button
            type="button"
            onClick={onClearContents}
            className="w-full rounded-[3px] border border-[var(--ova-border)] bg-[#0a0a0a] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--ova-text)] transition-colors hover:border-[var(--ova-text-subtle)] hover:bg-[#141414]"
          >
            Clear Contents
          </button>
        </div>
      </div>
    </div>
  );
}
