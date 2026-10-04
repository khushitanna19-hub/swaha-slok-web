import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import type { Shlok } from '@swaha/contracts';
import { api, ApiError, mediaUrl } from '../lib/api';
import { AudioPlayer } from '../components/AudioPlayer';

interface MediaItem {
  url: string;
  name: string;
  kind: 'audio' | 'image' | 'file';
}

/** Basename of a shlok's audio_url, for the file-name column. */
function audioFileName(audioUrl: string | null | undefined): string {
  if (!audioUrl) return '—';
  return audioUrl.split(/[?#]/)[0].split('/').pop() || '—';
}

export function ShloksView() {
  const [shloks, setShloks] = useState<Shlok[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Shlok | null>(null);

  const load = useCallback(() => {
    api
      .listShloks()
      .then(setShloks)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this shlok?')) return;
    try {
      await api.deleteShlok(id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!shloks)
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
        <CircularProgress />
      </div>
    );

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Shloks</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
        >
          New Shlok
        </Button>
      </Box>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Title (EN)</TableCell>
            <TableCell>Title (HI)</TableCell>
            <TableCell>Deity</TableCell>
            <TableCell>Tags</TableCell>
            <TableCell>Audio</TableCell>
            <TableCell>Audio file</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {shloks.map((s) => (
            <TableRow key={s.id}>
              <TableCell>{s.title_en}</TableCell>
              <TableCell>{s.title_hi}</TableCell>
              <TableCell>{s.deity}</TableCell>
              <TableCell>{(s.tags ?? []).join(', ')}</TableCell>
              <TableCell>
                {s.audio_url ? (
                  <Box sx={{ width: 320, maxWidth: '100%' }}>
                    <AudioPlayer src={mediaUrl(s.audio_url)} />
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    —
                  </Typography>
                )}
              </TableCell>
              <TableCell>
                <Typography
                  variant="body2"
                  sx={{ fontFamily: 'monospace', fontSize: 12, wordBreak: 'break-all' }}
                >
                  {audioFileName(s.audio_url)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Button size="small" onClick={() => setEditing(s)}>
                  Change
                </Button>
                <IconButton
                  aria-label={`Delete ${s.title_en}`}
                  onClick={() => handleDelete(s.id)}
                >
                  <DeleteIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          {shloks.length === 0 && (
            <TableRow>
              <TableCell colSpan={7}>No shloks yet.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <NewShlokDialog
        open={open}
        onClose={() => setOpen(false)}
        onCreated={() => {
          setOpen(false);
          load();
        }}
        onError={setError}
      />
      <ChangeAudioDialog
        shlok={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
        onError={setError}
      />
    </>
  );
}

function NewShlokDialog({
  open,
  onClose,
  onCreated,
  onError,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  onError: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title_en: '',
    title_hi: '',
    sanskrit: '',
    transliteration: '',
    meaning_en: '',
    meaning_hi: '',
    deity: '',
    audio_url: '' as string | null,
  });
  const audioRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const uploadAudio = async (f: File | undefined) => {
    if (!f) return;
    setUploading(true);
    onError('');
    try {
      const up = await api.uploadMedia(f);
      setForm((prev) => ({ ...prev, audio_url: up.url }));
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Audio upload failed');
    } finally {
      setUploading(false);
      if (audioRef.current) audioRef.current.value = '';
    }
  };

  const resetForm = () =>
    setForm({
      title_en: '',
      title_hi: '',
      sanskrit: '',
      transliteration: '',
      meaning_en: '',
      meaning_hi: '',
      deity: '',
      audio_url: null,
    });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.createShlok({ ...form, audio_url: form.audio_url ?? undefined });
      resetForm();
      onCreated();
    } catch (err) {
      onError(err instanceof ApiError ? err.message : 'Create failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit}>
        <DialogTitle>New Shlok</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 2 }}>
          <TextField label="Title (English)" required value={form.title_en} onChange={set('title_en')} />
          <TextField label="Title (हिंदी)" required value={form.title_hi} onChange={set('title_hi')} />
          <TextField label="Sanskrit (देवनागरी)" required multiline value={form.sanskrit} onChange={set('sanskrit')} />
          <TextField label="Transliteration" required value={form.transliteration} onChange={set('transliteration')} />
          <TextField label="Meaning (English)" required multiline value={form.meaning_en} onChange={set('meaning_en')} />
          <TextField label="Meaning (हिंदी)" required multiline value={form.meaning_hi} onChange={set('meaning_hi')} />
          <TextField label="Deity" required value={form.deity} onChange={set('deity')} />

          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Audio (optional)
            </Typography>
            <input
              ref={audioRef}
              type="file"
              accept="audio/*"
              hidden
              onChange={(e) => uploadAudio(e.target.files?.[0])}
            />
            <Button
              variant="outlined"
              size="small"
              disabled={uploading}
              onClick={() => audioRef.current?.click()}
            >
              {uploading ? 'Uploading…' : 'Upload MP3'}
            </Button>
            {form.audio_url && (
              <Box sx={{ mt: 1 }}>
                <AudioPlayer src={mediaUrl(form.audio_url)} />
                <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 0.5 }}>
                  ✓ Audio attached
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={busy || uploading}>
            {busy ? 'Saving…' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

/**
 * Re-point a shlok at a different audio file. The picker offers every audio
 * file in the media library — which includes the 27 nakshatra beej mantras
 * (beej-mantra-<slug>.mp3) — so an admin can attach a beej mantra to a shlok.
 *
 * Stored as an ABSOLUTE URL: the API validates audio_url with @IsUrl, so the
 * relative /media/... path from the media list would be rejected.
 */
function ChangeAudioDialog({
  shlok,
  onClose,
  onSaved,
  onError,
}: {
  shlok: Shlok | null;
  onClose: () => void;
  onSaved: () => void;
  onError: (msg: string) => void;
}) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!shlok) return;
    setSelected(shlok.audio_url ?? '');
    setItems(null);
    api
      .listMedia()
      .then((list) => setItems((list as MediaItem[]).filter((i) => i.kind === 'audio')))
      .catch((e: Error) => onError(e.message));
  }, [shlok, onError]);

  const save = async () => {
    if (!shlok) return;
    setBusy(true);
    try {
      await api.updateShlok(shlok.id, { audio_url: selected || null });
      onSaved();
    } catch (e) {
      onError(e instanceof ApiError ? e.message : 'Update failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={!!shlok} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Audio file — {shlok?.title_en}</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2, pt: 2 }}>
        {items === null ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <TextField
            select
            label="Audio file"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            helperText={`${items.length} audio file(s) in the media library`}
          >
            <MenuItem value="">
              <em>None</em>
            </MenuItem>
            {items.map((i) => (
              <MenuItem key={i.url} value={mediaUrl(i.url) ?? ''}>
                {i.name}
              </MenuItem>
            ))}
          </TextField>
        )}
        {selected && <AudioPlayer src={selected} />}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={busy || items === null}>
          {busy ? 'Saving…' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
