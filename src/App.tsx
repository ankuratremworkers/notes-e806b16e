import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { notesApi, type Note } from './api';
import { ConfirmDialog } from './components/ConfirmDialog';
import { EmptyState } from './components/EmptyState';
import { NoteEditor } from './components/NoteEditor';
import { NoteList } from './components/NoteList';
import { titleFrom } from './utils';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isDesktop = useMediaQuery('(min-width: 768px)');

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);

  const selected = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId],
  );

  const loadNotes = useCallback(async () => {
    try {
      const rows = await notesApi.list();
      setNotes(rows);
      return rows;
    } catch {
      setError('Could not load notes.');
      return [];
    }
  }, []);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      await loadNotes();
      setLoading(false);
    })();
  }, [loadNotes]);

  const handleCreate = useCallback(async () => {
    if (creating) return;
    setCreating(true);
    try {
      const note = await notesApi.create();
      setNotes((prev) => [note, ...prev]);
      setSelectedId(note.id);
      setSaveState('idle');
    } catch {
      setError('Could not create note.');
    } finally {
      setCreating(false);
    }
  }, [creating]);

  const handleSelect = useCallback((id: number) => {
    setSelectedId(id);
    setSaveState('idle');
  }, []);

  const persistChange = useCallback(
    async (id: number, content: string) => {
      setSaveState('saving');
      try {
        const updated = await notesApi.update(id, content);
        setNotes((prev) => {
          const others = prev.filter((n) => n.id !== updated.id);
          return [updated, ...others];
        });
        setSaveState('saved');
      } catch {
        setSaveState('error');
        setError('Could not save note.');
      }
    },
    [],
  );

  const handleContentChange = useCallback(
    (content: string) => {
      if (selectedId == null) return;
      // Optimistic local update — keep list ordering; server response will reorder.
      setNotes((prev) =>
        prev.map((n) => (n.id === selectedId ? { ...n, content } : n)),
      );
      setSaveState('saving');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      const idAtEdit = selectedId;
      saveTimerRef.current = setTimeout(() => {
        const p = persistChange(idAtEdit, content);
        inFlightRef.current = p;
        void p.finally(() => {
          if (inFlightRef.current === p) inFlightRef.current = null;
        });
      }, 500);
    },
    [selectedId, persistChange],
  );

  const requestDelete = useCallback(() => {
    if (selectedId == null) return;
    setConfirmOpen(true);
  }, [selectedId]);

  const confirmDelete = useCallback(async () => {
    if (selectedId == null) {
      setConfirmOpen(false);
      return;
    }
    const idToDelete = selectedId;
    setConfirmOpen(false);
    // Cancel any pending autosave for this note.
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    try {
      await notesApi.remove(idToDelete);
      setNotes((prev) => prev.filter((n) => n.id !== idToDelete));
      setSelectedId(null);
      setSaveState('idle');
    } catch {
      setError('Could not delete note.');
    }
  }, [selectedId]);

  // Flush pending autosave on unmount.
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const showList = isDesktop || selected == null;
  const showEditor = isDesktop || selected != null;

  return (
    <Box
      sx={{
        height: '100dvh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        bgcolor: 'background.default',
      }}
    >
      {showList && (
        <Box
          sx={{
            width: { xs: '100%', md: 320 },
            flexShrink: 0,
            height: { xs: '100%', md: '100%' },
            borderBottom: { xs: '1px solid', md: 'none' },
            borderColor: { xs: 'divider', md: 'transparent' },
          }}
        >
          <NoteList
            notes={notes}
            selectedId={selectedId}
            onSelect={handleSelect}
            onCreate={handleCreate}
            creating={creating}
          />
        </Box>
      )}

      {showEditor && (
        <Box sx={{ flex: 1, minWidth: 0, height: '100%', position: 'relative' }}>
          {loading ? (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CircularProgress size={22} sx={{ color: 'text.secondary' }} />
            </Box>
          ) : selected == null ? (
            <EmptyState
              title="Select a note"
              hint="Or click “New” to start a fresh one."
            />
          ) : (
            <>
              {!isDesktop && (
                <IconButton
                  aria-label="back to list"
                  onClick={() => setSelectedId(null)}
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    color: 'text.secondary',
                  }}
                >
                  <ArrowBackIcon fontSize="small" />
                </IconButton>
              )}
              <NoteEditor
                key={selected.id}
                note={selected}
                onChange={handleContentChange}
                onDelete={requestDelete}
                savingState={saveState}
              />
            </>
          )}
        </Box>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this note?"
        message={
          selected
            ? `“${titleFrom(selected.content)}” will be permanently removed.`
            : 'This note will be permanently removed.'
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />

      <Snackbar
        open={!!error}
        autoHideDuration={4000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={() => setError(null)}
          sx={{ borderRadius: 2 }}
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
