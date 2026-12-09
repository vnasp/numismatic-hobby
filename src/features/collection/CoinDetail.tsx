import { useEffect, useId, useRef, useState } from "react";
import { numistaTypeUrl } from "../../../shared/numista/urls";
import { formatReference } from "../../../shared/numista/references";
import {
  GRADES,
  gradeLabel,
  gradeName,
  gradeShort,
  type GradeCode,
} from "../../lib/grades";
import { CloseIcon, ExternalIcon } from "../shell/icons";
import { Dropdown } from "../shell/Dropdown";
import type { CollectionEntry } from "./useCollection";
import { tintOf } from "./coinTint";
import { IssuerFlag } from "./IssuerFlag";
import { cx } from "../../lib/cx";
import { useSaveItem } from "./useSaveItem";

interface Props {
  entry: CollectionEntry;
  onClose: () => void;
  /**
   * Sólo mirar: la vitrina pública muestra la ficha sin el formulario de
   * estado y valoración, que además no existe para quien no tiene sesión.
   */
  readOnly?: boolean;
}

const CURRENCIES = [
  { value: "CLP", label: "CLP" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
];

/** Decimales con coma, como corresponde en español. */
function formatNumber(value: number): string {
  return value.toLocaleString("es", { maximumFractionDigits: 2 });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("es", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Ficha de una moneda de la colección.
 *
 * Arriba, la moneda en grande sobre el mismo fondo pastel de su tarjeta (se
 * da vuelta tocándola, si Numista tiene las dos caras); abajo, lo que la
 * identifica —país, año, catálogo, estado— y lo que no cabe en la tarjeta:
 * el material (para saber con qué limpiarla), el diámetro (para comprar
 * cartones con la ventana correcta) y el peso.
 *
 * En la colección propia sigue el formulario de estado y valoración; en la
 * vitrina (`readOnly`) sólo el enlace a Numista.
 */
export function CoinDetail({ entry, onClose, readOnly = false }: Props) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // País, año y catálogo van en la cabecera; aquí, el resto.
  const facts: { label: string; value: string }[] = [];
  // El año que lleva la moneda no siempre es del calendario gregoriano: una
  // israelí fechada 5745 es de 1985, y así hay que contarla.
  if (
    entry.issueYear &&
    entry.gregorianYear &&
    entry.gregorianYear !== entry.issueYear
  ) {
    facts.push({ label: "Año gregoriano", value: String(entry.gregorianYear) });
  }
  // La ceca va aparte del año: el precio de Numista es por año y ceca.
  if (entry.mintLetter) facts.push({ label: "Ceca", value: entry.mintLetter });
  if (entry.material) facts.push({ label: "Material", value: entry.material });
  if (entry.diameterMm) {
    facts.push({
      label: "Diámetro",
      value: `${formatNumber(entry.diameterMm)} mm`,
    });
  }
  if (entry.weightG)
    facts.push({ label: "Peso", value: `${formatNumber(entry.weightG)} g` });

  const face = flipped && entry.thumbnailBack ? entry.thumbnailBack : entry.thumbnail;
  const coin = face && (
    <img
      className="size-44 rounded-full object-cover shadow-[0_18px_36px_-14px_rgb(17_46_70/55%)] md:size-52"
      src={face}
      alt=""
      width={208}
      height={208}
    />
  );

  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-secondary-900/45 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        className={cx(
          "w-full rounded-modal border border-border bg-surface shadow-modal animate-pop",
          "max-h-[calc(100dvh-2rem)] max-w-115 overflow-hidden overflow-y-auto",
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={cx("relative grid place-items-center px-6 py-10", tintOf(entry.id))}>
          {coin && entry.thumbnailBack ? (
            <button
              type="button"
              className="rounded-full"
              aria-label={`Ver la otra cara de ${entry.title}`}
              aria-pressed={flipped}
              onClick={() => setFlipped((value) => !value)}
            >
              {coin}
            </button>
          ) : (
            coin || (
              // Sin foto se conserva el disco, como en la tarjeta.
              <span
                className="size-44 rounded-full border-2 border-dashed border-secondary-300/70 md:size-52"
                aria-hidden="true"
              />
            )
          )}
          <button
            type="button"
            className={cx("grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-secondary-50 hover:text-heading", "absolute top-4 right-4 bg-surface/90 shadow-card")}
            aria-label="Cerrar la ficha"
            ref={closeRef}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="p-6">
          <h2 className="text-2xl md:text-[28px]" id={titleId}>
            {entry.title}
          </h2>
          {(entry.issuerName || entry.issueYear) && (
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[17px] text-body">
              {entry.issuerName && (
                <span className="inline-flex items-center gap-2">
                  <IssuerFlag src={entry.issuerFlag} className="h-5 w-7.5" />
                  {entry.issuerName}
                </span>
              )}
              {entry.issuerName && entry.issueYear && (
                <span className="text-placeholder" aria-hidden="true">
                  •
                </span>
              )}
              {entry.issueYear && <span>{entry.issueYear}</span>}
            </p>
          )}

          {(entry.reference || entry.grade) && (
            <p className="mt-4 flex flex-wrap gap-2">
              {entry.reference && (
                <span className="inline-flex items-center whitespace-nowrap rounded-lg bg-secondary-50 px-2.5 py-1 text-[13px] leading-snug font-semibold text-secondary-700">
                  {formatReference(entry.reference)}
                </span>
              )}
              {entry.grade && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-primary-100 px-2.5 py-1 text-[13px] leading-snug font-bold text-primary-700">
                  {gradeShort(entry.grade)}
                  <span className="sr-only">{gradeName(entry.grade)}</span>
                </span>
              )}
            </p>
          )}

          {entry.continent && <p className="mt-4 text-muted">{entry.continent}</p>}

          {facts.length > 0 && (
            <dl className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-x-3 gap-y-4 border-t border-border pt-5">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                    {fact.label}
                  </dt>
                  <dd className="mt-0.5 text-[15px] font-medium text-heading">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {readOnly ? (
            <div className={cx("flex items-center justify-end gap-2", "mt-6")}>
              <NumistaLink entry={entry} />
            </div>
          ) : (
            <EditForm entry={entry} />
          )}
        </div>
      </div>
    </div>
  );
}

function NumistaLink({ entry }: { entry: CollectionEntry }) {
  return (
    <a
      className={cx("inline-flex items-center gap-1.5 text-left text-[15px] font-semibold text-primary-700 underline decoration-primary-300 underline-offset-[3px] transition-colors hover:text-primary-800 hover:decoration-current", "mr-auto")}
      href={numistaTypeUrl({ id: entry.numistaId })}
      target="_blank"
      rel="noreferrer"
    >
      Ver en Numista <ExternalIcon size={14} />
    </a>
  );
}

/** Lo que la dueña puede corregir: el estado y la valoración. */
function EditForm({ entry }: { entry: CollectionEntry }) {
  const save = useSaveItem();

  const [amount, setAmount] = useState(
    entry.value ? String(entry.value.amount) : "",
  );
  const [currency, setCurrency] = useState(entry.value?.currency ?? "CLP");
  const [grade, setGrade] = useState<GradeCode | "">(entry.grade ?? "");

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = amount.trim().replace(",", ".");
    const parsed = trimmed === "" ? null : Number(trimmed);
    if (parsed !== null && (Number.isNaN(parsed) || parsed < 0)) return;
    save.mutate({
      id: entry.id,
      grade: grade === "" ? null : grade,
      amount: parsed,
      currency,
    });
  }

  return (
    <form className="mt-6 flex flex-col gap-4 border-t border-border pt-5" onSubmit={handleSubmit}>
      <h3 className="text-[17px]">Lo que puedes corregir</h3>

      <div className="flex min-w-0 flex-col gap-2">
        <label className="text-sm font-semibold text-heading" htmlFor={`grado-${entry.id}`}>
          Estado de conservación
        </label>
        <Dropdown
          id={`grado-${entry.id}`}
          value={grade}
          onChange={(value) => setGrade(value as GradeCode | "")}
          options={[
            { value: "", label: "Sin especificar" },
            ...GRADES.map((g) => ({
              value: g.code,
              label: gradeLabel(g.code),
            })),
          ]}
        />
      </div>

      <div className="flex gap-3">
        <div className={cx("flex min-w-0 flex-col gap-2", "flex-1")}>
          <label className="text-sm font-semibold text-heading" htmlFor={`valor-${entry.id}`}>
            Valor estimado
          </label>
          <input
            className="w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11"
            id={`valor-${entry.id}`}
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Por ejemplo: 3500"
          />
        </div>

        <div className={cx("flex min-w-0 flex-col gap-2", "w-26 shrink-0")}>
          <label className="text-sm font-semibold text-heading" htmlFor={`moneda-${entry.id}`}>
            Moneda
          </label>
          <Dropdown
            id={`moneda-${entry.id}`}
            value={currency}
            onChange={setCurrency}
            options={CURRENCIES}
          />
        </div>
      </div>

      {save.error && (
        <p className="rounded-control border border-red-200 bg-red-50 px-4 py-3 text-[15px] leading-normal text-red-800" role="alert">
          {(save.error as Error).message}
        </p>
      )}

      {entry.value?.at && !save.isSuccess && (
        <p className="text-[13px] leading-normal text-muted">
          Anotada el {formatDate(entry.value.at)}
          {entry.value.source ? ` · ${entry.value.source}` : ""}
        </p>
      )}
      {save.isSuccess && <p className="text-[13px] leading-normal text-muted">Cambios guardados.</p>}

      <div className={cx("flex items-center justify-end gap-2", "mt-2")}>
        <NumistaLink entry={entry} />
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]"
          disabled={save.isPending}
        >
          {save.isPending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
