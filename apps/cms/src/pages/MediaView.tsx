import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import UploadIcon from '@mui/icons-material/Upload';
import { api, mediaUrl } from '../lib/api';
import { AudioPlayer } from '../components/AudioPlayer';

interface MediaItem {
  id: string | null;
  url: string;
  name: string;
  filename: string;
  original_name: string | null;
  mime: string | null;
  kind: 'audio' | 'image' | 'file';
  size: number;
  status: 'pending' | 'approved' | 'rejected';
  device: string | null;
  sha256: string | null;
  uploaded_at: string;
}

/**
 * Finished 108-jaap beej tracks carry this marker in their filename and are
 * listed first, because they are the shippable content rather than source or
 * placeholder media. Keep in step with the API's media.service.ts ordering.
 */
const JAAP_108_MARKER = '108jaap';

const is108Jaap = (name: string) => name.includes(JAAP_108_MARKER);

export function MediaView() {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api
      .listMedia()
      .then((list) => setItems(list as MediaItem[]))
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const onPickFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setError(null);
    try {
      await api.uploadMedia(f);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const onDelete = async (item: MediaItem) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    try {
      await api.deleteMedia(item.name);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const onSetStatus = async (item: MediaItem, status: 'approved' | 'rejected') => {
    if (!item.id) return;
    try {
      await api.setMediaStatus(item.id, status);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const pending = items?.filter((i) => i.status === 'pending') ?? [];
  const liveJaap = items?.filter((i) => is108Jaap(i.name) && i.status === 'approved') ?? [];
  const other = items?.filter((i) => !(i.status === 'pending') && !(is108Jaap(i.name) && i.status === 'approved')) ?? [];

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h5">Media</Typography>
        <Button
          variant="contained"
          startIcon={<UploadIcon />}
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? 'Uploading…' : 'Upload file'}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="audio/*,image/*"
          hidden
          onChange={(e) => onPickFile(e.target.files?.[0])}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {!items ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
          <CircularProgress />
        </div>
      ) : items.length === 0 ? (
        <Alert severity="info">No files yet. Upload an MP3 or image to use in shloks.</Alert>
      ) : (
        <>
          <Section
            heading="Pending approval"
            note="Uploads waiting to be cross-verified and approved before they play."
            items={pending}
            onDelete={onDelete}
            onSetStatus={onSetStatus}
          />
          <Section
            heading="108 jaap — live"
            note="Finished nakshatra beej tracks, one full mala each."
            items={liveJaap}
            onDelete={onDelete}
            onSetStatus={onSetStatus}
          />
          <Section
            heading={pending.length > 0 || liveJaap.length > 0 ? 'Other media' : 'Media'}
            items={other}
            onDelete={onDelete}
            onSetStatus={onSetStatus}
          />
        </>
      )}
    </>
  );
}

function Section({
  heading,
  note,
  items,
  onDelete,
  onSetStatus,
}: {
  heading: string;
  note?: string;
  items: MediaItem[];
  onDelete: (item: MediaItem) => void;
  onSetStatus: (item: MediaItem, status: 'approved' | 'rejected') => void;
}) {
  if (items.length === 0) return null;
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
        {heading}
      </Typography>
      {note && (
        <Typography variant="caption" color="text.secondary">
          {note}
        </Typography>
      )}
      <Grid container spacing={2} sx={{ mt: 0.5 }}>
        {items.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item.url}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              {item.kind === 'image' && item.status === 'approved' ? (
                <CardMedia component="img" height="140" image={mediaUrl(item.url) ?? ''} alt={item.name} />
              ) : item.kind === 'audio' && item.status === 'approved' ? (
                <CardContent>
                  <AudioPlayer src={mediaUrl(item.url)} />
                </CardContent>
              ) : (
                <CardContent>
                  <Typography variant="body2" color="text.secondary">
                    {item.status === 'pending' ? 'Awaiting approval — not playable yet' : 'Not playable'}
                  </Typography>
                </CardContent>
              )}

              <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, pt: 1 }}>
                <Box sx={{ minWidth: 0 }}>
                  {is108Jaap(item.name) && (
                    <Chip label="108 jaap" size="small" color="primary" sx={{ mb: 0.5 }} />
                  )}
                  <StatusChip status={item.status} />
                  <Typography variant="body2" title={item.name} sx={{ overflowWrap: 'anywhere', mt: 0.5 }}>
                    {item.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" component="div">
                    {formatSize(item.size)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" component="div">
                    {formatTimestamp(item.uploaded_at)}
                  </Typography>
                  {item.device && (
                    <Typography variant="caption" color="text.secondary" component="div">
                      Device: {item.device}
                    </Typography>
                  )}
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  {item.status === 'pending' && item.id && (
                    <>
                      <IconButton
                        aria-label={`Approve ${item.name}`}
                        color="success"
                        title="Approve (cross-verifies the file hash)"
                        onClick={() => onSetStatus(item, 'approved')}
                      >
                        <CheckIcon />
                      </IconButton>
                      <IconButton
                        aria-label={`Reject ${item.name}`}
                        color="error"
                        title="Reject"
                        onClick={() => onSetStatus(item, 'rejected')}
                      >
                        <CloseIcon />
                      </IconButton>
                    </>
                  )}
                  <IconButton aria-label={`Delete ${item.name}`} onClick={() => onDelete(item)}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

function StatusChip({ status }: { status: MediaItem['status'] }) {
  if (status === 'approved')
    return <Chip label="Approved" size="small" color="success" sx={{ mb: 0.5 }} />;
  if (status === 'rejected')
    return <Chip label="Rejected" size="small" color="error" sx={{ mb: 0.5 }} />;
  return <Chip label="Pending" size="small" color="warning" sx={{ mb: 0.5 }} />;
}

function formatTimestamp(d?: string | null) {
  if (!d) return '';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(dt.getDate())}|${pad(dt.getMonth() + 1)}|${dt.getFullYear()}  ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
}

function formatSize(bytes: number) {
  return bytes > 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${(bytes / 1024).toFixed(0)} KB`;
}
