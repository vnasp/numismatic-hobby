import { SearchIcon } from "../shell/icons";
import { cx } from "../../lib/cx";

interface ContinentFilterProps {
  continents: { label: string; count: number }[];
  selected: string | null;
  onChange: (continent: string | null) => void;
  /** Para acomodarla en una fila junto a otros controles. */
  className?: string;
}

/**
 * Continentes: fila de opciones que se desliza en horizontal si no cabe, en
 * vez de partirse en varias líneas que empujarían la grilla hacia abajo. En
 * el teléfono la fila llega hasta el borde de la pantalla, para que se note
 * que sigue.
 */
export function ContinentFilter({
  continents,
  selected,
  onChange,
  className,
}: ContinentFilterProps) {
  const options = [
    { label: "Todos", count: null, value: null },
    ...continents.map((c) => ({ ...c, value: c.label })),
  ];

  return (
    <div
      className={cx(
        "-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 py-1 scrollbar-none md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden",
        className,
      )}
      role="group"
      aria-label="Filtrar por continente"
    >
      {options.map((option) => {
        const isOn = selected === option.value;
        return (
          <button
            key={option.label}
            type="button"
            className={cx("inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-pill border px-4 text-sm leading-none font-semibold transition duration-200 ease-smooth", isOn ? "border-transparent bg-primary-600 text-white shadow-card" : "border-border bg-surface text-body hover:border-primary-300 hover:text-heading")}
            aria-pressed={isOn}
            onClick={() =>
              onChange(option.value === null || isOn ? null : option.value)
            }
          >
            {option.label}
            {option.count !== null && (
              <>
                {" "}
                <span
                  className={cx(
                    "font-medium",
                    isOn ? "text-white/75" : "text-muted",
                  )}
                >
                  {option.count}
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  /** El ancho cuando no ocupa todo el renglón. */
  className?: string;
}

export function SearchBox({
  value,
  onChange,
  placeholder,
  label,
  className,
}: SearchBoxProps) {
  return (
    <div className={cx("relative min-w-0 flex-1", className)}>
      {/* El ícono no debe robarle el clic al campo que decora. */}
      <span className="pointer-events-none absolute top-1/2 left-3.5 flex -translate-y-1/2 text-muted">
        <SearchIcon size={18} />
      </span>
      <input
        className="min-h-11 w-full rounded-control border border-border bg-surface py-2 pr-3 pl-10.5 text-base text-heading shadow-card transition placeholder:text-placeholder hover:border-primary-300 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/15 focus:outline-none"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
    </div>
  );
}
