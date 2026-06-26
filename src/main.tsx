import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

type ProductId = 'essential' | 'premium' | 'pc' | 'console' | 'ea';

type Product = {
  id: ProductId;
  name: string;
  shortName: string;
  conversionRate: number;
  durations: number[];
};

type CompareItem = {
  id: string;
  productId: ProductId;
  months: number;
  price: string;
  quantity: number;
};

type Result = CompareItem & {
  product: Product;
  priceNumber: number;
  totalPrice: number;
  totalMonths: number;
  ultimateDays: number;
  ultimateMonths: number;
  avgMonthlyCost: number;
  saving: number;
  valueLabel: 'Great Value' | 'Good Value' | 'Fair Value';
};

const DAYS_PER_MONTH = 30;

const PRODUCTS: Product[] = [
  {
    id: 'essential',
    name: 'Xbox Game Pass Essential',
    shortName: 'Essential',
    conversionRate: 0.45,
    durations: [1, 3, 6, 12],
  },
  {
    id: 'premium',
    name: 'Xbox Game Pass Premium',
    shortName: 'Premium',
    conversionRate: 0.65,
    durations: [1, 3, 6, 12],
  },
  {
    id: 'pc',
    name: 'PC Game Pass',
    shortName: 'PC Game Pass',
    conversionRate: 0.6,
    durations: [1, 3, 6, 12],
  },
  {
    id: 'console',
    name: 'Game Pass for Console',
    shortName: 'Console',
    conversionRate: 0.5,
    durations: [1, 3, 6, 12],
  },
  {
    id: 'ea',
    name: 'EA Play',
    shortName: 'EA Play',
    conversionRate: 0.25,
    durations: [1, 12],
  },
];

const productById = Object.fromEntries(PRODUCTS.map((product) => [product.id, product])) as Record<ProductId, Product>;

const defaultItems: CompareItem[] = [
  { id: crypto.randomUUID(), productId: 'essential', months: 12, price: '59.99', quantity: 3 },
  { id: crypto.randomUUID(), productId: 'ea', months: 12, price: '29.99', quantity: 3 },
  { id: crypto.randomUUID(), productId: 'premium', months: 12, price: '119.99', quantity: 3 },
];

function formatMoney(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `$${value.toFixed(2)}`;
}

function formatSaving(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `${Math.round(value * 100)}%`;
}

function getValueLabel(saving: number): Result['valueLabel'] {
  if (saving >= 0.5) return 'Great Value';
  if (saving >= 0.2) return 'Good Value';
  return 'Fair Value';
}

function nonNegativeInput(value: string): string {
  if (value === '') return '';
  const number = Number(value);
  return Number.isFinite(number) ? String(Math.max(0, number)) : value;
}

function createItem(): CompareItem {
  return {
    id: crypto.randomUUID(),
    productId: 'essential',
    months: 12,
    price: '',
    quantity: 1,
  };
}

function App() {
  const [ultimateMonthlyPrice, setUltimateMonthlyPrice] = useState('22.99');
  const [items, setItems] = useState<CompareItem[]>(defaultItems);

  const ultimatePriceNumber = Number.parseFloat(ultimateMonthlyPrice);

  const results = useMemo<Result[]>(() => {
    return items
      .map((item) => {
        const product = productById[item.productId];
        const priceNumber = Number.parseFloat(item.price);
        const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
        const totalMonths = item.months * quantity;
        const totalPrice = priceNumber * quantity;
        const days = item.months * quantity * DAYS_PER_MONTH;
        const ultimateDays = Math.ceil(days * product.conversionRate);
        const ultimateMonths = ultimateDays / DAYS_PER_MONTH;
        const avgMonthlyCost = totalPrice / ultimateMonths;
        const saving = 1 - avgMonthlyCost / ultimatePriceNumber;

        return {
          ...item,
          product,
          priceNumber,
          totalPrice,
          totalMonths,
          ultimateDays,
          ultimateMonths,
          avgMonthlyCost,
          saving,
          valueLabel: getValueLabel(saving),
        };
      })
      .filter((result) => Number.isFinite(result.priceNumber) && result.priceNumber > 0 && result.ultimateMonths > 0)
      .sort((a, b) => a.avgMonthlyCost - b.avgMonthlyCost);
  }, [items, ultimatePriceNumber]);

  function updateItem(id: string, patch: Partial<CompareItem>) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;

        const next = { ...item, ...patch };
        const product = productById[next.productId];

        if (!product.durations.includes(next.months)) {
          next.months = product.durations.includes(12) ? 12 : product.durations[0];
        }

        return next;
      }),
    );
  }

  function removeItem(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Value comparison tool</p>
        <h1>Xbox Game Pass Ultimate Calculator</h1>
        <p className="hero-copy">
          Compare prepaid cards and find the effective monthly cost after conversion to Game Pass Ultimate.
        </p>
      </section>

      <section className="notice" aria-label="Important notice">
        <strong>For new or expired subscriptions only.</strong>
        <span>
          This calculator is intended for accounts without an active Xbox Game Pass subscription.
        </span>
        <span>
          If you already have an active subscription, Microsoft may apply different conversion rules.
        </span>
      </section>

      <section className="panel settings-panel">
        <label>
          <span>Direct Ultimate monthly price</span>
          <div className="input-with-prefix">
            <span>$</span>
            <input
              inputMode="decimal"
              min="0"
              step="0.01"
              type="number"
              value={ultimateMonthlyPrice}
              onChange={(event) => setUltimateMonthlyPrice(nonNegativeInput(event.target.value))}
              aria-label="Direct Ultimate monthly price"
            />
          </div>
        </label>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Compare</p>
            <h2>Prepaid cards</h2>
          </div>
          <button className="button primary" type="button" onClick={() => setItems((current) => [...current, createItem()])}>
            + Add item
          </button>
        </div>

        <div className="item-list">
          {items.map((item) => {
            const product = productById[item.productId];

            return (
              <article className="item-card" key={item.id}>
                <label>
                  <span>Product</span>
                  <select
                    value={item.productId}
                    onChange={(event) => updateItem(item.id, { productId: event.target.value as ProductId })}
                  >
                    {PRODUCTS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Duration</span>
                  <select
                    value={item.months}
                    onChange={(event) => updateItem(item.id, { months: Number(event.target.value) })}
                  >
                    {product.durations.map((duration) => (
                      <option key={duration} value={duration}>
                        {duration} month{duration > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>Price each</span>
                  <div className="input-with-prefix">
                    <span>$</span>
                    <input
                      inputMode="decimal"
                      min="0"
                      step="0.01"
                      type="number"
                      value={item.price}
                      onChange={(event) => updateItem(item.id, { price: nonNegativeInput(event.target.value) })}
                      placeholder="0.00"
                      aria-label="Card price"
                    />
                  </div>
                </label>

                <label>
                  <span>Quantity</span>
                  <input
                    inputMode="numeric"
                    min="1"
                    step="1"
                    type="number"
                    value={item.quantity}
                    onChange={(event) => updateItem(item.id, { quantity: Math.max(1, Number(event.target.value) || 1) })}
                    aria-label="Card quantity"
                  />
                </label>

                <button className="button ghost" type="button" onClick={() => removeItem(item.id)} disabled={items.length === 1}>
                  Remove
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="panel results-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Results</p>
            <h2>Best value first</h2>
          </div>
        </div>

        {results.length > 0 ? (
          <div className="results-list">
            {results.map((result) => (
              <article className="result-card" key={result.id}>
                <div className="result-main">
                  <span>Product</span>
                  <h3>{result.product.shortName}</h3>
                </div>
                <div className="metric">
                  <span>Duration × Quantity</span>
                  <strong>
                    {result.months} mo × {result.quantity}
                  </strong>
                  <small>{result.totalMonths} months before conversion</small>
                </div>
                <div className="metric">
                  <span>Total Cost</span>
                  <strong>{formatMoney(result.totalPrice)}</strong>
                  <small>{formatMoney(result.priceNumber)} each</small>
                </div>
                <div className="metric">
                  <span>Converted Ultimate Months</span>
                  <strong>{result.ultimateMonths.toFixed(1)} mo</strong>
                  <small>{result.ultimateDays} days</small>
                </div>
                <div className="metric highlight">
                  <span>Average Monthly Cost</span>
                  <strong>{formatMoney(result.avgMonthlyCost)}/mo</strong>
                </div>
                <div className={`badge ${result.valueLabel.toLowerCase().replace(' ', '-')}`}>
                  {result.valueLabel}
                  <small>{formatSaving(result.saving)} savings vs direct Ultimate</small>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="empty-state">Enter at least one card price to see the comparison.</p>
        )}
      </section>

      <footer>
        <p>Last updated: June 2026.</p>
        <p>Calculations are based on Microsoft’s published Xbox Game Pass conversion percentages.</p>
        <p>
          Actual conversion is determined by Microsoft at the time of redemption and may change without notice.
        </p>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
