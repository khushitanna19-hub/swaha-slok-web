import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { AdminReview, ReviewStatus } from '@swaha/contracts';
import { api } from '../lib/api';

const statusColor: Record<
  ReviewStatus,
  'default' | 'success' | 'warning' | 'error'
> = {
  pending: 'warning',
  approved: 'success',
  hidden: 'default',
};

function fmtDate(d?: string) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString();
  } catch {
    return d;
  }
}

function stars(rating: number) {
  return '★'.repeat(rating) + '☆'.repeat(Math.max(0, 5 - rating));
}

export function ReviewsView() {
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .listReviews()
      .then(setReviews)
      .catch((e: Error) => setError(e.message));
  }, []);

  useEffect(load, [load]);

  const setStatus = async (id: string, status: ReviewStatus) => {
    setBusyId(id);
    try {
      await api.updateReviewStatus(id, status);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update review');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this review permanently?')) return;
    setBusyId(id);
    try {
      await api.deleteReview(id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete review');
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!reviews)
    return (
      <div
        style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}
      >
        <CircularProgress />
      </div>
    );

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5">Reviews</Typography>
        <Typography variant="body2" color="text.secondary">
          Approve a review to publish it on the website. Pending and hidden
          reviews stay off the site.
        </Typography>
      </Box>

      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Status</TableCell>
            <TableCell>Rating</TableCell>
            <TableCell>Name</TableCell>
            <TableCell>Review</TableCell>
            <TableCell>Received</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {reviews.map((r) => (
            <TableRow key={r.id} hover>
              <TableCell>
                <Chip
                  label={r.status}
                  size="small"
                  color={statusColor[r.status] ?? 'default'}
                />
              </TableCell>
              <TableCell
                sx={{ color: '#e0972b', whiteSpace: 'nowrap' }}
                title={`${r.rating} / 5`}
              >
                {stars(r.rating)}
              </TableCell>
              <TableCell>
                {r.name}
                {r.city ? (
                  <Typography variant="caption" display="block" color="text.secondary">
                    {r.city}
                  </Typography>
                ) : null}
              </TableCell>
              <TableCell sx={{ maxWidth: 420 }}>{r.comment}</TableCell>
              <TableCell>{fmtDate(r.created_at)}</TableCell>
              <TableCell align="right">
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  {r.status !== 'approved' && (
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      disabled={busyId === r.id}
                      onClick={() => setStatus(r.id, 'approved')}
                    >
                      Approve
                    </Button>
                  )}
                  {r.status !== 'hidden' && (
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={busyId === r.id}
                      onClick={() => setStatus(r.id, 'hidden')}
                    >
                      Hide
                    </Button>
                  )}
                  <Button
                    size="small"
                    color="error"
                    disabled={busyId === r.id}
                    onClick={() => remove(r.id)}
                  >
                    Delete
                  </Button>
                </Stack>
              </TableCell>
            </TableRow>
          ))}
          {reviews.length === 0 && (
            <TableRow>
              <TableCell colSpan={6}>No reviews yet.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </>
  );
}
