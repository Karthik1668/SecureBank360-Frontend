import { Chip } from '@mui/material'

const colorMap = {
  SUCCESS: 'success',
  APPROVED: 'success',
  FAILED: 'error',
  REJECTED: 'error',
  PENDING: 'warning',
}

export default function StatusChip({ status }) {
  return (
    <Chip
      label={status || 'UNKNOWN'}
      color={colorMap[status] || 'default'}
      size="small"
      variant="outlined"
    />
  )
}