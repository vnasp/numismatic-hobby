import { BackIcon, CloseIcon } from '../shell/icons'
import { iconButton } from '../../ui/classes'

interface Props {
  title: string
  onBack: () => void
  backLabel: string
  onClose: () => void
}

export function FlowBar({ title, onBack, backLabel, onClose }: Props) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/85 backdrop-blur-xl">
      {/* El título queda centrado entre los dos botones, que miden lo mismo. */}
      <div className="mx-auto grid w-full max-w-content grid-cols-[44px_1fr_44px] items-center gap-2 px-4 py-2.5 md:px-8">
        <button type="button" className={iconButton} onClick={onBack} aria-label={backLabel}>
          <BackIcon />
        </button>
        <h1 className="text-center text-[17px] text-nowrap sm:text-[19px] md:text-xl">{title}</h1>
        <button
          type="button"
          className={iconButton}
          onClick={onClose}
          aria-label="Salir sin guardar"
        >
          <CloseIcon />
        </button>
      </div>
    </header>
  )
}
