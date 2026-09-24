import './StatusBanner.css'
import { useLibrary } from '../../context/LibraryContext.jsx'

export default function StatusBanner() {
  const { isOnline } = useLibrary()
  if (isOnline) return null

  return (
    <div className="statusbanner">
      <span className="statusbanner__dot" />
      You&rsquo;re offline — only downloaded songs will play until your connection returns.
    </div>
  )
}
