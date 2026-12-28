import { useRef } from "react"
import { ArrowDown, ArrowUp, Ellipsis, Plus, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"

export function moveItem<Item>(
  items: readonly Item[],
  from: number,
  to: number
) {
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/** One menu per row keeps reorder and delete out of the way on a phone. */
export function SettingsRowMenu({
  label,
  index,
  count,
  onMove,
  onRemove,
}: {
  label: string
  index: number
  count: number
  onMove: (to: number) => void
  onRemove: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            aria-label={`Acciones para ${label}`}
            size="icon-lg"
            type="button"
            variant="ghost"
          />
        }
      >
        <Ellipsis aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {index > 0 && (
          <DropdownMenuItem onClick={() => onMove(index - 1)}>
            <ArrowUp aria-hidden="true" />
            Subir
          </DropdownMenuItem>
        )}
        {index < count - 1 && (
          <DropdownMenuItem onClick={() => onMove(index + 1)}>
            <ArrowDown aria-hidden="true" />
            Bajar
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={onRemove} variant="destructive">
          <Trash2 aria-hidden="true" />
          Quitar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function SettingsListEditor({
  label,
  itemLabel,
  items,
  onChange,
  maxLength = 120,
  type = "text",
}: {
  label: string
  /** Singular noun for the add button and row names, e.g. "área". */
  itemLabel: string
  items: readonly string[]
  onChange: (items: string[]) => void
  maxLength?: number
  type?: "text" | "date"
}) {
  const focusIndex = useRef<number | null>(null)

  return (
    <fieldset className="settings-list">
      <legend className="sr-only">{label}</legend>
      <ol>
        {items.map((item, index) => (
          <li className="settings-list-row" key={index}>
            <Input
              aria-label={`${label}, renglón ${index + 1}`}
              maxLength={maxLength}
              type={type}
              onChange={(event) =>
                onChange(
                  items.map((current, position) =>
                    position === index ? event.target.value : current
                  )
                )
              }
              ref={(element) => {
                if (element && focusIndex.current === index) {
                  focusIndex.current = null
                  element.focus()
                }
              }}
              value={item}
            />
            <SettingsRowMenu
              count={items.length}
              index={index}
              label={item || `renglón ${index + 1}`}
              onMove={(to) => onChange(moveItem(items, index, to))}
              onRemove={() =>
                onChange(items.filter((_, position) => position !== index))
              }
            />
          </li>
        ))}
      </ol>
      <Button
        onClick={() => {
          focusIndex.current = items.length
          onChange([...items, ""])
        }}
        size="lg"
        type="button"
        variant="outline"
      >
        <Plus aria-hidden="true" />
        Agregar {itemLabel}
      </Button>
    </fieldset>
  )
}
