import { useMemo, useState } from 'react';
import type { Ledger } from '@contract/simulator';
import type { DemoProduct } from '../demo';
import { hex } from '@contract/witnesses';
import { IconPlus, IconSearch } from '../icons';
import { statusOf } from '../lib/format';
import { Badge } from './primitives';

function statusFor(ledger: Ledger | null, product: DemoProduct) {
  return statusOf(ledger?.products.member(product.id) ? ledger.products.lookup(product.id).status : undefined);
}

export function ProductSidebar({
  products,
  ledger,
  selected,
  onSelect,
  onAdd,
  addDisabled = false,
}: {
  /** null while the contract is still starting. */
  readonly products: readonly DemoProduct[] | null;
  readonly ledger: Ledger | null;
  readonly selected: number;
  readonly onSelect: (index: number) => void;
  /** Opens the form that registers another product, as the registry authority. */
  readonly onAdd?: () => void;
  readonly addDisabled?: boolean;
}) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (products ?? [])
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => !q || p.name.toLowerCase().includes(q) || p.maker.toLowerCase().includes(q));
  }, [products, query]);

  return (
    <nav className="sidebar" aria-label="Products">
      <div className="sidebar__inner">
        <div className="sidebar__head">
          <h2 className="sidebar__title">Products</h2>
          <span className="count">{ledger ? String(ledger.registeredProducts) : '–'}</span>
        </div>

        <label className="search">
          <IconSearch size={16} />
          <span className="visually-hidden">Search products</span>
          <input
            type="search"
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!products}
          />
        </label>

        {/* Phone: one native picker instead of a long list above the content. */}
        <label className="picker">
          <span className="picker__label">Product</span>
          <select value={selected} onChange={(e) => onSelect(Number(e.target.value))} disabled={!products}>
            {products?.map((p, i) => (
              <option key={hex(p.id)} value={i}>
                {p.name} ({statusFor(ledger, p).label})
              </option>
            ))}
          </select>
        </label>

        <ul className="product-list">
          {products
            ? visible.map(({ p, i }) => {
                const s = statusFor(ledger, p);
                return (
                  <li key={hex(p.id)}>
                    <button
                      type="button"
                      className="product-item"
                      aria-current={i === selected ? 'page' : undefined}
                      onClick={() => onSelect(i)}
                    >
                      <span className="product-item__name">{p.name}</span>
                      <span className="product-item__maker">{p.maker}</span>
                      <Badge tone={s.tone}>{s.label}</Badge>
                    </button>
                  </li>
                );
              })
            : [0, 1, 2].map((i) => (
                <li key={i} className="skeleton-item" aria-hidden="true">
                  <span />
                  <span />
                </li>
              ))}
          {products && visible.length === 0 ? (
            <li className="list-empty">
              No product matches “{query}”.{' '}
              <button type="button" className="link-btn" onClick={() => setQuery('')}>
                Clear search
              </button>
            </li>
          ) : null}
        </ul>

        {onAdd ? (
          <button
            type="button"
            className="btn btn--secondary btn--sm sidebar__add"
            onClick={onAdd}
            disabled={!products || addDisabled}
          >
            <IconPlus size={15} />
            Register a product
          </button>
        ) : null}
      </div>
    </nav>
  );
}
