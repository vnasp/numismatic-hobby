import { useState, type FormEvent } from "react";
import { CloseIcon, SearchIcon } from "../shell/icons";
import { IssuerCombobox } from "./IssuerCombobox";
import { Dropdown } from "../shell/Dropdown";
import type { IssuerOption } from "../../lib/numista/proxyClient";
import type { CatalogueChoice } from "./useSearchByKm";
import { cx } from "../../lib/cx";

interface Props {
  onSearch: (km: string, issuer: string, choice: CatalogueChoice) => void;
  isSearching: boolean;
  issuers?: IssuerOption[];
  /** Catálogo con el que llegar preseleccionado, al rebuscar desde un aviso. */
  choice?: CatalogueChoice;
}

const CHOICES: { value: CatalogueChoice; label: string }[] = [
  { value: "ambos", label: "KM y Y#" },
  { value: "KM", label: "Sólo KM" },
  { value: "Y", label: "Sólo Y#" },
];

export function KmSearchForm({
  onSearch,
  isSearching,
  issuers = [],
  choice = "ambos",
}: Props) {
  const [km, setKm] = useState("");
  const [issuer, setIssuer] = useState("");
  const [catalogue, setCatalogue] = useState<CatalogueChoice>(choice);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = km.trim();
    if (!trimmed) return;
    onSearch(trimmed, issuer.trim().toLowerCase(), catalogue);
  }

  return (
    <form className={cx("flex flex-col gap-4", "rounded-card border border-border bg-surface p-4 shadow-card md:p-6")} onSubmit={handleSubmit}>
      {/* Contexto de posicionamiento del menú de emisores: así se abre al
          ancho de la fila y no al de su propia columna, que en móvil deja la
          lista de países demasiado angosta. Bajo ~380px, una columna. */}
      <div className="relative grid grid-cols-1 gap-3 min-[381px]:grid-cols-[0.5fr_1fr_1fr]">
        <div className="flex min-w-0 flex-col gap-2">
          <label className="text-sm font-semibold text-heading" htmlFor="catalogo">
            Catálogo
          </label>
          <Dropdown
            id="catalogo"
            value={catalogue}
            onChange={(value) => setCatalogue(value as CatalogueChoice)}
            options={CHOICES}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <label className="text-sm font-semibold text-heading" htmlFor="km">
            Número KM o Y#
          </label>
          <div className="relative">
            <input
              className={cx("w-full rounded-control border border-border bg-surface px-3 py-2.5 text-base leading-snug text-heading transition placeholder:text-placeholder hover:border-secondary-300 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15 min-h-11", "pr-10")}
              id="km"
              type="text"
              inputMode="decimal"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              placeholder="Por ejemplo: 360.1"
            />
            {km && (
              <button
                type="button"
                className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-secondary-50 text-muted transition-colors hover:bg-border hover:text-heading"
                aria-label="Borrar el KM"
                onClick={() => setKm("")}
              >
                <CloseIcon size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <label className="text-sm font-semibold text-heading" htmlFor="issuer">
            País / Emisor (opcional)
          </label>
          <IssuerCombobox
            issuers={issuers}
            value={issuer}
            onChange={setIssuer}
          />
        </div>
      </div>

      <button
        type="submit"
        className={cx("inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border px-4 py-2 text-[15px] leading-tight font-semibold transition duration-200 ease-smooth disabled:cursor-not-allowed disabled:opacity-50 border-transparent bg-primary-600 text-white shadow-card hover:enabled:bg-primary-700 hover:enabled:shadow-elevated active:enabled:scale-[0.98]", "w-full")}
        disabled={isSearching}
      >
        {!isSearching && <SearchIcon size={18} />}
        {isSearching ? "Buscando…" : "Buscar"}
      </button>
    </form>
  );
}
