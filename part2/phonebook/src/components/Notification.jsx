const Notification = ({ notification }) => {
  if (notification === null) {
    return null
  }

  return (
    <div className={`notification ${notification.type}`} role="alert">
      {notification.message}
    </div>
  )
}

export default Notification
