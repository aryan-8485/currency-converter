import { useState, useEffect } from "react";

const baseRates = {
  USD: 1,
  EUR: 0.92,
  INR: 83,
  GBP: 0.78,
  JPY: 157,
  CAD: 1.36,
  AUD: 1.53,
  CHF: 0.9,
  CNY: 7.24,
};

const currencies = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "INR", name: "Indian Rupee" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "CHF", name: "Swiss Franc" },
  { code: "CNY", name: "Chinese Yuan" },
];

const formatAmount = (value) => {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(value);
  if (Number.isNaN(number)) return "";
  return number.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const getExchangeRate = (fromCurrency, toCurrency, rates) => {
  if (fromCurrency === toCurrency) return 1;
  if (rates && rates[toCurrency]) return Number(rates[toCurrency]);
  const fromRate = baseRates[fromCurrency];
  const toRate = baseRates[toCurrency];
  if (!fromRate || !toRate) return 1;
  return +(toRate / fromRate).toFixed(4);
};

export default function Index() {
  const [fromAmount, setFromAmount] = useState("");
  const [toAmount, setToAmount] = useState("");
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [rates, setRates] = useState({});
  const [loadingRates, setLoadingRates] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const exchangeRate = getExchangeRate(fromCurrency, toCurrency, rates);

  const loadRates = () => {
    const controller = new AbortController();
    setLoadingRates(true);
    setFetchError("");

    fetch(`https://open.er-api.com/v6/latest/${fromCurrency}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load live exchange rates.");
        }
        return response.json();
      })
      .then((data) => {
        if (!data || data.result !== "success" || !data.rates) {
          throw new Error("Invalid exchange rate data received.");
        }
        setRates(data.rates);
        setLastUpdated(data.time_last_update_utc || new Date().toLocaleString());
        setFetchError("");
      })
      .catch((error) => {
        console.error(error);
        setRates({});
        setFetchError("Live rates are unavailable. Using fallback values.");
      })
      .finally(() => setLoadingRates(false));

    return controller;
  };

  useEffect(() => {
    const controller = loadRates();
    return () => controller.abort();
  }, [fromCurrency]);

  const handleRefresh = () => {
    loadRates();
  };

  useEffect(() => {
    if (!fromAmount || isNaN(fromAmount)) {
      setToAmount("");
      return;
    }
    setToAmount(formatAmount(parseFloat(fromAmount) * exchangeRate));
  }, [fromAmount, exchangeRate]);

  const handleFromAmountChange = (event) => {
    setFromAmount(event.target.value);
  };

  const handleConvert = () => {
    if (!fromAmount || isNaN(fromAmount)) {
      setToAmount("");
      return;
    }
    setToAmount(formatAmount(parseFloat(fromAmount) * exchangeRate));
  };

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setFromAmount(toAmount);
  };

  return (
    <div
      className="min-h-screen relative overflow-hidden text-white dynamic-bg"
      style={{
        backgroundImage:
          "linear-gradient(rgba(8,15,30,0.45), rgba(8,15,30,0.45)), url('https://images.pexels.com/photos/605417/pexels-photo-605417.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=1080&w=1920')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundBlendMode: "overlay",
      }}
    >
      <div className="absolute inset-0 bg-white/10 opacity-5" />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/90" />

      <main className="relative z-10 grid min-h-screen place-items-center px-6">
        <div className="w-full max-w-2xl">
          <section className="glass-card mx-auto w-full overflow-hidden p-8 md:p-12">
            <div className="mb-10 text-center">
              <p className="mb-3 text-sm uppercase tracking-[0.3em] text-cyan-300/80">
                Currency Converter
              </p>
              <h1 className="text-4xl font-semibold text-white md:text-5xl">
                Convert currencies instantly
              </h1>
              <p className="mt-4 text-base text-slate-200/80">
                Use the centered live exchange converter form below with a stock city background.
              </p>
            </div>

            <div className="mb-6 grid gap-6 md:grid-cols-[1.6fr_auto_1.6fr] md:items-end">
              <div className="glass-panel space-y-4 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">From</p>
                    <p className="text-lg font-medium text-white">{fromCurrency}</p>
                  </div>
                  <select
                    value={fromCurrency}
                    onChange={(event) => setFromCurrency(event.target.value)}
                    className="w-32 rounded-2xl frosted-select"
                  >
                    {currencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={fromAmount}
                  onChange={handleFromAmountChange}
                  placeholder="Enter amount"
                  className="frosted-input w-full rounded-3xl px-5 py-4 text-2xl font-semibold outline-none"
                />
              </div>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/30 bg-slate-900/80 text-cyan-300 transition hover:bg-cyan-400/15"
                  aria-label="Swap currencies"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                </button>
              </div>

              <div className="glass-panel space-y-4 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-400">To</p>
                    <p className="text-lg font-medium text-white">{toCurrency}</p>
                  </div>
                  <select
                    value={toCurrency}
                    onChange={(event) => setToCurrency(event.target.value)}
                    className="w-32 rounded-2xl frosted-select"
                  >
                    {currencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-3xl border border-slate-700 bg-slate-950/80 px-5 py-4 text-2xl font-semibold text-white">
                  {toAmount || "0.00"}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
              <button
                type="button"
                onClick={handleConvert}
                className="rounded-3xl bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500 px-6 py-4 text-base font-semibold text-slate-950 shadow-2xl shadow-cyan-500/25 transition hover:-translate-y-0.5 hover:shadow-cyan-500/35"
              >
                Convert Now
              </button>
              <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5 text-sm text-slate-200/90 shadow-inner shadow-white/5">
                <p className="font-medium text-white">Exchange Rate</p>
                <p className="mt-2 text-base">
                  1 {fromCurrency} = <span className="font-semibold text-cyan-300">{exchangeRate}</span> {toCurrency}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 rounded-3xl border border-white/10 bg-slate-950/70 p-5 text-sm text-slate-300/80 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <p>
                  {loadingRates
                    ? "Fetching live exchange rates..."
                    : fetchError
                    ? fetchError
                    : "Live rates are up to date from exchangerate.host."}
                </p>
                <p className="mt-2 text-slate-400">
                  {lastUpdated ? `Last updated: ${lastUpdated}` : "Last updated: using fallback data."}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loadingRates}
                className="h-12 rounded-3xl border border-cyan-500 bg-cyan-500/10 px-5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Refresh Rates
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
