import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState } from 'react';

import type { Note } from '../api';
import { relativeTime } from '../utils';

interface Props {
  note: Note;
  onChange: (content: string) => void;
  onDelete: () => void;
  savingState: 'idle' | 'saving' | 'saved' | 'error';
}

export function NoteEditor({ note, onChange, onDelete, savingState }: Props) {
  const [value, setValue] = useState(note.content);
  const currentIdRef = useRef(note.id);

  // When the user picks a different note, sync the local buffer.
  useEffect(() => {
    if (currentIdRef.current !== note.id) {
      currentIdRef.current = note.id;
      setValue(note.content);
    }
  }, [note.id, note.content]);

  const statusText = (() => {
    switch (savingState) {
      case 'saving':
        return 'Saving…';
      case 'saved':
        return `Saved · updated ${relativeTime(note.updated_at)}`;
      case 'error':
        return 'Save failed';
      default:
        return `Updated ${relativeTime(note.updated_at)}`;
    }
  })();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: 'background.paper',
      }}
    >
      <Box
        sx={{
          px: { xs: 3, md: 6 },
          pt: { xs: 2, md: 3 },
          pb: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: savingState === 'error' ? 'error.main' : 'text.secondary',
          }}
        >
          {statusText}
        </Typography>
        <Tooltip title="Delete note">
          <IconButton
            aria-label="delete note"
            onClick={onDelete}
            size="small"
            sx={{
              color: 'text.secondary',
              '&:hover': { color: 'error.main', bgcolor: 'rgba(0,0,0,0.03)' },
            }}
          >
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          px: { xs: 3, md: 6 },
          pb: { xs: 4, md: 6 },
          pt: 1,
        }}
      >
        <TextField
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            onChange(e.target.value);
          }}
          placeholder="Start writing…"
          multiline
          minRows={20}
          fullWidth
          variant="standard"
          InputProps={{
            disableUnderline: true,
            sx: {
              fontSize: '1.05rem',
              lineHeight: 1.7,
              fontFamily: 'inherit',
              alignItems: 'flex-start',
            },
          }}
          sx={{
            '& textarea': {
              resize: 'none',
            },
          }}
          autoFocus
        />
      </Box>
    </Box>
  );
}
