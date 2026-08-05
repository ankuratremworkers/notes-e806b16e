import AddIcon from '@mui/icons-material/Add';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import type { Note } from '../api';
import { previewFrom, relativeTime, titleFrom } from '../utils';

interface Props {
  notes: Note[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onCreate: () => void;
  creating: boolean;
}

export function NoteList({ notes, selectedId, onSelect, onCreate, creating }: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        borderRight: { md: '1px solid' },
        borderColor: { md: 'divider' },
        bgcolor: 'background.paper',
      }}
    >
      <Box
        sx={{
          px: 3,
          pt: 3,
          pb: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Notes
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={onCreate}
          disabled={creating}
          sx={{ borderRadius: 999, px: 2 }}
        >
          New
        </Button>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, pb: 2 }}>
        {notes.length === 0 ? (
          <Box sx={{ px: 2, py: 6, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              No notes yet.
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
              Click “New” to create your first one.
            </Typography>
          </Box>
        ) : (
          notes.map((note) => {
            const selected = note.id === selectedId;
            const preview = previewFrom(note.content);
            return (
              <Box
                key={note.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(note.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(note.id);
                  }
                }}
                sx={{
                  px: 2,
                  py: 1.5,
                  mb: 0.5,
                  borderRadius: 1.5,
                  cursor: 'pointer',
                  bgcolor: selected ? 'rgba(0,0,0,0.05)' : 'transparent',
                  transition: 'background-color 120ms ease',
                  '&:hover': {
                    bgcolor: selected ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.03)',
                  },
                  outline: 'none',
                  '&:focus-visible': {
                    boxShadow: '0 0 0 2px rgba(0,0,0,0.15)',
                  },
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 600,
                    color: note.content.trim().length === 0 ? 'text.secondary' : 'text.primary',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {titleFrom(note.content)}
                </Typography>
                {preview.length > 0 && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      mt: 0.25,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {preview}
                  </Typography>
                )}
                <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}>
                  {relativeTime(note.updated_at)}
                </Typography>
              </Box>
            );
          })
        )}
      </Box>
    </Box>
  );
}
