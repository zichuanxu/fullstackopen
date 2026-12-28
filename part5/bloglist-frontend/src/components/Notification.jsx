import { Alert } from '@mui/material'

const Notification = ({ notification }) =>
  notification && (
    <Alert severity={notification.severity} sx={{ mt: 2 }}>
      {notification.message}
    </Alert>
  )

export default Notification
