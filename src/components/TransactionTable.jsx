import {
  Box, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material'
import StatusChip from './StatusChip'
import { dateTime, money } from '../utils/format'

export default function TransactionTable({ transactions, myAccountNumber, emptyText = 'No transactions yet.' }) {
  if (!transactions || transactions.length === 0) {
    return (
      <Box sx={{ py: 5, textAlign: 'center' }}>
        <Typography color="text.secondary">{emptyText}</Typography>
      </Box>
    )
  }

  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((txn) => {
            const isFailed = txn.status === 'FAILED'
            const isDebit = Boolean(txn.fromAccountNumber) && txn.fromAccountNumber === myAccountNumber
            const sign = isDebit ? '-' : '+'
            const amountColor = isFailed ? 'text.disabled' : isDebit ? 'text.primary' : 'success.main'

            return (
              <TableRow key={txn.id} hover sx={{ opacity: isFailed ? 0.65 : 1 }}>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>{dateTime(txn.timestamp)}</TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {txn.description || (isDebit ? `Transfer to ${txn.toAccountNumber}` : `From ${txn.fromAccountNumber || 'Bank'}`)}
                  </Typography>
                  {txn.type === 'TRANSFER' && (
                    <Typography variant="caption" color="text.secondary">
                      {isDebit ? `To: ${txn.toAccountNumber}` : `From: ${txn.fromAccountNumber}`}
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Chip label={txn.type} size="small" sx={{ bgcolor: '#F1F5F9', fontWeight: 600 }} />
                </TableCell>
                <TableCell>
                  <StatusChip status={txn.status} />
                </TableCell>
                <TableCell
                  align="right"
                  sx={{
                    fontWeight: 700,
                    color: amountColor,
                    textDecoration: isFailed ? 'line-through' : 'none',
                    fontVariantNumeric: 'tabular-nums',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sign} {money(txn.amount)}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </TableContainer>
  )
}